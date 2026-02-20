import { Module } from '@nestjs/common';
import { infraProviders, applicationProviders } from '../../infra/ioc';
import { PostalCodeController } from './postal-code.controller';

@Module({
    controllers: [PostalCodeController],
    providers: [...infraProviders, ...applicationProviders],
})
export class PostalCodeModule { }
