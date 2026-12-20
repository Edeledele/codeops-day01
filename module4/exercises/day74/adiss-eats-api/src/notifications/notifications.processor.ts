import { config } from '../config/configuration';

import {
    Inject,
    Injectable,
    Logger,
    OnModuleDestroy,
} from '@nestjs/common';
import {
    OnWorkerEvent,
    Processor,
    WorkerHost,
} from '@nestjs/bullmq';
import type { Job } from 'bullmq';
import Redis from 'ioredis';

import {
    MAILER_SERVICE,
    type MailerService,
    type MailMessage,
} from '../mailer/mailer.service';
import { TriageService } from '../triage/triage.service';

type NotificationJob =
    | {
        kind: 'email';
        message: MailMessage;
        idempotencyKey: string;
        requestId?: string;
    }
    | {
        kind: 'triage';
        id: string;
        message: string;
        requestId: string;
        idempotencyKey: string;
    }
    | {
        kind: 'sweep-orphans';
        date: string;
        idempotencyKey: string;
    };

@Processor('notifications')
@Injectable()
export class NotificationsProcessor
    extends WorkerHost
    implements OnModuleDestroy {
    private readonly logger = new Logger(NotificationsProcessor.name);

    private readonly redis = new Redis({
        host: config.redisHost,
        port: config.redisPort,
        maxRetriesPerRequest: null,
    });

    constructor(
        @Inject(MAILER_SERVICE)
        private readonly mailer: MailerService,

        private readonly triage: TriageService,
    ) {
        super();
    }

    async process(job: Job<NotificationJob>): Promise<void> {
        const data = job.data;

        if (data.kind === 'sweep-orphans') {
            this.logger.log(`Orphan sweep job enqueued for ${data.date}`);
            return;
        }

        const key = data.idempotencyKey;
        const doneKey = `idempotency:done:${key}`;
        const processingKey = `idempotency:processing:${key}`;

        const alreadyDone = await this.redis.exists(doneKey);

        if (alreadyDone) {
            this.logger.warn(`Duplicate job skipped: ${key}`);
            return;
        }

        const lock = await this.redis.set(
            processingKey,
            '1',
            'EX',
            300,
            'NX',
        );

        if (!lock) {
            throw new Error(`Job is already being processed: ${key}`);
        }

        try {
            if (data.kind === 'email') {
                await this.mailer.send(data.message);
                this.logger.log(`Email sent: ${key}`);
            } else if (data.kind === 'triage') {
                await this.triage.processQueued(data.id, data.message, data.requestId);
                this.logger.log(`Triage completed: ${key} requestId=${data.requestId}`);
            }

            await this.redis.set(doneKey, '1', 'EX', 604800);
        } catch (error) {
            this.logger.error(
                `Job failed: ${key}`,
                error instanceof Error ? error.stack : String(error),
            );
            throw error;
        } finally {
            await this.redis.del(processingKey);
        }
    }

    @OnWorkerEvent('completed')
    onCompleted(job: Job): void {
        const requestId = (job.data as { requestId?: string })?.requestId ?? '-';
        this.logger.log(`Completed job ${job.id} (${job.name}) requestId=${requestId}`);
    }

    @OnWorkerEvent('failed')
    onFailed(job: Job | undefined, error: Error): void {
        this.logger.error(
            `Failed job ${job?.id ?? 'unknown'}: ${error.message}`,
        );
    }

    async onModuleDestroy(): Promise<void> {
        await this.redis.quit();
    }
}
