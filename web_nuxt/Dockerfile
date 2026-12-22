# Multi-stage Dockerfile for Celestl Web (Nuxt 4 + Nitro + better-sqlite3)
FROM node:22-alpine AS builder
WORKDIR /app

# Native build deps for better-sqlite3
RUN apk add --no-cache python3 make g++

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
# Exclude broken host symlink if present during Docker build
RUN rm -rf public/storage

ENV NODE_OPTIONS="--max-old-space-size=2048"
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=3000

COPY --from=builder /app/.output ./.output
# Preserve seed database template if volume is empty
COPY --from=builder /app/server/database/data/celestl.sqlite ./seed/celestl.sqlite

# Ensure runtime data dir exists
RUN mkdir -p /app/data

EXPOSE 3000
CMD ["sh", "-c", "if [ ! -f /app/data/celestl.sqlite ]; then cp /app/seed/celestl.sqlite /app/data/celestl.sqlite; fi && exec node .output/server/index.mjs"]
