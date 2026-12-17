# Container untuk Google Cloud Run (atau server Node mana pun).
# Nilai NEXT_PUBLIC_* dibaca dari .env.production saat build (nilainya publik, tampil di browser).
# Rahasia server (REVALIDATE_SECRET) TIDAK dimasukkan ke image; diisi sebagai env var di Cloud Run.

FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

FROM node:22-alpine AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN test -f .env.production || (echo "Buat .env.production dari .env.production.example dulu." && exit 1)
RUN npm test && npm run build

FROM node:22-alpine AS run
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=8080
RUN addgroup -S app && adduser -S app -G app
COPY --from=build --chown=app:app /app/.next/standalone ./
COPY --from=build --chown=app:app /app/.next/static ./.next/static
COPY --from=build --chown=app:app /app/public ./public
USER app
EXPOSE 8080
CMD ["node", "server.js"]
