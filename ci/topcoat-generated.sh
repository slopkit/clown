#!/usr/bin/env bash
# Fail when the checked-in generated files in packages/topcoat (registry
# wrappers, themes, bundled assets) differ from what `node rebuild.js` writes.
# Run from the repository root with node on PATH.
set -euo pipefail

node rebuild.js
if [ -n "$(git status --porcelain -- packages/topcoat)" ]; then
  git status --porcelain -- packages/topcoat
  git --no-pager diff --stat -- packages/topcoat
  echo "packages/topcoat is out of date: run 'node rebuild.js' and commit the result" >&2
  exit 1
fi
