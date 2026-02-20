require('dotenv').config();

const env = require('env-var');

export type AppConfig = {
  port: number;
  nodeEnv: string;
  logsDir: string;
  telemetryLogPath: string;
  csvPath: string;
  workerDir: string;
  cacheTtlMs: number;
};

export function getEnvConfig(): AppConfig {
  const logsDir = env.get('LOGS_DIR').asString();
  return {
    port: env.get('PORT').asPortNumber(),
    nodeEnv: env.get('NODE_ENV').asString(),
    logsDir,
    telemetryLogPath: env.get('TELEMETRY_LOG_PATH').asString(),
    csvPath: env.get('CSV_PATH').asString(),
    workerDir: env.get('WORKER_DIR').asString(),
    cacheTtlMs: env.get('CACHE_TTL_MS').asIntPositive(),
  };
}
