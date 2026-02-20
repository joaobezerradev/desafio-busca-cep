import { Inject } from '@nestjs/common';
import { ICacheManager } from '../domain/cache';
import {
  IPostalCodeRepository,
  PostalCodeRepository,
} from '../domain/repositories';
import type { AppConfig } from '../infra/config';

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
    @Inject('APP_CONFIG') private readonly config: AppConfig,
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
    await this.cache.set({ key, value: list, ttlMs: this.config.cacheTtlMs });
    return list;
  }
}
