import { parentPort, workerData } from 'worker_threads';
import { readFileSync } from 'fs';
import { loadCsvRows } from './csv-helpers';
const RADIUS_EARTH_KM = 6371;
function haversineKm(
  lat1: number, lon1: number,
  lat2: number, lon2: number,
): number {
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) ** 2;
  return RADIUS_EARTH_KM * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
interface WorkerInput {
  csvPath: string;
  originPostalCode: string;
  radiusKm: number;
}
function run() {
  try {
    const { csvPath, originPostalCode, radiusKm } = workerData as WorkerInput;
    const content = readFileSync(csvPath, 'utf-8');
    const rows = loadCsvRows(content);
    const originNorm = originPostalCode.replace(/\D/g, '');
    const origin = rows.find((r) => r.postalCode.replace(/\D/g, '') === originNorm);
    if (!origin) {
      parentPort!.postMessage({ error: 'ORIGIN_NOT_FOUND', postalCodes: [] });
      return;
    }
    const within: string[] = [];
    for (const row of rows) {
      const dist = haversineKm(origin.latitude, origin.longitude, row.latitude, row.longitude);
      if (dist <= radiusKm) within.push(row.postalCode);
    }
    parentPort!.postMessage({ postalCodes: within });
  } catch (e) {
    parentPort!.postMessage({
      error: e instanceof Error ? e.message : 'WORKER_ERROR',
      postalCodes: [],
    });
  }
}
run();
