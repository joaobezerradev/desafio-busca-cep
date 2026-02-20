import { Worker } from 'worker_threads';
import { join } from 'path';
import {
    IPostalCodeRepository,
    PostalCodeRepository,
} from '../../domain/repositories';
import { OriginNotFoundError } from '../../domain/errors';
import type { AppConfig } from '../config';
export class CsvPostalCodeRepository implements IPostalCodeRepository {
    constructor(private readonly config: AppConfig) { }
    async findWithinRadius(
        params: PostalCodeRepository.SearchByRadiusParams,
    ): Promise<string[]> {
        return new Promise((resolve, reject) => {
            const workerPath = join(process.cwd(), 'dist', 'infra', 'worker', 'search-by-radius.worker.js');
            const worker = new Worker(workerPath, {
                workerData: {
                    csvPath: this.config.csvPath,
                    originPostalCode: params.originPostalCode,
                    radiusKm: params.radiusKm,
                },
            });
            worker.on('message', (msg: { error?: string; postalCodes: string[] }) => {
                if (msg.error && msg.error === 'ORIGIN_NOT_FOUND') {
                    reject(new OriginNotFoundError());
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
            const workerPath = join(process.cwd(), 'dist', 'infra', 'worker', 'get-coordinates.worker.js');
            const worker = new Worker(workerPath, {
                workerData: { csvPath: this.config.csvPath, postalCode: params.postalCode },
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
