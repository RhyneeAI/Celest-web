# Multi-stage Dockerfile for Celestl Web (Nuxt 4 + Nitro + better-sqlite3)
FROM node:22-slim AS builder
WORKDIR /app

# Fallback native build deps if better-sqlite3 compiles from source
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ \
    && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
# Exclude broken host symlink if present during Docker build
RUN rm -rf public/storage

ENV NODE_OPTIONS="--max-old-space-size=2048"
RUN npm run build

FROM node:22-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=3000

COPY --from=builder /app/.output ./.output
RUN mkdir -p /app/data

EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]
