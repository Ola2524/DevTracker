# syntax=docker/dockerfile:1

# ---------- Stage 1: Backend build ----------
FROM node:22-alpine AS backend-build
WORKDIR /app/backend

COPY backend/package.json backend/package-lock.json ./
RUN npm ci

COPY backend/ ./
# Prisma CLI is a devDependency; schema lives in backend/prisma
RUN npx prisma generate && npm run build

# ---------- Stage 2: Frontend build ----------
FROM node:22-alpine AS frontend-build
WORKDIR /app/frontend

COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

COPY frontend/ ./
ARG NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
RUN npm run build

# ---------- Stage 3: Production ----------
FROM node:22-alpine AS production
WORKDIR /app
ENV NODE_ENV=production

RUN addgroup -g 1001 appgroup && adduser -u 1001 -G appgroup -s /bin/sh -D appuser

# Backend: dist, node_modules (with generated prisma client), prisma schema
COPY --from=backend-build --chown=appuser:appgroup /app/backend/dist ./backend/dist
COPY --from=backend-build --chown=appuser:appgroup /app/backend/node_modules ./backend/node_modules
COPY --from=backend-build --chown=appuser:appgroup /app/backend/prisma ./backend/prisma
COPY --from=backend-build --chown=appuser:appgroup /app/backend/package.json ./backend/package.json

# Frontend: Next.js standalone output
COPY --from=frontend-build --chown=appuser:appgroup /app/frontend/.next/standalone ./frontend
COPY --from=frontend-build --chown=appuser:appgroup /app/frontend/.next/static ./frontend/.next/static
COPY --from=frontend-build --chown=appuser:appgroup /app/frontend/public ./frontend/public

COPY --chown=appuser:appgroup docker-entrypoint.sh /app/docker-entrypoint.sh
COPY --chown=appuser:appgroup .env.example /app/.env.example
RUN chmod +x /app/docker-entrypoint.sh

RUN apk add --no-cache wget

USER appuser
EXPOSE 3000 4000

HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD wget -qO- http://localhost:4000/health || exit 1

CMD ["/bin/sh", "/app/docker-entrypoint.sh"]
