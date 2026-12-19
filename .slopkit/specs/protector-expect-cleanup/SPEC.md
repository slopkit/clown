---
mr_iid: 48
---
# Clear the protector expect backlog in CI and topcoat

Status: draft (kit::spec). Scope: `.protector/expect.nix`, `.gitlab-ci.yml`, and `packages/topcoat`.

## Problem Statement

[`.protector/expect.nix`](../../../.protector/expect.nix) waives 138 violations. One is a shellcheck finding on [`.gitlab-ci.yml`](../../../.gitlab-ci.yml); the other 137 are rustfmt findings on every Rust source file in `packages/topcoat` except the generated `registry/components/mod.rs`.

The waivers keep the gate green while two real problems stay:

- The CI `before_script` runs `export PATH="$(nix ... build ...)/bin:$PATH"`. Shellcheck warns that exporting a command substitution masks the command's exit status (SC2155), so a failed `nix build` can leave the job running with a broken PATH. The same script also carries `!reference [.node, before_script]`, which is GitLab YAML rather than shell and should not reach the shell linter.
- No Rust source in the crate meets rustfmt. Contributors cannot use `cargo fmt --check` as a gate, and the generator writes wrappers that are formatted differently from every other crate on the runners.

## Solution

Delete every entry from the expected-violations list by fixing the underlying findings. The CI script has no shellcheck findings, `cargo fmt --check` passes across `packages/topcoat`, and regenerating the crate wrappers with `node rebuild.js` still produces rustfmt-clean files.

## User Stories

1. As a maintainer changing CI, I want the scripts in `.gitlab-ci.yml` to be shellcheck-clean, so a failed `nix build` stops the job and no waiver hides script issues.
2. As a maintainer editing a component, I want regenerated Rust wrappers to be rustfmt-clean, so `node rebuild.js` leaves no formatting diff.
3. As a maintainer of the topcoat crate and its example app, I want `cargo fmt --check` to pass with no protector waivers, so formatting is enforced for generated and handwritten Rust alike.

## Implementation Decisions

Each item deletes its expect entries; none adds a waiver or changes the protector stack.

1. `gitlab-ci/shellcheck` on `.gitlab-ci.yml` (expect line 3). Split the PATH assignment and `export` so the command substitution's exit status is not masked, and replace the `!reference [.node, before_script]` step with a YAML anchor or alias that resolves to the same PATH command. The job set, tags, rules, and commands stay the same. Files: [`.gitlab-ci.yml`](../../../.gitlab-ci.yml).
2. `rustfmt/rustfmt` on the generated crate sources (expect lines 16-137 and 138, 123 files: `packages/topcoat/registry/components/vk_*.rs` and `packages/topcoat/src/generated.rs`). Make [`generate.mjs`](../../../packages/topcoat/generate.mjs) run `rustfmt --edition 2024` over the `.rs` files it writes, then regenerate with `node rebuild.js`. Formatting only: no generated markup, module list, or asset table changes. Files: `packages/topcoat/generate.mjs`, `packages/topcoat/registry/components/vk_*.rs`, `packages/topcoat/src/generated.rs`.
3. `rustfmt/rustfmt` on the example app (expect lines 4-15, 12 files under `packages/topcoat/examples/community/src`). Run `rustfmt --edition 2024` on those files. Files: `packages/topcoat/examples/community/src/main.rs`, `verify.rs`, and `components/vk_*.rs`.
4. `rustfmt/rustfmt` on the handwritten crate sources (expect lines 139-140). Run `rustfmt --edition 2024` on `packages/topcoat/src/lib.rs` and `packages/topcoat/src/tests.rs`.

## Testing Decisions

- `protector check --dir . --gate ci` runs against the committed tree. Acceptance is that the four groups above are gone from `.protector/expect.nix`, no unexpected violations appear, and the remaining expect list is empty.
- `bash ci/topcoat-generated.sh` proves regenerated wrappers stay checked in and unchanged after formatting.
- `bash ci/topcoat-test.sh` proves the crate and example still compile and pass their tests.
- Shellcheck on the scripts extracted from `.gitlab-ci.yml` reports nothing.
- A tester checks the docs site and the topcoat example for regressions; nothing user-visible should change, since the edits are formatting and CI script structure only.

## Out of Scope

- Any component behavior, markup, registry API, or docs output.
- Changing `.protector/stack.nix` pins or adding protector policies.
- Removing the existing `#[rustfmt::skip]` attribute on the generated module in `src/lib.rs`.
- New CI jobs beyond what these fixes need.

## Further Notes

The protector layout in this repository is already current: `.protector/stack.nix`, `.protector/expect.nix`, and the generated flake files landed with `wito/protector-layout` (merge !47), and the flake pins match the stack pins. No migration or `protector sync` regeneration is part of this work. The local guardian CLI is protector 0.1.0, which rejects the newer `backends.gitlab-ci.dependsOn` field in `stack.nix`, so run the gate through the pinned flake shell.
