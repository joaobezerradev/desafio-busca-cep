import { Global, Module } from '@nestjs/common';
import { getEnvConfig } from './env';

@Global()
@Module({
  providers: [{ provide: 'APP_CONFIG', useFactory: getEnvConfig }],
  exports: ['APP_CONFIG'],
})
export class ConfigModule {}
