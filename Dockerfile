FROM node:24-alpine AS build

WORKDIR /app

COPY rebuild.js ./
COPY ci/build-site.mjs ci/build-site.mjs
COPY docs/components docs/components
COPY packages/components packages/components
COPY .cursor/skills/slopkit-ui .cursor/skills/slopkit-ui

RUN node rebuild.js && node ci/build-site.mjs

FROM nginx:1.27.4-alpine

COPY .push-nginx-default.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/public /usr/share/nginx/html

EXPOSE 80
