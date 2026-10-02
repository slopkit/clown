import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { resolve } from "node:path";

export default defineConfig(({ mode }) => {
  const isReact = mode === "react";
  return {
    plugins: [react(), tailwind()],
    build: {
      minify: "esbuild",
      outDir: "dist",
      emptyOutDir: !isReact,
      lib: {
        entry: isReact
          ? resolve(import.meta.dirname, "src/react/index.ts")
          : resolve(import.meta.dirname, "src/elements/index.ts"),
        formats: ["es"],
        fileName: () => (isReact ? "react.js" : "elements.js"),
      },
      rollupOptions: isReact
        ? {
            external: [
              "react",
              "react-dom",
              "react-dom/client",
              "react/jsx-runtime",
            ],
          }
        : {},
    },
  };
});
