# syntax=docker/dockerfile:1

FROM node:24-bookworm-slim AS dependencies
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

FROM node:24-bookworm-slim AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=dependencies /app/node_modules ./node_modules
COPY . .
ARG GAMERHQ_WEB_VERSION=unversioned
ENV GAMERHQ_WEB_VERSION=${GAMERHQ_WEB_VERSION}
# sharp only resizes pictures for next/image, which this website does not use. Without it the upload to the server is a fifth smaller.
RUN npm run build && rm -rf .next/standalone/node_modules/sharp .next/standalone/node_modules/@img

FROM node:24-bookworm-slim AS runner
WORKDIR /app
ARG GAMERHQ_WEB_VERSION=unversioned
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=3000 \
    GAMERHQ_WEB_VERSION=${GAMERHQ_WEB_VERSION}
LABEL org.opencontainers.image.title="gamerhq-web" \
      org.opencontainers.image.version=${GAMERHQ_WEB_VERSION}

RUN groupadd --system --gid 1001 nodejs \
    && useradd --system --uid 1001 --gid nodejs nextjs

COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/scripts/production-preflight.mjs ./scripts/production-preflight.mjs
COPY --from=builder --chown=nextjs:nodejs /app/scripts/production-http-smoke.mjs ./scripts/production-http-smoke.mjs
COPY --from=builder --chown=nextjs:nodejs /app/scripts/staging-host-smoke.mjs ./scripts/staging-host-smoke.mjs

USER nextjs
EXPOSE 3000

CMD ["node", "server.js"]
