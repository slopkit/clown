{
  description = "SlopKit UI — component library at ui.slopkit.dev";

  inputs = {
    push.url = "git+https://gitlab.techtailors.net/slopkit/push?ref=main";
    nixpkgs.follows = "push/nixpkgs";
  };

  outputs = { push, ... }: {
    lib.x86_64-linux = push.lib.x86_64-linux;
  };
}
