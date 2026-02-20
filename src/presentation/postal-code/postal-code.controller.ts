import { Controller, Get, Query } from '@nestjs/common';
import { SearchByRadiusUseCase } from '../../application';
import { SearchByRadiusDto } from './search-by-radius.dto';
@Controller('postal-codes')
export class PostalCodeController {
    constructor(private readonly searchByRadiusUseCase: SearchByRadiusUseCase) { }
    @Get('search-by-radius')
    async searchByRadius(@Query() query: SearchByRadiusDto) {
        const list = await this.searchByRadiusUseCase.execute({
            originPostalCode: query.cep.trim(),
            radiusKm: query.raioKm,
        });
        return { ceps: list };
    }
}
