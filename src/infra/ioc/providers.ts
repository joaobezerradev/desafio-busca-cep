import { Provider } from '@nestjs/common';
import { APP_INTERCEPTOR, APP_FILTER } from '@nestjs/core';
import { TOKENS } from './tokens';
import { getEnvConfig, AppConfig } from '../config';
import { InMemoryCacheManager } from '../cache';
import { CsvPostalCodeRepository } from '../repositories';
import { SearchByRadiusUseCase } from '../../application';
import { TelemetryInterceptor } from '../telemetry';
import { DomainExceptionFilter } from '../../presentation/filters';
import { ICacheManager } from '../../domain/cache';
import { IPostalCodeRepository } from '../../domain/repositories';

export const configProviders: Provider[] = [
    {
        provide: TOKENS.AppConfig,
        useFactory: () => getEnvConfig(),
    },
];

export const infraProviders: Provider[] = [
    {
        provide: TOKENS.CacheManager,
        useFactory: () => new InMemoryCacheManager(),
    },
    {
        provide: TOKENS.PostalCodeRepository,
        useFactory: (config: AppConfig) => new CsvPostalCodeRepository(config),
        inject: [TOKENS.AppConfig],
    },
];

export const applicationProviders: Provider[] = [
    {
        provide: SearchByRadiusUseCase,
        useFactory: (
            repository: IPostalCodeRepository,
            cache: ICacheManager,
            config: AppConfig,
        ) => new SearchByRadiusUseCase(repository, cache, config),
        inject: [TOKENS.PostalCodeRepository, TOKENS.CacheManager, TOKENS.AppConfig],
    },
];

export const globalProviders: Provider[] = [
    {
        provide: APP_INTERCEPTOR,
        useFactory: (config: AppConfig) => new TelemetryInterceptor(config),
        inject: [TOKENS.AppConfig],
    },
    {
        provide: APP_FILTER,
        useClass: DomainExceptionFilter,
    },
];
