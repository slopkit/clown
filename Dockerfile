# One nginx root serves the library (ui.slopkit.dev: /slopkit-ui.css,
# /themes/*, /fonts/*, ES modules) and the docs site built from apps/docs
# (clown.slopkit.dev: every HTML page). ci/build-site.mjs merges them and
# fails if a docs file would replace a library file.

FROM node:26-alpine AS build

WORKDIR /app

COPY rebuild.js ./
COPY ci ci
COPY docs/components docs/components
COPY packages/components packages/components
COPY .agents/skills/slopkit-ui .agents/skills/slopkit-ui

COPY packages/chat/package.json packages/chat/package-lock.json packages/chat/
RUN cd packages/chat && npm ci

COPY packages/chat packages/chat

RUN node rebuild.js && cd packages/chat && npm run build

# The docs read the component catalog (docs-data.js, generated above) and the
# theme list from the library at build time. The theme editor inlines
# core/vk-breakpoints-init.js.
FROM oven/bun:1.4-alpine AS docs

WORKDIR /app

COPY --from=build /app/packages/components/docs packages/components/docs
COPY --from=build /app/packages/components/themes packages/components/themes
COPY --from=build /app/packages/components/core/vk-breakpoints-init.js packages/components/core/

COPY apps/docs/package.json apps/docs/bunfig.toml apps/docs/bun.lock apps/docs/
RUN cd apps/docs && bun install --frozen-lockfile

COPY apps/docs apps/docs
# Pages load the library from https://ui.slopkit.dev unless this is set.
ARG PUBLIC_SLOPKIT_UI_ORIGIN=
RUN cd apps/docs && PUBLIC_SLOPKIT_UI_ORIGIN="$PUBLIC_SLOPKIT_UI_ORIGIN" bun run build

FROM build AS site

COPY --from=docs /app/apps/docs/dist apps/docs/dist
RUN node ci/build-site.mjs && node ci/verify-chat-site.mjs && node ci/verify-site.mjs && node ci/verify-vk-all.mjs
# nginx sends these copies (gzip_static), so compressing costs no CPU at runtime.
RUN find public -type f -size +1k \( -name '*.css' -o -name '*.js' -o -name '*.mjs' -o -name '*.json' \
    -o -name '*.map' -o -name '*.svg' -o -name '*.html' -o -name '*.md' -o -name '*.txt' -o -name '*.xml' \) \
    -exec gzip -9 -k {} +

FROM nginx:1.27.4-alpine

COPY nginx-default.conf /etc/nginx/conf.d/default.conf
COPY --from=site /app/public /usr/share/nginx/html
# Check the cache headers against this image's nginx; a wrong one fails the build.
RUN --mount=type=bind,source=ci/verify-headers.sh,target=/verify-headers.sh sh /verify-headers.sh

EXPOSE 80
