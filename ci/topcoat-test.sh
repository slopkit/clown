#!/usr/bin/env bash
# Format check, clippy and tests for the slopkit-ui Rust crate (packages/topcoat)
# on the rev-pinned Rust 1.101.0 toolchain, the one slopkit/roast, rig and mob
# use. Cargo's home and target stay on the runner between pipelines, so only
# what changed recompiles. Run from the repository root.
#
# Reads: HOME (cache location).
set -euo pipefail

export CARGO_HOME="$HOME/.cache/slopkit-ui-cargo/home"
export CARGO_TARGET_DIR="$HOME/.cache/slopkit-ui-cargo/target"

nix --extra-experimental-features 'nix-command flakes' shell --impure --expr '
  let
    overlay = import (builtins.getFlake "github:oxalica/rust-overlay/a1f0647af3cee99ebb5588c72b326ec46437bd9f");
    pkgs = import (builtins.getFlake "github:NixOS/nixpkgs/d2f67949798825fe853f7c5d0492b8bf016d3f88") { overlays = [ overlay ]; };
  in [ pkgs.rust-bin.stable."1.101.0".default pkgs.stdenv.cc ]
' -c bash -euc '
  cd packages/topcoat
  cargo fmt --check
  cargo clippy --locked --all-targets -- -D warnings
  cargo test --locked
'
