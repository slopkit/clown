#!/usr/bin/env bash
# Publish the package in this directory to npmjs.org: npm/ (ci/build-npm.mjs) as
# @slopkit/ui, or npm-chat/ (ci/build-npm-chat.mjs) as @slopkit/chat. When
# npmjs.org already has the version it says so and passes, so running the job
# again is harmless. A release is a new version in the package.json under
# packages/, merged to main, then a person starting the manual job.
#
# Run in the package directory with node and npm on PATH.
#
# Reads: NPM_TOKEN (masked and protected: an npm token with write access to
# @slopkit).
set -euo pipefail

registry="https://registry.npmjs.org/"
name="$(node -p 'require("./package.json").name')"
version="$(node -p 'require("./package.json").version')"

if [ -z "${NPM_TOKEN:-}" ]; then
  echo "ERROR: NPM_TOKEN is not set; it is a protected variable, so this job runs only on main" >&2
  exit 1
fi

# In a file, because arguments show in ps on the shared shell runners.
userconfig="$(mktemp)"
trap 'rm -f "$userconfig"' EXIT
printf '//registry.npmjs.org/:_authToken=%s\n' "$NPM_TOKEN" > "$userconfig"

if [ "$(npm view "${name}@${version}" version --userconfig "$userconfig" --registry "$registry" 2>/dev/null)" = "$version" ]; then
  echo "${name}@${version} is already on npmjs.org; raise the version in its package.json under packages/ to release"
  exit 0
fi

npm publish --userconfig "$userconfig" --registry "$registry" --access public
echo "published ${name}@${version} to npmjs.org"
