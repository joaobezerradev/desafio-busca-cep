import { Module } from '@nestjs/common';
import { ConfigModule } from './infra/config';
import { globalProviders } from './infra/ioc';
import { PageModule, PostalCodeModule } from './presentation';

@Module({
    imports: [ConfigModule, PostalCodeModule, PageModule],
    providers: [...globalProviders],
})
export class AppModule { }
