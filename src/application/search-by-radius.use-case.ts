import { Inject } from '@nestjs/common';
import { IPostalCodeRepository } from '../domain/ports/postal-code-repository.port';

function normalizePostalCode(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length !== 8) return '';
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

export class SearchByRadiusUseCase {
  constructor(
    @Inject('IPostalCodeRepository') private readonly repository: IPostalCodeRepository,
  ) {}

  async execute(originPostalCode: string, radiusKm: number): Promise<string[]> {
    const normalized = normalizePostalCode(originPostalCode);
    if (!normalized || originPostalCode.replace(/\D/g, '').length !== 8) {
      throw new Error('INVALID_POSTAL_CODE');
    }

    if (typeof radiusKm !== 'number' || radiusKm <= 0 || !Number.isFinite(radiusKm)) {
      throw new Error('INVALID_RADIUS');
    }

    const found = await this.repository.findWithinRadius({
      originPostalCode: normalized,
      radiusKm,
    });

    return found;
  }
}
