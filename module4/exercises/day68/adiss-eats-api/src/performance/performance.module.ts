
import { Module } from '@nestjs/common';
import { PerformanceController } from './performance.controller';
import { EventLoopMonitorService } from './event-loop-monitor.service';

@Module({
  controllers: [PerformanceController],
  providers: [EventLoopMonitorService],
})
export class PerformanceModule {}
