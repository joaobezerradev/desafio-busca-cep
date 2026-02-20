import { Module } from '@nestjs/common';
import { PostalCodeModule } from './presentation/postal-code/postal-code.module';
import { PageModule } from './presentation/page/page.module';

@Module({
  imports: [PostalCodeModule, PageModule],
})
export class AppModule {}
