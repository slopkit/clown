# Everything to build and test the library, the docs site and the Topcoat crate:
# `devenv shell -- <command>`. CI takes the same Rust release
# (ci/topcoat-test.sh).
{ pkgs, ... }:
{
  languages.rust = {
    enable = true;
    channel = "stable";
    version = "1.101.0";
    components = [
      "rustc"
      "cargo"
      "clippy"
      "rustfmt"
    ];
  };
  languages.javascript = {
    enable = true;
    package = pkgs.nodejs_26;
    # For apps/docs.
    bun.enable = true;
  };
}
