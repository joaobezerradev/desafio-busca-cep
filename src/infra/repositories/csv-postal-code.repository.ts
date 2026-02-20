import { Worker } from 'worker_threads';
import { join } from 'path';
import {
  IPostalCodeRepository,
  SearchByRadiusParams,
} from '../../domain/ports/postal-code-repository.port';

const CSV_PATH = process.env.CSV_PATH ?? join(process.cwd(), 'data', 'postal-codes.csv');
const WORKER_DIR = process.env.WORKER_DIR ?? join(__dirname, '..', 'worker');

export class CsvPostalCodeRepository implements IPostalCodeRepository {
  async findWithinRadius(params: SearchByRadiusParams): Promise<string[]> {
    return new Promise((resolve, reject) => {
      const workerPath = join(WORKER_DIR, 'search-by-radius.worker.js');
      const worker = new Worker(workerPath, {
        workerData: {
          csvPath: CSV_PATH,
          originPostalCode: params.originPostalCode,
          radiusKm: params.radiusKm,
        },
      });

      worker.on('message', (msg: { error?: string; postalCodes: string[] }) => {
        if (msg.error && msg.error === 'ORIGIN_NOT_FOUND') {
          reject(new Error('ORIGIN_NOT_FOUND'));
          return;
        }
        resolve(msg.postalCodes || []);
      });

      worker.on('error', reject);
      worker.on('exit', (code) => {
        if (code !== 0) reject(new Error(`Worker exited with code ${code}`));
      });
    });
  }

  async exists(postalCode: string): Promise<boolean> {
    const coords = await this.getCoordinates(postalCode);
    return coords !== null;
  }

  async getCoordinates(postalCode: string): Promise<{ lat: number; lon: number } | null> {
    return new Promise((resolve, reject) => {
      const workerPath = join(WORKER_DIR, 'get-coordinates.worker.js');
      const worker = new Worker(workerPath, {
        workerData: { csvPath: CSV_PATH, postalCode },
      });

      worker.on('message', (msg: { error?: string; lat?: number; lon?: number }) => {
        if (msg.error) {
          resolve(null);
          return;
        }
        if (typeof msg.lat === 'number' && typeof msg.lon === 'number') {
          resolve({ lat: msg.lat, lon: msg.lon });
        } else {
          resolve(null);
        }
      });

      worker.on('error', () => resolve(null));
      worker.on('exit', (code) => {
        if (code !== 0) resolve(null);
      });
    });
  }
}
