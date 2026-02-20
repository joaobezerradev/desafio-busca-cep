const path = require('path');
process.env.CSV_PATH = path.join(process.cwd(), 'data', 'postal-codes.csv');
process.env.WORKER_DIR = path.join(process.cwd(), 'dist', 'infra', 'worker');
