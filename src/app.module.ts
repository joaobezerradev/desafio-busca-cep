import { Module } from '@nestjs/common';
import { PostalCodeModule } from './presentation/postal-code/postal-code.module';

@Module({
  imports: [PostalCodeModule],
})
export class AppModule {}
