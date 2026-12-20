---
mr_iid: 52
---
# Remove the shellcheck waiver on the CI PATH setup

Status: draft (kit::spec). Scope: `.gitlab-ci.yml` and `.protector/expect.nix`.

## Problem Statement

[`.protector/expect.nix`](../../../.protector/expect.nix) waives one protector finding: `gitlab-ci/shellcheck` on [`.gitlab-ci.yml`](../../../.gitlab-ci.yml). The waived finding hides a real shell bug. The `.node` `before_script` runs:

```sh
export PATH="$(nix --extra-experimental-features 'nix-command flakes' build --no-link --print-out-paths "github:NixOS/nixpkgs/d2f67949798825fe853f7c5d0492b8bf016d3f88#nodejs_${NODE_VERSION}")/bin:$PATH"
```

Shellcheck reports SC2155 for this line because the command substitution and the `export` share one statement. If the `nix build` fails, the job does not stop at that line. It continues with an empty substitution result in `PATH`, and the failure only appears later as a missing `node`, far from the cause.

The same YAML also passes GitLab `!reference` tags inside job `before_script` lists. Those are GitLab YAML constructs, not shell commands, so they should not be presented to the shell linter at all.

## Solution

Delete the waiver by fixing the CI script. The CI jobs keep the same names, tags, rules, and commands, but shellcheck reports no findings on `.gitlab-ci.yml` and `.protector/expect.nix` is empty. A failed `nix build` stops the job at the PATH setup step with its own error.

## User Stories

1. As a maintainer changing CI, I want the shell scripts in `.gitlab-ci.yml` to pass shellcheck without a waiver, so a shell bug fails the gate instead of staying hidden.
2. As a maintainer relying on CI, I want a failed `nix build` to stop the job before the PATH export, so no job runs with a broken PATH.
3. As a maintainer reviewing the protector configuration, I want the expect list empty, so every violation is visible in the gate.

## Implementation Decisions

1. Delete the `gitlab-ci/shellcheck` entry for `.gitlab-ci.yml` (expect line 3) from [`.protector/expect.nix`](../../../.protector/expect.nix). Do not replace it with a new waiver.
2. In [`.gitlab-ci.yml`](../../../.gitlab-ci.yml), assign the result of the `nix build` command substitution to a variable on its own line, then export `PATH` using that variable on the following line. The resolved `PATH` value stays identical to today's value, and the job stops when `nix build` fails.
3. Replace the `!reference [.node, before_script]` entry in the npm publish setup with a YAML anchor or alias that resolves to the same `PATH` setup command. The `publish:npm` job keeps its extra `node rebuild.js` step.
4. Keep every job name, stage, tag, rule, variable, and command result unchanged.

Files:

- [`.gitlab-ci.yml`](../../../.gitlab-ci.yml)
- [`.protector/expect.nix`](../../../.protector/expect.nix)

## Testing Decisions

- `protector check --dir . --gate ci` passes through the pinned Flake shell (the local guardian CLI is protector 0.1.0 and cannot parse the newer backend `dependsOn` field). The acceptance result is that `.protector/expect.nix` has no entries and the gate reports no unexpected violations.
- The CI pipeline runs the same jobs as before. The node jobs still resolve the same Node path, and the Rust and docs jobs are unchanged.
- A tester checks the pipeline jobs and the docs site for regressions. No user-visible behavior changes.

## Out of Scope

- Changing `.protector/stack.nix` pins or adding protector policies.
- Any component, docs, or topcoat source changes.
- Re-enabling or removing any other waiver; the expect list is already down to this one entry.

## Further Notes

The protector layout is already current: `.protector/stack.nix`, `.protector/expect.nix`, `.protector/flake.nix`, and `.protector/flake.lock` exist, and no legacy root `protector.*.nix` files remain. The flake pins match the stack pins, so this review does not migrate files or regenerate the flake. Local `protector sync --check` cannot run because protector 0.1.0 rejects `backends.gitlab-ci.dependsOn`; the CI protector job uses the pinned flake and is the authority for the check.
