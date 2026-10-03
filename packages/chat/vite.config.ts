import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { resolve } from "node:path";

const root = import.meta.dirname;

const elementNames = [
  "chat",
  "chat-code",
  "chat-composer",
  "chat-message",
  "chat-prompt-nav",
  "chat-reasoning",
  "chat-status",
  "chat-tool",
  "chat-transcript",
];

const elementEntries: Record<string, string> = {
  elements: resolve(root, "src/elements/index.ts"),
  ...Object.fromEntries(
    elementNames.map((name) => [
      `elements/${name}`,
      resolve(root, `src/elements/${name}.tsx`),
    ]),
  ),
};

const esmFileNames = (_format: string, entryName: string) => `${entryName}.js`;

export default defineConfig(({ mode }) => {
  if (mode === "react") {
    return {
      plugins: [react(), tailwind()],
      build: {
        minify: "esbuild",
        outDir: "dist",
        emptyOutDir: false,
        lib: {
          entry: resolve(root, "src/react/index.ts"),
          formats: ["es"],
          fileName: () => "react.js",
        },
        rollupOptions: {
          external: [
            "react",
            "react-dom",
            "react-dom/client",
            "react/jsx-runtime",
          ],
        },
      },
    };
  }

  if (mode === "core") {
    return {
      build: {
        minify: "esbuild",
        outDir: "dist",
        emptyOutDir: false,
        lib: {
          entry: {
            model: resolve(root, "src/model/index.ts"),
            transport: resolve(root, "src/transport/index.ts"),
          },
          formats: ["es"],
          fileName: esmFileNames,
        },
      },
    };
  }

  return {
    plugins: [react(), tailwind()],
    define: {
      "process.env.NODE_ENV": JSON.stringify("production"),
    },
    build: {
      minify: "esbuild",
      outDir: "dist",
      emptyOutDir: true,
      lib: {
        entry: elementEntries,
        formats: ["es"],
        fileName: esmFileNames,
      },
    },
  };
});
