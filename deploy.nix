# One Docker image: the library at ui.slopkit.dev and the docs site (apps/docs)
# at clown.slopkit.dev, from the same nginx root. See the Dockerfile.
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
