import {
  Controller,
  Get,
  Query,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { SearchByRadiusUseCase } from '../../application/search-by-radius.use-case';

@Controller('postal-codes')
export class PostalCodeController {
  constructor(private readonly searchByRadiusUseCase: SearchByRadiusUseCase) {}

  @Get('search-by-radius')
  async searchByRadius(
    @Query('cep') cep: string,
    @Query('raioKm') raioKm: string,
  ) {
    if (cep === undefined || cep === null || String(cep).trim() === '') {
      throw new BadRequestException({ code: 'INVALID_POSTAL_CODE', message: 'cep is required' });
    }

    const radiusNum = parseFloat(String(raioKm));
    if (Number.isNaN(radiusNum) || radiusNum <= 0 || !Number.isFinite(radiusNum)) {
      throw new BadRequestException({ code: 'INVALID_RADIUS', message: 'raioKm must be a positive number' });
    }

    try {
      const list = await this.searchByRadiusUseCase.execute(String(cep).trim(), radiusNum);
      return { postalCodes: list };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'UNKNOWN';
      if (msg === 'INVALID_POSTAL_CODE') {
        throw new BadRequestException({ code: 'INVALID_POSTAL_CODE', message: 'Invalid postal code format' });
      }
      if (msg === 'INVALID_RADIUS') {
        throw new BadRequestException({ code: 'INVALID_RADIUS', message: 'Invalid radius' });
      }
      if (msg === 'ORIGIN_NOT_FOUND') {
        throw new NotFoundException({ code: 'ORIGIN_NOT_FOUND', message: 'Origin postal code not found in database' });
      }
      throw err;
    }
  }
}
