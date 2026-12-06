# syntax=docker/dockerfile:1.7

# -----------------------------------------------------------------------------
# Stage 1: Dependency installer / builder
# -----------------------------------------------------------------------------
FROM node:20-alpine AS builder

WORKDIR /app

# Install only production dependencies for a lean runtime image
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# -----------------------------------------------------------------------------
# Stage 2: Hardened minimal runtime
# -----------------------------------------------------------------------------
FROM node:20-alpine AS runtime

LABEL org.opencontainers.image.title="b2b-oms" \
      org.opencontainers.image.description="B2B Order Management System API" \
      org.opencontainers.image.source="https://github.com/SomiduD/End-to-End-Cloud-CICD-Pipeline-for-a-B2B-Order-Management"

ENV NODE_ENV=production \
    PORT=3000

WORKDIR /app

# Create dedicated non-root user and group
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# Copy production node_modules and application source with proper ownership
COPY --from=builder --chown=appuser:appgroup /app/node_modules ./node_modules
COPY --chown=appuser:appgroup package.json ./
COPY --chown=appuser:appgroup src ./src

USER appuser

EXPOSE 3000

# Container-level health check hitting /health using built-in Node fetch/http
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "const http=require('http');http.get('http://127.0.0.1:'+(process.env.PORT||3000)+'/health',r=>process.exit(r.statusCode===200?0:1)).on('error',()=>process.exit(1));"

CMD ["node", "src/server.js"]
