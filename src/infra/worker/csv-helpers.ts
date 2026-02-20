export interface CsvRow {
    postalCode: string;
    latitude: number;
    longitude: number;
}

const CEP_HEADER = 'postalcode';
const LAT_HEADER = 'latitude';
const LON_HEADER = 'longitude';

export function parseCsvValue(val: string): string {
    const t = val.replace(/^\s+|\s+$/g, '');
    if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
        return t.slice(1, -1).replace(/^\s+|\s+$/g, '');
    }
    return t;
}
export function parseCsvLine(line: string): string[] {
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
function findColumnIndex(headers: string[], header: string): number {
    const h = headers.map((x) => x.replace(/\s/g, '').toLowerCase());
    const i = h.indexOf(header.toLowerCase());
    if (i >= 0) return i;
    return -1;
}

export function loadCsvRows(csvContent: string): CsvRow[] {
    const lines = csvContent.split(/\r?\n/).filter((l) => l.length > 0);
    if (lines.length === 0) return [];
    const firstParts = parseCsvLine(lines[0]);
    const cepIdx = findColumnIndex(firstParts, CEP_HEADER);
    const latIdx = findColumnIndex(firstParts, LAT_HEADER);
    const lonIdx = findColumnIndex(firstParts, LON_HEADER);
    const hasHeader = cepIdx >= 0 && latIdx >= 0 && lonIdx >= 0;
    const start = hasHeader ? 1 : 0;
    const rows: CsvRow[] = [];
    for (let i = start; i < lines.length; i++) {
        const parts = parseCsvLine(lines[i]);
        const cep = (hasHeader ? parts[cepIdx] : parts[0])?.replace(/\D/g, '') ?? '';
        const latitude = parseFloat((hasHeader ? parts[latIdx] : parts[1]) ?? '');
        const longitude = parseFloat((hasHeader ? parts[lonIdx] : parts[2]) ?? '');
        if (cep.length >= 8 && !Number.isNaN(latitude) && !Number.isNaN(longitude)) {
            rows.push({
                postalCode: cep.length === 8 ? `${cep.slice(0, 5)}-${cep.slice(5)}` : cep,
                latitude,
                longitude,
            });
        }
    }
    return rows;
}
