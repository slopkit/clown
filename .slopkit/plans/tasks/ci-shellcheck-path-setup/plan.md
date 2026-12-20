---
title: CI PATH setup passes shellcheck with no waiver
status: "status::draft"
kind: task
spec: guardian-ci-shellcheck-path
source_mr_iid: 52
split_from_mr_iid: 52
mr_iid: 53
---
# CI PATH setup passes shellcheck with no waiver

**Outcome:** the protector expect list is empty and the CI shell jobs fail fast with their own error when the Node build in the PATH setup fails.
**Spec:** [guardian-ci-shellcheck-path](../../../specs/guardian-ci-shellcheck-path/SPEC.md), Implementation Decisions 1–4.

## Problem and evidence

`.protector/expect.nix` holds a single waiver: `gitlab-ci/shellcheck` on `.gitlab-ci.yml` (digest `e1a0c3e2…`). The waived finding is SC2155 on the `.node` `before_script` PATH export:

```sh
export PATH="$(nix --extra-experimental-features 'nix-command flakes' build --no-link --print-out-paths "github:NixOS/nixpkgs/d2f67949798825fe853f7c5d0492b8bf016d3f88#nodejs_${NODE_VERSION}")/bin:$PATH"
```

The assignment and the command substitution share one statement, so a failed `nix build` does not stop the job: the substitution expands to nothing, `PATH` becomes `/bin:$PATH`, and the job keeps running until something fails later because `node` cannot be found. The error is then far from its cause, and the waiver keeps the gate green over it.

`.npm_publish_setup` and `publish:npm` also put GitLab `!reference` tags into `before_script` lists (`!reference [.node, before_script]` and `!reference [.npm_publish_setup, before_script]`). Those are GitLab YAML constructs, not shell commands, and the shell linter should not see them at all.

## In scope

- `.protector/expect.nix` has no entries, with no replacement waiver.
- A failing Node `nix build` stops the job at the PATH setup step with the build's own error, before any later step runs.
- A successful Node `nix build` exports the same `PATH` value as today.
- No `!reference` tag remains in a job's `before_script`; the lists resolve to the same commands in the same order.
- Every job name, stage, tag, rule, variable, and command result keeps its current value.

## Out of scope

- Changing `.protector/stack.nix` pins or adding protector policies.
- Component, docs, or topcoat source changes.
- Any other CI cleanup: job layout, includes, caches, or runner tags.

## Risks and unknowns

- The local guardian CLI is protector 0.1.0 and cannot parse the backend `dependsOn` field, so local `protector check` cannot be the proof. Check: run the gate through the pinned Flake shell; the CI `protector:check` job is the authority because it substitutes the engines from cache.slopkit.dev. Fallback: rely on that job's output together with the empty expect list.
- YAML anchors and aliases resolve differently from `!reference` across `extends`, and `publish:npm` overrides the `before_script` it would inherit, so it must still resolve to the PATH export, `cd "$PKG_DIR"`, and then `node ../../rebuild.js`. Check: render the pipeline and compare the resolved `before_script` of every job that extends `.node` or `.npm_publish_setup` against `main`. Fallback: if anchors cannot express the nested list cleanly, repeat the two PATH setup lines in the setup job; duplication is acceptable if every job resolves identically.
- The shell linter reads the script fields of the parsed YAML, so one leftover tag or a script split that still packs two commands into one assignment-statement keeps the finding alive once the waiver is gone. Check: the branch `protector:check` job reports no findings for `.gitlab-ci.yml`. Fallback: fix the reported line rather than adding a waiver.

## Dependencies

None.

## Approach

Fix the shell line instead of waiving it: assign the build's output path to a variable in its own statement, then export `PATH` from that variable. A failing build then fails the assignment under the runner's `set -e`, before `PATH` changes, and the resolved value is unchanged. Carry the setup with a YAML anchor at the `.node` definition and aliases where the `!reference` tags sit now, so the tags vanish from every script field while the resolved lists keep their commands and order. Rejected: duplicating the PATH export into each job, which lets the jobs drift, and keeping `!reference`, which leaves the tagged node in the linter's input. Remove the waiver entry from `.protector/expect.nix`, leaving the list empty.

## Acceptance criteria

- Given a `.node` job whose Node `nix build` fails, when the job runs its `before_script`, then it stops at the PATH setup step with the build's error and runs no later step.
- Given a successful Node `nix build`, when a `.node` job runs, then `PATH` resolves to the same value as before this change.
- Given the changed `.gitlab-ci.yml`, when shellcheck runs on it, then it reports no findings.
- Given the protector gate runs on the repository, when it checks the CI gate, then `.protector/expect.nix` has no entries and no unexpected violations are reported.
- Given the pipeline is rendered, when a job extending `.node` or `.npm_publish_setup` runs, then its resolved `before_script` holds the same commands in the same order as before, and `publish:npm` still runs `node ../../rebuild.js` after `cd "$PKG_DIR"`.
- All job names, stages, tags, rules, and variables keep their current values.

## Proof

- `protector check --dir . --gate ci` through the pinned Flake shell reports no unexpected violations, and `.protector/expect.nix` contains an empty violation list.
- The branch pipeline's `protector:check` job passes on this MR.
- The rendered pipeline shows `topcoat:generated`, `purge:cloudflare`, `publish:local`, `publish:local-release`, and `publish:npm` with the same resolved `before_script` commands as `main`, and `publish:npm` keeps its extra `node ../../rebuild.js` step.
- A branch job extending `.node` (for example `topcoat:generated`) reaches `node` on its `PATH`.
- For the failure path: a local `bash -ec` run of the setup lines with a stub `nix` that exits non-zero stops at the assignment, while the old single-line export continues past it.

## Open decisions

None.
