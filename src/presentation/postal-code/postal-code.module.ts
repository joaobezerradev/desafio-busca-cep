import { Module } from '@nestjs/common';
import { PostalCodeController } from './postal-code.controller';
import { SearchByRadiusUseCase } from '../../application/search-by-radius.use-case';
import { CsvPostalCodeRepository } from '../../infra/repositories/csv-postal-code.repository';
import { TelemetryInterceptor } from '../../infra/telemetry/telemetry.interceptor';
import { APP_INTERCEPTOR } from '@nestjs/core';

@Module({
  controllers: [PostalCodeController],
  providers: [
    {
      provide: 'IPostalCodeRepository',
      useClass: CsvPostalCodeRepository,
    },
    SearchByRadiusUseCase,
    {
      provide: APP_INTERCEPTOR,
      useClass: TelemetryInterceptor,
    },
  ],
})
export class PostalCodeModule {}
