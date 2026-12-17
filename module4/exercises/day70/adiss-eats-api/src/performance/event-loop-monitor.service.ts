
import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { monitorEventLoopDelay } from 'node:perf_hooks';

@Injectable()
export class EventLoopMonitorService
  implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(EventLoopMonitorService.name);
  private readonly histogram = monitorEventLoopDelay({
    resolution: 20,
  });

  private timer?: NodeJS.Timeout;

  onModuleInit(): void {
    this.histogram.enable();

    this.timer = setInterval(() => {
      this.logger.log({
        event: 'event_loop_lag',
        meanMs: Number((this.histogram.mean / 1e6).toFixed(2)),
        maxMs: Number((this.histogram.max / 1e6).toFixed(2)),
      });

      this.histogram.reset();
    }, 10_000);

    this.timer.unref();
  }

  onModuleDestroy(): void {
    if (this.timer) {
      clearInterval(this.timer);
    }

    this.histogram.disable();
  }
}
