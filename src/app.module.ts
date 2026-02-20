import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { TelemetryInterceptor } from './infra/telemetry';
import { PageModule, PostalCodeModule } from './presentation';

@Module({
  imports: [PostalCodeModule, PageModule],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: TelemetryInterceptor,
    },
  ],
})
export class AppModule {}
