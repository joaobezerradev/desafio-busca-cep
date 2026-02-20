import {
    Injectable,
    NestInterceptor,
    ExecutionContext,
    CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { appendFile } from 'fs/promises';
import type { AppConfig } from '../config';

@Injectable()
export class TelemetryInterceptor implements NestInterceptor {
    constructor(private readonly config: AppConfig) { }
    private get logPath(): string {
        return this.config.telemetryLogPath;
    }
    intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
        const start = Date.now();
        const startCpu = process.cpuUsage();
        const startMem = process.memoryUsage();
        return next.handle().pipe(
            tap({
                next: () => this.writeLog(context, start, startCpu, startMem, null),
                error: () => this.writeLog(context, start, startCpu, startMem, 'error'),
            }),
        );
    }
    private writeLog(
        context: ExecutionContext,
        startTime: number,
        startCpu: ReturnType<typeof process.cpuUsage>,
        _startMem: NodeJS.MemoryUsage,
        error: string | null,
    ): void {
        const elapsed = Date.now() - startTime;
        const cpu = process.cpuUsage(startCpu);
        const mem = process.memoryUsage();
        const req = context.switchToHttp().getRequest();
        const res = context.switchToHttp().getResponse();
        const payload = {
            timestamp: new Date().toISOString(),
            method: req?.method,
            url: req?.url,
            statusCode: res?.statusCode,
            executionTimeMs: elapsed,
            memory: {
                heapUsedMb: Math.round((mem.heapUsed / 1024 / 1024) * 100) / 100,
                rssMb: Math.round((mem.rss / 1024 / 1024) * 100) / 100,
            },
            cpu: {
                userUs: cpu.user,
                systemUs: cpu.system,
            },
            ...(error && { error }),
        };
        const line = JSON.stringify(payload) + '\n';
        appendFile(this.logPath, line).catch(() => { });
    }
}
