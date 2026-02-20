import { Inject } from '@nestjs/common';
import { ICacheManager } from '../domain/cache';
import {
  IPostalCodeRepository,
  PostalCodeRepository,
} from '../domain/repositories';

const DEFAULT_CACHE_TTL_MS = 60 * 60 * 1000;
const CACHE_TTL_MS = (() => {
  const v = process.env.CACHE_TTL_MS;
  if (v === undefined || v === '') return DEFAULT_CACHE_TTL_MS;
  const n = parseInt(v, 10);
  return Number.isFinite(n) && n > 0 ? n : DEFAULT_CACHE_TTL_MS;
})();

function normalizePostalCode(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length !== 8) return '';
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

function cacheKey(originPostalCode: string, radiusKm: number): string {
  return `search:${originPostalCode}:${radiusKm}`;
}

export class SearchByRadiusUseCase {
  constructor(
    @Inject('IPostalCodeRepository') private readonly repository: IPostalCodeRepository,
    @Inject('ICacheManager') private readonly cache: ICacheManager,
  ) {}

  async execute(params: PostalCodeRepository.SearchByRadiusParams): Promise<string[]> {
    const normalized = normalizePostalCode(params.originPostalCode);
    if (!normalized || params.originPostalCode.replace(/\D/g, '').length !== 8) {
      throw new Error('INVALID_POSTAL_CODE');
    }

    if (
      typeof params.radiusKm !== 'number' ||
      params.radiusKm <= 0 ||
      !Number.isFinite(params.radiusKm)
    ) {
      throw new Error('INVALID_RADIUS');
    }

    const key = cacheKey(normalized, params.radiusKm);
    const cached = await this.cache.get<string[]>(key);
    if (cached !== null) return cached;

    const list = await this.repository.findWithinRadius({
      originPostalCode: normalized,
      radiusKm: params.radiusKm,
    });
    await this.cache.set({ key, value: list, ttlMs: CACHE_TTL_MS });
    return list;
  }
}
