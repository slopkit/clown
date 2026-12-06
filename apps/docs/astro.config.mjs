import { defineConfig } from 'astro/config';
import slopkit from '@slopkit/brand';

// The docs share an nginx root with the library (see the Dockerfile), so the
// pages own the HTML routes and the library owns every asset path. ci/build-site.mjs
// fails the build if a file in dist/ would replace a library file.
export default defineConfig({
  integrations: [
    slopkit({
      product: 'clown',
      // Served by the same nginx as the library, so a preview deploy demos
      // the library under review.
      uiOrigin: '',
      nav: [
        { label: 'How it works', href: '/#how' },
        { label: 'Get started', href: '/start/' },
        { label: 'Docs', href: '/docs/' },
      ],
      llms: {
        notes: `## Component reference

Every component has an HTML page at /docs/<category>/<component>/ with a live demo, example markup, the import line and its attributes, events and slots. Agent skills with the same reference, one Markdown file per category and component, are in the repository under .cursor/skills/slopkit-ui/ (https://github.com/slopkit/clown/tree/main/.cursor/skills/slopkit-ui).`,
      },
    }),
  ],
  build: {
    // Each page's own CSS is a few KB; inline it rather than block the first
    // paint on another request.
    inlineStylesheets: 'always',
  },
  vite: {
    // The component catalog is generated into the library package.
    server: { fs: { allow: ['../..'] } },
  },
});
