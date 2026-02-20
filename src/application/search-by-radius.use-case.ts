import { Inject } from '@nestjs/common';
import {
  IPostalCodeRepository,
  PostalCodeRepository,
} from '../domain/repositories';

function normalizePostalCode(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length !== 8) return '';
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

export class SearchByRadiusUseCase {
  constructor(
    @Inject('IPostalCodeRepository') private readonly repository: IPostalCodeRepository,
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

    return this.repository.findWithinRadius({
      originPostalCode: normalized,
      radiusKm: params.radiusKm,
    });
  }
}
