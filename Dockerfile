FROM hub.hamdocker.ir/node:22-alpine AS base
RUN apk add --no-cache libc6-compat openssl
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci --registry=https://registry.npmmirror.com --no-audit --no-fund

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN npx prisma generate
RUN npm run build

FROM base AS runner
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    UPLOAD_DIR=/app/uploads

RUN addgroup --system --gid 1001 nodejs \
    && adduser --system --uid 1001 nextjs

COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/generated ./generated

# Prisma CLI + schema + migrations so the entrypoint can run
# `prisma migrate deploy` before the server starts.
RUN mkdir -p /migrator \
    && printf '%s\n' '{"name":"mehra-metro-migrator","private":true,"dependencies":{"prisma":"7.10.1","dotenv":"18.0.10"}}' > /migrator/package.json \
    && cd /migrator \
    && npm install --no-audit --no-fund --registry=https://registry.npmmirror.com

COPY --from=builder --chown=nextjs:nodejs /app/prisma /migrator/prisma
COPY --from=builder --chown=nextjs:nodejs /app/prisma7.config.ts /migrator/prisma7.config.ts

# Runs migrations (idempotent) on every container start, then execs CMD.
RUN printf '%s\n' \
    '#!/bin/sh' \
    'set -e' \
    'if [ -n "$DATABASE_URL" ]; then' \
    '  echo "[entrypoint] Applying database migrations..."' \
    '  (cd /migrator && ./node_modules/.bin/prisma migrate deploy)' \
    'else' \
    '  echo "[entrypoint] DATABASE_URL is not set; skipping migrations."' \
    'fi' \
    'exec "$@"' \
    > /app/docker-entrypoint.sh \
    && chmod +x /app/docker-entrypoint.sh \
    && chown -R nextjs:nodejs /migrator /app/docker-entrypoint.sh

RUN mkdir -p /app/uploads && chown -R nextjs:nodejs /app/uploads

# npm is only needed while building; it ships vulnerable dev dependencies.
RUN rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx

USER nextjs
EXPOSE 3000

ENTRYPOINT ["/app/docker-entrypoint.sh"]
CMD ["node", "server.js"]
