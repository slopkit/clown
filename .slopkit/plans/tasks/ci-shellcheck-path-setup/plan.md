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
**Spec:** [guardian-ci-shellcheck-path](../../../specs/guardian-ci-shellcheck-path/SPEC.md), items 1–4.

## Problem and evidence

`.protector/expect.nix` waives one finding: `gitlab-ci/shellcheck` on `.gitlab-ci.yml`. The waived line is the `.node` `before_script` PATH export:

```sh
export PATH="$(nix ... build ...)/bin:$PATH"
```

Shellcheck flags it as SC2155: the assignment and the command substitution share one statement, so if the `nix build` fails the shell keeps running with an empty substitution in `PATH` and the job only dies later when `node` is not found.

The same pipeline feeds GitLab `!reference` tags into `before_script` lists (`.npm_publish_setup`, `publish:npm`). Those are GitLab constructs, not shell commands, and should not reach the shell linter.

## In scope

- The shellcheck waiver for `.gitlab-ci.yml` is gone from `.protector/expect.nix`, with no replacement waiver.
- The PATH export no longer hides a failed Node build: a failing build stops the job at that step with the build's own error.
- `!reference` tags no longer appear in job `before_script` lists.
- Every job name, stage, tag, rule, variable, and command result stays as it is today.

## Out of scope

- Changing `.protector/stack.nix` pins or adding protector policies.
- Component, docs, or topcoat source changes.
- Any other waiver; the expect list is down to this single entry.

## Risks and unknowns

- Local `protector check` is 0.1.0 and cannot parse the backend `dependsOn` field, so it cannot be the local proof. Check: run `protector check --dir . --gate ci` through the pinned Flake shell; the CI Protector job is the authority. Fallback: rely on the CI `protector:check` job output together with the empty expect list.
- A YAML anchor replacing `!reference` must resolve to the same PATH setup and keep `publish:npm`'s extra `node rebuild.js` step. Check: inspect the rendered pipeline jobs; any drift in the resolved `before_script` shows there.

## Dependencies

None.

## Approach

Fix the shell line instead of waiving it: split the command substitution into its own variable assignment, then export `PATH` from that variable, so a failing build aborts the job and the resolved `PATH` value is unchanged. Replace the `!reference` indirection with YAML anchors/aliases carrying the same commands. Remove the waiver entry, leaving the expect list empty.

## Acceptance criteria

- Given a `.node` job where the Node `nix build` fails, when the job runs its `before_script`, then the job stops at the PATH setup step with the build's error.
- Given a successful Node `nix build`, when a `.node` job runs, then `PATH` resolves to the same value as before this change.
- Given the current `.gitlab-ci.yml`, when shellcheck runs on it, then it reports no findings.
- Given the protector gate runs, when it checks the repository, then `.protector/expect.nix` has no entries and no unexpected violations are reported.
- Given the pipeline is rendered, when `publish:local` and `publish:npm` run, then their `before_script` resolves to the same steps as before, and `publish:npm` still runs `node rebuild.js`.
- All job names, stages, tags, rules, and variables keep their current values.

## Proof

- `protector check --dir . --gate ci` through the pinned Flake shell reports no unexpected violations, and `.protector/expect.nix` contains an empty violation list.
- The CI `protector:check` job passes on the branch pipeline.
- The pipeline shows `topcoat:generated`, `publish:local`, and `publish:npm` with unchanged resolved scripts, and a Node job reaches `node` on its `PATH`.

## Open decisions

None.
