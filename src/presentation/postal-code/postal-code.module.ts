import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { SearchByRadiusUseCase } from '../../application';
import { CsvPostalCodeRepository } from '../../infra/repositories';
import { TelemetryInterceptor } from '../../infra/telemetry';
import { PostalCodeController } from './postal-code.controller';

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
