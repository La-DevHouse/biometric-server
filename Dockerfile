# syntax=docker/dockerfile:1
#
# Imagen de biometric-server (app) y biometric-worker (worker), desde el mismo repo.
# Coolify: Build Pack = Dockerfile. La app usa la etapa final (`app`, default);
# el worker pone "Docker Build Stage Target" = `worker` y así no corre `next build`.
# Ver docs/06-infrastructure.md → "Build con Dockerfile".

# ---------- base: Node + lo que piden Prisma (openssl) y el healthcheck (curl)
FROM node:22-bookworm-slim AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
RUN apt-get update \
 && apt-get install -y --no-install-recommends openssl ca-certificates curl \
 && rm -rf /var/lib/apt/lists/*

# ---------- deps: todas las dependencias, desde el lockfile
FROM base AS deps
COPY package.json package-lock.json ./
# `postinstall` corre `prisma generate`: necesita el schema
COPY prisma ./prisma
RUN npm ci --no-audit --no-fund && npm cache clean --force

# ---------- prod-deps: lo mismo sin devDependencies (tailwind, eslint, typescript, playwright...)
FROM deps AS prod-deps
# npm baja también los binarios para musl (Alpine); esta imagen es glibc (Debian),
# así que sobran ~170 MB (swc de Next, canvas, libvips).
RUN npm prune --omit=dev --no-audit --no-fund && npm cache clean --force  && rm -rf node_modules/@next/swc-*-musl node_modules/@napi-rs/canvas-*-musl node_modules/@img/*linuxmusl*

# ---------- build: next build (solo la app)
FROM deps AS build
# lib/db.ts exige DATABASE_URL al importarse, y `next build` lo importa al
# recolectar páginas. No se conecta: basta un valor de mentira, así la clave
# real no queda en la imagen. Si Coolify la pasa como build arg, se usa esa.
ARG DATABASE_URL=postgresql://build:build@localhost:5432/build
ENV DATABASE_URL=$DATABASE_URL
COPY . .
RUN npm run build && rm -rf .next/cache

# ---------- runtime: lo común a app y worker
FROM base AS runtime
ENV NODE_ENV=production
COPY --from=prod-deps /app/node_modules ./node_modules
COPY . .

# ---------- worker: sin build de Next
FROM runtime AS worker
EXPOSE 3001
CMD ["npm", "run", "worker"]

# ---------- app (etapa final = default de Coolify)
FROM runtime AS app
COPY --from=build /app/.next ./.next
EXPOSE 3000
# npm start = prisma migrate deploy && tsx server.ts --prod
CMD ["npm", "start"]
