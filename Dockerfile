FROM node:24-alpine AS build

WORKDIR /app

COPY rebuild.js ./
COPY ci/build-site.mjs ci/build-site.mjs
COPY ci/verify-chat-site.mjs ci/verify-chat-site.mjs
COPY docs/components docs/components
COPY packages/components packages/components
COPY .cursor/skills/slopkit-ui .cursor/skills/slopkit-ui

COPY packages/chat/package.json packages/chat/package-lock.json packages/chat/
RUN cd packages/chat && npm ci

COPY packages/chat packages/chat

RUN node rebuild.js && cd packages/chat && npm run build && cd /app && node ci/build-site.mjs && node ci/verify-chat-site.mjs

FROM nginx:1.27.4-alpine

COPY nginx-default.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/public /usr/share/nginx/html

EXPOSE 80
