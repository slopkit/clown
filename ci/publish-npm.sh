#!/usr/bin/env bash
# Publish npm/ (ci/build-npm.mjs) to npmjs.org as @slopkit/ui, unless npmjs.org
# already has the version: then it says so and passes, so running the job again
# is harmless. A release is a new version in packages/components/package.json,
# merged to main, then a person starting the manual job.
#
# Run in the package directory (PKG_DIR) with node and npm on PATH.
#
# Reads: NPM_TOKEN (masked and protected: an npm token with write access to
# @slopkit).
set -euo pipefail

registry="https://registry.npmjs.org/"
version="$(node -p 'require("./package.json").version')"

if [ -z "${NPM_TOKEN:-}" ]; then
  echo "ERROR: NPM_TOKEN is not set; it is a protected variable, so this job runs only on main" >&2
  exit 1
fi

# In a file, because arguments show in ps on the shared shell runners.
userconfig="$(mktemp)"
trap 'rm -f "$userconfig"' EXIT
printf '//registry.npmjs.org/:_authToken=%s\n' "$NPM_TOKEN" > "$userconfig"

if [ "$(npm view "@slopkit/ui@${version}" version --userconfig "$userconfig" --registry "$registry" 2>/dev/null)" = "$version" ]; then
  echo "@slopkit/ui@${version} is already on npmjs.org; raise the version in packages/components/package.json to release"
  exit 0
fi

npm publish --userconfig "$userconfig" --registry "$registry" --access public
echo "published @slopkit/ui@${version} to npmjs.org"
