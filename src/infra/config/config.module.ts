import { Global, Module } from '@nestjs/common';
import { configProviders, TOKENS } from '../ioc';
@Global()
@Module({
    providers: [...configProviders],
    exports: [TOKENS.AppConfig],
})
export class ConfigModule { }
