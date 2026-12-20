
import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Cron } from '@nestjs/schedule';
import { Queue } from 'bullmq';

@Injectable()
export class OrphanSweepScheduler {
  private readonly logger = new Logger(OrphanSweepScheduler.name);

  constructor(
    @InjectQueue('notifications')
    private readonly queue: Queue,
  ) {}

  @Cron('0 0 * * 0', {
    timeZone: 'Africa/Addis_Ababa',
  })
  async enqueueWeeklySweep(): Promise<void> {
    const date = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Africa/Addis_Ababa',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());

    const jobId = `sweep-orphans-${date}`;

    await this.queue.add(
      'sweep-orphans',
      {
        kind: 'sweep-orphans',
        date,
        idempotencyKey: jobId,
      },
      {
        jobId,
        attempts: 5,
        backoff: {
          type: 'exponential',
          delay: 1000,
        },
        removeOnComplete: false,
        removeOnFail: false,
      },
    );

    this.logger.log(`Weekly orphan sweep queued: ${jobId}`);
  }
}
