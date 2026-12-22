
import { Inject, Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { randomUUID } from 'node:crypto';
import { getRequestId } from '../common/context/request-context';

import { AI_SERVICE } from './ai/ai-provider.token';
import type { AiService } from './ai/ai-service.interface';
import { TriageResultDto } from './dto/triage-result.dto';
import { TriagePromptService } from './triage-prompt.service';

@Injectable()
export class TriageService {
  private readonly logger = new Logger(TriageService.name);

  private readonly messages = new Map<string, {
    message: string;
    status: string;
    result?: TriageResultDto;
  }>();

  constructor(
    @Inject(AI_SERVICE)
    private readonly ai: AiService,

    private readonly promptService: TriagePromptService,

    @InjectQueue('notifications')
    private readonly queue: Queue,
  ) { }

  async accept(message: string) {
    const id = randomUUID();
    const requestId = getRequestId() ?? randomUUID();

    this.messages.set(id, {
      message,
      status: 'RECEIVED',
    });

    await this.queue.add(
      'triage',
      {
        kind: 'triage',
        id,
        message,
        requestId,
        idempotencyKey: `triage-${id}`,
      },
      {
        jobId: `triage-${id}`,
        attempts: 5,
        backoff: {
          type: 'exponential',
          delay: 1000,
        },
        removeOnComplete: false,
        removeOnFail: false,
      },
    );

    return {
      id,
      status: 'RECEIVED',
      requestId,
      message: 'Support message queued for processing',
    };
  }

  async processQueued(id: string, message: string, requestId: string): Promise<void> {
    const started = Date.now();
    let promptTokens = 0;
    let completionTokens = 0;
    let result: TriageResultDto;

    try {
      const response = await this.ai.classify(
        this.promptService.getPrompt(),
        message,
      );

      promptTokens = response.promptTokens;
      completionTokens = response.completionTokens;

      const candidate = plainToInstance(TriageResultDto, {
        category: response.category,
        priority: response.priority,
        confidence: response.confidence,
        reason: response.reason,
      });

      const errors = await validate(candidate);

      if (errors.length > 0) {
        throw new Error('AI response failed DTO validation');
      }

      result = candidate;
    } catch (error) {
      this.logger.warn(`Triage fallback for ${id}: ${String(error)}`);

      result = {
        category: 'GENERAL',
        priority: 'NORMAL',
        confidence: 0,
        reason: 'Automated triage unavailable or invalid; manual review required.',
      };
    }

    const record = this.messages.get(id);

    if (record) {
      record.status = 'CLASSIFIED';
      record.result = result;
    }

    this.logger.log(JSON.stringify({
      event: 'ai_triage',
      messageId: id,
      requestId,
      latencyMs: Date.now() - started,
      promptTokens,
      completionTokens,
    }));
  }

  findOne(id: string) {
    return this.messages.get(id);
  }
}
