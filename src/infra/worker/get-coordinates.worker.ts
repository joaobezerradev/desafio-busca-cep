import { parentPort, workerData } from 'worker_threads';
import { readFileSync } from 'fs';

interface CsvRow {
  postalCode: string;
  latitude: number;
  longitude: number;
}

function parseCsvLine(line: string): CsvRow | null {
  const normalized = line.replace(/^\s+|\s+$/g, '');
  if (!normalized || normalized.startsWith('postalCode')) return null;
  const parts = normalized.split(',').map((p) => p.replace(/^\s+|\s+$/g, ''));
  if (parts.length < 3) return null;
  const latitude = parseFloat(parts[1]);
  const longitude = parseFloat(parts[2]);
  if (Number.isNaN(latitude) || Number.isNaN(longitude)) return null;
  return { postalCode: parts[0], latitude, longitude };
}

function run() {
  try {
    const { csvPath, postalCode } = workerData as { csvPath: string; postalCode: string };
    const content = readFileSync(csvPath, 'utf-8');
    const target = postalCode.replace(/\D/g, '');

    for (const line of content.split(/\r?\n/)) {
      const row = parseCsvLine(line);
      if (!row) continue;
      if (row.postalCode.replace(/\D/g, '') === target) {
        parentPort!.postMessage({
          latitude: row.latitude,
          longitude: row.longitude,
        });
        return;
      }
    }
    parentPort!.postMessage({ error: 'NOT_FOUND' });
  } catch (e) {
    parentPort!.postMessage({ error: e instanceof Error ? e.message : 'ERROR' });
  }
}

run();
