import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { appendFile, mkdirSync } from 'fs';
import { join, dirname } from 'path';

@Injectable()
export class TelemetryInterceptor implements NestInterceptor {
  private readonly logPath = join(process.cwd(), 'logs', 'telemetry.log');

  constructor() {
    mkdirSync(dirname(this.logPath), { recursive: true });
  }

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const startTime = Date.now();
    const startCpu = process.cpuUsage();
    const req = context.switchToHttp().getRequest();

    return next.handle().pipe(
      tap({
        next: () => this.writeLog(req, startTime, startCpu, null),
        error: (err) => this.writeLog(req, startTime, startCpu, err),
      }),
    );
  }

  private writeLog(
    req: any,
    startTime: number,
    startCpu: NodeJS.CpuUsage,
    error: Error | null,
  ) {
    const durationMs = Date.now() - startTime;
    const cpuDiff = process.cpuUsage(startCpu);
    const mem = process.memoryUsage();

    const entry = {
      timestamp: new Date().toISOString(),
      method: req.method,
      url: req.url,
      query: req.query,
      durationMs,
      memory: {
        heapUsedMB: (mem.heapUsed / 1024 / 1024).toFixed(2),
        heapTotalMB: (mem.heapTotal / 1024 / 1024).toFixed(2),
        rssMB: (mem.rss / 1024 / 1024).toFixed(2),
      },
      cpu: {
        userMs: (cpuDiff.user / 1000).toFixed(2),
        systemMs: (cpuDiff.system / 1000).toFixed(2),
      },
      error: error ? error.message : null,
    };

    appendFile(this.logPath, JSON.stringify(entry) + '\n', (err) => {
      if (err) console.error('Failed to write telemetry:', err.message);
    });
  }
}
