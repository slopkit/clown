#!/usr/bin/env bash
# Publish the tagged version of @slopkit/ui to this project's GitLab npm
# registry. Run in the package directory (PKG_DIR) with npm on PATH.
#
# Reads: CI_COMMIT_TAG, CI_API_V4_URL, CI_PROJECT_ID, CI_JOB_TOKEN.
set -euo pipefail

REGISTRY="${CI_API_V4_URL}/projects/${CI_PROJECT_ID}/packages/npm/"
npm version "${CI_COMMIT_TAG#v}" --no-git-tag-version --allow-same-version
npm config set "@slopkit:registry" "${REGISTRY}" --location=project
npm config set "//${REGISTRY#https://}:_authToken" "${CI_JOB_TOKEN}" --location=project
npm publish --registry "${REGISTRY}"
