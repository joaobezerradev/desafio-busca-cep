import { Module } from '@nestjs/common';
import { PageModule, PostalCodeModule } from './presentation';

@Module({
  imports: [PostalCodeModule, PageModule],
})
export class AppModule {}
