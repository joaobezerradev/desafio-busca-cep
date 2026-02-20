import { ICacheManager } from '../domain/cache';
import {
    InvalidPostalCodeError,
    InvalidRadiusError,
} from '../domain/errors';
import {
    IPostalCodeRepository,
    PostalCodeRepository,
} from '../domain/repositories';
import { normalizePostalCode } from '../domain/utils';
import type { AppConfig } from '../infra/config';
export class SearchByRadiusUseCase {
    constructor(
        private readonly repository: IPostalCodeRepository,
        private readonly cache: ICacheManager,
        private readonly config: AppConfig,
    ) { }
    async execute(params: PostalCodeRepository.SearchByRadiusParams): Promise<string[]> {
        const normalized = normalizePostalCode(params.originPostalCode);
        if (!normalized) {
            throw new InvalidPostalCodeError();
        }
        if (
            typeof params.radiusKm !== 'number' ||
            params.radiusKm <= 0 ||
            !Number.isFinite(params.radiusKm)
        ) {
            throw new InvalidRadiusError();
        }
        const key = this.cacheKey(normalized, params.radiusKm);
        const cached = await this.cache.get<string[]>(key);
        if (cached !== null) return cached;
        const list = await this.repository.findWithinRadius({
            originPostalCode: normalized,
            radiusKm: params.radiusKm,
        });
        await this.cache.set({ key, value: list, ttlMs: this.config.cacheTtlMs });
        return list;
    }

    private cacheKey(originPostalCode: string, radiusKm: number): string {
        return `search:${originPostalCode}:${radiusKm}`;
    }
}
