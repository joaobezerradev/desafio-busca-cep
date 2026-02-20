import { parentPort, workerData } from 'worker_threads';
import { readFileSync } from 'fs';
import { join } from 'path';

const RADIUS_EARTH_KM = 6371;

function haversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return RADIUS_EARTH_KM * c;
}

interface WorkerInput {
  csvPath: string;
  originPostalCode: string;
  radiusKm: number;
}

interface Row {
  postalCode: string;
  lat: number;
  lon: number;
}

function parseCsvLine(line: string): Row | null {
  const normalized = line.replace(/^\s+|\s+$/g, '');
  if (!normalized || normalized.startsWith('postalCode')) return null;
  const parts = normalized.split(',').map((p) => p.replace(/^\s+|\s+$/g, ''));
  if (parts.length < 3) return null;
  const lat = parseFloat(parts[1]);
  const lon = parseFloat(parts[2]);
  if (Number.isNaN(lat) || Number.isNaN(lon)) return null;
  return { postalCode: parts[0], lat, lon };
}

function run() {
  try {
    const { csvPath, originPostalCode, radiusKm } = workerData as WorkerInput;
    const content = readFileSync(csvPath, 'utf-8');
    const lines = content.split(/\r?\n/);
    const rows: Row[] = [];
    let origin: Row | null = null;

    for (const line of lines) {
      const row = parseCsvLine(line);
      if (!row) continue;
      rows.push(row);
      if (row.postalCode.replace(/\D/g, '') === originPostalCode.replace(/\D/g, '')) {
        origin = row;
      }
    }

    if (!origin) {
      parentPort!.postMessage({ error: 'ORIGIN_NOT_FOUND', postalCodes: [] });
      return;
    }

    const within: string[] = [];
    for (const row of rows) {
      const dist = haversineKm(origin.lat, origin.lon, row.lat, row.lon);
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
