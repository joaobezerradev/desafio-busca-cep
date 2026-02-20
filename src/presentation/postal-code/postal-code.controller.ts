import {
  Controller,
  Get,
  Query,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { SearchByRadiusUseCase } from '../../application';
import { SearchByRadiusDto } from './search-by-radius.dto';

@Controller('postal-codes')
export class PostalCodeController {
  constructor(private readonly searchByRadiusUseCase: SearchByRadiusUseCase) {}

  @Get('search-by-radius')
  async searchByRadius(@Query() query: SearchByRadiusDto) {
    try {
      const list = await this.searchByRadiusUseCase.execute({
        originPostalCode: query.cep.trim(),
        radiusKm: query.raioKm,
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
