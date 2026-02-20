import { parentPort, workerData } from 'worker_threads';
import { readFileSync } from 'fs';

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

const CEP_HEADERS = ['cep', 'postalcode', 'postal_code', 'codigo_postal'];
const LAT_HEADERS = ['latitude', 'lat'];
const LON_HEADERS = ['longitude', 'lon', 'lng', 'long'];

function parseCsvValue(val: string): string {
  const t = val.replace(/^\s+|\s+$/g, '');
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
    return t.slice(1, -1).replace(/^\s+|\s+$/g, '');
  }
  return t;
}

function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') {
      inQuotes = !inQuotes;
    } else if (!inQuotes && (c === ',' || c === ';')) {
      out.push(parseCsvValue(cur));
      cur = '';
    } else {
      cur += c;
    }
  }
  out.push(parseCsvValue(cur));
  return out;
}

function findColumnIndex(headers: string[], aliases: string[]): number {
  const h = headers.map((x) => x.replace(/\s/g, '').toLowerCase());
  for (const a of aliases) {
    const i = h.indexOf(a.toLowerCase());
    if (i >= 0) return i;
  }
  return -1;
}

function loadCsvRows(csvPath: string): { rows: Row[]; headerLine: boolean } {
  const content = readFileSync(csvPath, 'utf-8');
  const lines = content.split(/\r?\n/).filter((l) => l.length > 0);
  if (lines.length === 0) return { rows: [], headerLine: false };

  const firstParts = parseCsvLine(lines[0]);
  const cepIdx = findColumnIndex(firstParts, CEP_HEADERS);
  const latIdx = findColumnIndex(firstParts, LAT_HEADERS);
  const lonIdx = findColumnIndex(firstParts, LON_HEADERS);
  const hasHeader = cepIdx >= 0 && latIdx >= 0 && lonIdx >= 0;

  const start = hasHeader ? 1 : 0;
  const rows: Row[] = [];

  for (let i = start; i < lines.length; i++) {
    const parts = parseCsvLine(lines[i]);
    const cep = (hasHeader ? parts[cepIdx] : parts[0])?.replace(/\D/g, '') ?? '';
    const lat = parseFloat((hasHeader ? parts[latIdx] : parts[1]) ?? '');
    const lon = parseFloat((hasHeader ? parts[lonIdx] : parts[2]) ?? '');
    if (cep.length >= 8 && !Number.isNaN(lat) && !Number.isNaN(lon)) {
      rows.push({
        postalCode: cep.length === 8 ? `${cep.slice(0, 5)}-${cep.slice(5)}` : cep,
        lat,
        lon,
      });
    }
  }
  return { rows, headerLine: hasHeader };
}

function run() {
  try {
    const { csvPath, originPostalCode, radiusKm } = workerData as WorkerInput;
    const { rows } = loadCsvRows(csvPath);
    const originNorm = originPostalCode.replace(/\D/g, '');
    const origin = rows.find((r) => r.postalCode.replace(/\D/g, '') === originNorm);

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
