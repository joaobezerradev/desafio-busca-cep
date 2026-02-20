import { parentPort, workerData } from 'worker_threads';
import { readFileSync } from 'fs';
import { loadCsvRows } from './csv-helpers';
function run() {
  try {
    const { csvPath, postalCode } = workerData as { csvPath: string; postalCode: string };
    const content = readFileSync(csvPath, 'utf-8');
    const rows = loadCsvRows(content);
    const target = postalCode.replace(/\D/g, '');
    const found = rows.find((r) => r.postalCode.replace(/\D/g, '') === target);
    if (found) {
      parentPort!.postMessage({ latitude: found.latitude, longitude: found.longitude });
    } else {
      parentPort!.postMessage({ error: 'NOT_FOUND' });
    }
  } catch (e) {
    parentPort!.postMessage({ error: e instanceof Error ? e.message : 'ERROR' });
  }
}
run();
