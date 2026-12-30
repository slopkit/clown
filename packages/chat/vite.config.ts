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
  elements: resolve(root, "src/index.ts"),
  // In the same build as the elements: both must share one tool registry.
  cards: resolve(root, "src/cards.ts"),
  ...Object.fromEntries(
    elementNames.map((name) => [
      `elements/${name}`,
      resolve(root, `src/elements/${name}.tsx`),
    ]),
  ),
};

// Browsers load these files as they are, so minify whitespace too: Vite leaves it
// in ES library builds, for a later bundler to use.
const output = { minify: true } as const;

const esmFileNames = (_format: string, entryName: string) => `${entryName}.js`;

export default defineConfig(({ mode }) => {
  // The stack runs the element build in watch mode. Clearing the output on
  // every rebuild would delete the react/core artifacts the same process
  // serves for the importmap.
  const watching = process.env.RIG_CHAT_WATCH === "1";
  if (mode === "react") {
    const reactEntries: Record<string, string> = {
      react: resolve(root, "src/react/index.ts"),
      "chat-styles": resolve(root, "src/styles/index.ts"),
    };
    return {
      plugins: [react(), tailwind()],
      build: {
        minify: true,
        outDir: "dist",
        emptyOutDir: false,
        lib: {
          entry: reactEntries,
          formats: ["es"],
          fileName: (_format, entryName) => `${entryName}.js`,
          cssFileName: "chat",
        },
        rolldownOptions: {
          output,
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

  // For npm (ci/build-npm-chat.mjs). A project that installs it has a bundler
  // and may have React, Shiki and Pierre's packages already, so they stay
  // imports, and it ships one copy of each.
  if (mode === "npm") {
    return {
      plugins: [react(), tailwind()],
      build: {
        minify: true,
        emptyOutDir: true,
        lib: {
          entry: {
            ...elementEntries,
            react: resolve(root, "src/react/index.ts"),
            "chat-styles": resolve(root, "src/styles/index.ts"),
            model: resolve(root, "src/model/index.ts"),
            transport: resolve(root, "src/transport/index.ts"),
          },
          formats: ["es"],
          fileName: esmFileNames,
          cssFileName: "chat",
        },
        rolldownOptions: { output, external: /^(react|react-dom|markdown-it|@pierre\/(diffs|trees))(\/|$)/ },
      },
    };
  }

  if (mode === "core") {
    return {
      build: {
        minify: true,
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
        rolldownOptions: { output },
      },
    };
  }

  return {
    plugins: [react(), tailwind()],
    define: {
      "process.env.NODE_ENV": JSON.stringify("production"),
    },
    build: {
      minify: true,
      outDir: "dist",
      emptyOutDir: !watching,
      lib: {
        entry: elementEntries,
        formats: ["es"],
        fileName: esmFileNames,
      },
      rolldownOptions: { output },
    },
  };
});
