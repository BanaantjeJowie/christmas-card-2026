FROM node:22-alpine AS build

WORKDIR /app

COPY frontend/package*.json ./frontend/
RUN cd frontend && npm ci
COPY frontend/ ./frontend/
COPY assets/ ./assets/
ARG GREETING_TITLE
ARG GREETING_MESSAGE
ARG GREETING_SIGNATURE
RUN cd frontend && npm run build

COPY backend/package*.json ./backend/
RUN cd backend && npm ci
COPY backend/ ./backend/
RUN cd backend && npm run build

FROM node:22-alpine AS runtime

WORKDIR /app
RUN addgroup -g 1001 -S nodejs \
    && adduser -S nodejs -u 1001 \
    && apk add --no-cache wget su-exec

COPY backend/package*.json ./backend/
RUN cd backend && npm ci --omit=dev && npm cache clean --force
COPY --from=build --chown=nodejs:nodejs /app/backend/dist ./backend/dist
COPY --from=build --chown=nodejs:nodejs /app/frontend/dist ./frontend/dist

COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod 755 /usr/local/bin/docker-entrypoint.sh && mkdir -p /app/data && chown -R nodejs:nodejs /app/data

ENV NODE_ENV=production
ENTRYPOINT ["/usr/local/bin/docker-entrypoint.sh"]
EXPOSE 5000
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
    CMD test -w /app/data && wget -q --spider http://127.0.0.1:5000/health || exit 1

CMD ["node", "backend/dist/index.js"]
