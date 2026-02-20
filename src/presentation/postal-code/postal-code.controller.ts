import {
  Controller,
  Get,
  Query,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { SearchByRadiusUseCase } from '../../application';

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
      const list = await this.searchByRadiusUseCase.execute({
      originPostalCode: String(cep).trim(),
      radiusKm: radiusNum,
    });
      return { ceps: list };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'UNKNOWN';
      if (msg === 'INVALID_POSTAL_CODE') {
        throw new BadRequestException({ code: 'INVALID_POSTAL_CODE', message: 'CEP inválido' });
      }
      if (msg === 'INVALID_RADIUS') {
        throw new BadRequestException({ code: 'INVALID_RADIUS', message: 'raioKm inválido' });
      }
      if (msg === 'ORIGIN_NOT_FOUND') {
        throw new NotFoundException({ code: 'ORIGIN_NOT_FOUND', message: 'CEP inexistente na base' });
      }
      throw err;
    }
  }
}
