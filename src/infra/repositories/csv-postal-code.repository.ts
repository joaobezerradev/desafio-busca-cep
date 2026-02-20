import { Worker } from 'worker_threads';
import { join } from 'path';
import {
  IPostalCodeRepository,
  PostalCodeRepository,
} from '../../domain/repositories';

const CSV_PATH = process.env.CSV_PATH ?? join(process.cwd(), 'data', 'postal-codes.csv');
const WORKER_DIR = process.env.WORKER_DIR ?? join(__dirname, '..', 'worker');

export class CsvPostalCodeRepository implements IPostalCodeRepository {
  async findWithinRadius(
    params: PostalCodeRepository.SearchByRadiusParams,
  ): Promise<string[]> {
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

  async exists(
    params: PostalCodeRepository.GetByPostalCodeParams,
  ): Promise<boolean> {
    const coords = await this.getCoordinates(params);
    return coords !== null;
  }

  async getCoordinates(
    params: PostalCodeRepository.GetByPostalCodeParams,
  ): Promise<PostalCodeRepository.Coordinates | null> {
    return new Promise((resolve, reject) => {
      const workerPath = join(WORKER_DIR, 'get-coordinates.worker.js');
      const worker = new Worker(workerPath, {
        workerData: { csvPath: CSV_PATH, postalCode: params.postalCode },
      });

      worker.on(
        'message',
        (msg: { error?: string; latitude?: number; longitude?: number }) => {
          if (msg.error) {
            resolve(null);
            return;
          }
          if (
            typeof msg.latitude === 'number' &&
            typeof msg.longitude === 'number'
          ) {
            resolve({
              latitude: msg.latitude,
              longitude: msg.longitude,
            });
          } else {
            resolve(null);
          }
        },
      );

      worker.on('error', () => resolve(null));
      worker.on('exit', (code) => {
        if (code !== 0) resolve(null);
      });
    });
  }
}
