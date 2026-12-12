#!/usr/bin/env bash
# Publish @slopkit/ui as <version>-dev.<pipeline iid> with the dist-tag `dev`
# to this project's GitLab npm registry, then tag it with the commit SHA.
# Run in the package directory (PKG_DIR) with node and npm on PATH.
#
# Reads: CI_API_V4_URL, CI_PROJECT_ID, CI_JOB_TOKEN, CI_PIPELINE_IID,
# CI_COMMIT_SHORT_SHA.
set -euo pipefail

REGISTRY="${CI_API_V4_URL}/projects/${CI_PROJECT_ID}/packages/npm/"
read_version() {
  node -e "const fs=require('node:fs'); console.log(JSON.parse(fs.readFileSync('package.json','utf8')).version)"
}

BASE=$(read_version | sed 's/-dev.*//')
npm version "${BASE}-dev.${CI_PIPELINE_IID}" --no-git-tag-version --allow-same-version

npm config set "@slopkit:registry" "${REGISTRY}" --location=project
npm config set "//${REGISTRY#https://}:_authToken" "${CI_JOB_TOKEN}" --location=project

VERSION=$(read_version)

# A retry after a partial publish must not red the job: the version now
# exists, and the dist-tag below is the step that proves success.
publish() {
  local out
  if out=$(npm publish --tag dev --registry "${REGISTRY}" 2>&1); then
    printf '%s\n' "$out"
    return 0
  fi
  if printf '%s\n' "$out" | grep -qi "cannot publish over"; then
    echo "already published"
    return 0
  fi
  printf '%s\n' "$out" >&2
  return 1
}
for attempt in 1 2 3; do
  if publish; then break; fi
  if [ "$attempt" = 3 ]; then
    echo "ERROR: npm publish failed after 3 attempts" >&2
    exit 1
  fi
  sleep $((attempt * 10))
done

# The registry can answer 404 for a dist-tag until the package its
# publish just created is visible: the first attempt of ui pipeline 18622
# lost exactly this race. Retry the tag, not the publish.
for attempt in 1 2 3 4 5; do
  if npm dist-tag add "@slopkit/ui@${VERSION}" "${CI_COMMIT_SHORT_SHA}" --registry "${REGISTRY}"; then
    break
  fi
  if [ "$attempt" = 5 ]; then
    echo "ERROR: dist-tag ${CI_COMMIT_SHORT_SHA} was not accepted after 5 attempts" >&2
    exit 1
  fi
  sleep $((attempt * 15))
done
