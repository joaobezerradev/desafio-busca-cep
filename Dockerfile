FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

FROM node:20-alpine

WORKDIR /app

COPY --from=builder /app/package*.json ./
RUN npm install --omit=dev

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/views ./views
COPY --from=builder /app/data ./data

ENV PORT=3000
ENV NODE_ENV=production
ENV LOGS_DIR=/app/logs
ENV TELEMETRY_LOG_PATH=/app/logs/telemetry.jsonl
ENV CSV_PATH=/app/data/postal-codes.csv
ENV CACHE_TTL_MS=3600000

RUN mkdir -p /app/logs

EXPOSE 3000

CMD ["node", "dist/main"]
