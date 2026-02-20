const path = require('path');
const cwd = process.cwd();
process.env.PORT = '3000';
process.env.NODE_ENV = 'test';
process.env.LOGS_DIR = path.join(cwd, 'logs');
process.env.TELEMETRY_LOG_PATH = path.join(cwd, 'logs', 'telemetry.jsonl');
process.env.CSV_PATH = path.join(cwd, 'data', 'postal-codes.csv');
process.env.CACHE_TTL_MS = '3600000';
