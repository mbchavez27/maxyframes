# Runs the built Worker locally in workerd (via wrangler dev), with D1 and R2 emulated on disk.
# Production runs on Cloudflare Workers; this image is for local use and self-contained demos.
# workerd needs glibc, so this uses Debian slim rather than Alpine.
FROM node:24-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production \
    WRANGLER_SEND_METRICS=false \
    # Lets CF_ACCESS_* from the container environment reach the Worker as vars.
    CLOUDFLARE_INCLUDE_PROCESS_ENV=true
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/.svelte-kit/cloudflare ./.svelte-kit/cloudflare
COPY package.json wrangler.jsonc ./
COPY drizzle ./drizzle
VOLUME /data
EXPOSE 8787
# Schema first, then serve. Local D1 and R2 state live in /data.
CMD ["sh", "-c", "npx wrangler d1 migrations apply DB --local --persist-to /data && exec npx wrangler dev .svelte-kit/cloudflare/_worker.js --ip 0.0.0.0 --port 8787 --persist-to /data"]
