{
  app = {
    name = "slopkit-ui";
    type = "dockerfile";
    domain = "ui.slopkit.dev";
    extraDomains = [ "clown.slopkit.dev" ];

    resources = {
      cpu = "100m";
      memory = "256Mi";
    };

    replicas = 1;
  };
}
