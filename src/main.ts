import { NestFactory } from '@nestjs/core';
import { Logger, ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'node:path';
import { mkdirSync } from 'node:fs';
import { AppModule } from './app.module';
import { getEnvConfig } from './infra/config';
async function bootstrap() {
    const config = getEnvConfig();
    mkdirSync(config.logsDir, { recursive: true });
    const app = await NestFactory.create<NestExpressApplication>(AppModule);
    app.enableCors();
    app.useGlobalPipes(
        new ValidationPipe({
            transform: true,
            whitelist: true,
        }),
    );
    app.setBaseViewsDir(join(__dirname, '..', 'views'));
    app.setViewEngine('ejs');
    await app.listen(config.port);
    Logger.log(`API running on http://localhost:${config.port}`, 'NestApplication');
}
bootstrap();
