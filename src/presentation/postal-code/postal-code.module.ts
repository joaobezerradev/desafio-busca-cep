import { Module } from '@nestjs/common';
import { SearchByRadiusUseCase } from '../../application';
import { InMemoryCacheManager } from '../../infra/cache';
import { CsvPostalCodeRepository } from '../../infra/repositories';
import { PostalCodeController } from './postal-code.controller';

@Module({
  controllers: [PostalCodeController],
  providers: [
    {
      provide: 'IPostalCodeRepository',
      useClass: CsvPostalCodeRepository,
    },
    {
      provide: 'ICacheManager',
      useClass: InMemoryCacheManager,
    },
    SearchByRadiusUseCase,
  ],
})
export class PostalCodeModule {}
