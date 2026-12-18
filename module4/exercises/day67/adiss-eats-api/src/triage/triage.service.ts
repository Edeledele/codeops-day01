import { Inject, Injectable, Logger } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { randomUUID } from 'node:crypto';
import { AI_SERVICE } from './ai/ai-provider.token';
import type { AiService } from './ai/ai-service.interface';import { TriageResultDto } from './dto/triage-result.dto';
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
    @Inject(AI_SERVICE) private readonly ai: AiService,
    private readonly promptService: TriagePromptService,
  ) {}

  accept(message: string) {
    const id = randomUUID();

    this.messages.set(id, { message, status: 'RECEIVED' });

    setImmediate(() => {
      void this.classifyInBackground(id, message);
    });

    return {
      id,
      status: 'RECEIVED',
      message: 'Support message received',
    };
  }

  private async classifyInBackground(id: string, message: string): Promise<void> {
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
      latencyMs: Date.now() - started,
      promptTokens,
      completionTokens,
    }));
  }
}
