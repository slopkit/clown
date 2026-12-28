#!/bin/sh
# Start the image's own nginx (Dockerfile, last step) and check the headers it
# sends per path. A wrong Cache-Control fails the build.
set -u

revalidate="public, max-age=86400, must-revalidate"
stale="public, max-age=86400, stale-while-revalidate=86400"
failed=0

# check <path> <status> <header> <expected value> [curl args]
check() {
  path=$1 status=$2 header=$3 want=$4
  shift 4
  headers=$(curl -s -o /dev/null -D - "$@" "http://127.0.0.1$path" | tr -d '\r')
  got=$(echo "$headers" | sed -n "s/^$header: //p" | paste -sd '|' -)
  if [ "$(echo "$headers" | awk 'NR == 1 { print $2 }')" != "$status" ] || [ "$got" != "$want" ]; then
    echo "$path $*: want $status and $header: $want, got:"
    echo "$headers"
    failed=1
  fi
}

# Access logs would bury the result.
nginx -t -q && nginx >/dev/null 2>&1 || exit 1

# The stylesheets and fonts a page waits for: the old copy may show for one
# more day while the browser checks for a new one.
check /slopkit-ui.css 200 Cache-Control "$stale"
check /themes/community.css 200 Cache-Control "$stale"
check /fonts/schibsted-grotesk-normal-latin.woff2 200 Cache-Control "$stale"

# The compressed copy and the answer to "has it changed?" carry it too.
check /slopkit-ui.css 200 Cache-Control "$stale" --compressed
check /slopkit-ui.css 200 Content-Encoding gzip --compressed
check /slopkit-ui.css 200 Vary "Accept-Encoding|Origin" --compressed
etag=$(curl -sI http://127.0.0.1/slopkit-ui.css | tr -d '\r' | sed -n 's/^ETag: //p')
check /slopkit-ui.css 304 Cache-Control "$stale" -H "If-None-Match: $etag"

# Modules have no hash in their names: an old one next to a new one can break a
# page.
check /vk-all.js 200 Cache-Control "$revalidate"
check /core/vk-theme.js 200 Cache-Control "$revalidate"
check /core/vk-theme.js 200 Cache-Control "$revalidate" --compressed
check /chat/chat.css 200 Cache-Control "$revalidate"

check /chat/elements.js 200 Cache-Control no-store
check /chat/elements.js 200 Cache-Control no-store --compressed
check /chat/elements/chat-transcript.js 200 Cache-Control no-store

nginx -s stop 2>/dev/null
[ "$failed" = 0 ] && echo "headers OK"
exit "$failed"
