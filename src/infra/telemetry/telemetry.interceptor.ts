import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { appendFile } from 'fs/promises';
import { join } from 'path';

@Injectable()
export class TelemetryInterceptor implements NestInterceptor {
  private logPath = join(process.cwd(), 'logs', 'telemetry.jsonl');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const start = Date.now();
    const startCpu = process.cpuUsage();
    const startMem = process.memoryUsage();

    return next.handle().pipe(
      tap({
        next: () => this.log(context, start, startCpu, startMem, null),
        error: () => this.log(context, start, startCpu, startMem, 'error'),
      }),
    );
  }

  private async log(
    context: ExecutionContext,
    startTime: number,
    startCpu: ReturnType<typeof process.cpuUsage>,
    startMem: NodeJS.MemoryUsage,
    error: string | null,
  ): Promise<void> {
    const elapsed = Date.now() - startTime;
    const cpu = process.cpuUsage(startCpu);
    const mem = process.memoryUsage();
    const req = context.switchToHttp().getRequest();
    const payload = {
      timestamp: new Date().toISOString(),
      method: req?.method,
      url: req?.url,
      executionTimeMs: elapsed,
      memoryHeapUsedMb: Math.round(mem.heapUsed / 1024 / 1024 * 100) / 100,
      memoryRssMb: Math.round(mem.rss / 1024 / 1024 * 100) / 100,
      cpuUserUs: cpu.user,
      cpuSystemUs: cpu.system,
      error: error ?? undefined,
    };
    const line = JSON.stringify(payload) + '\n';
    appendFile(this.logPath, line).catch(() => {});
  }
}
