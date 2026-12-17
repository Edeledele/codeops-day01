import { config } from '../config/configuration';

import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';

import { AI_SERVICE } from './ai/ai-provider.token';
import { FakeAiService } from './ai/fake-ai.service';
import { RealAiService } from './ai/real-ai.service';
import { TriageController } from './triage.controller';
import { TriagePromptService } from './triage-prompt.service';
import { TriageService } from './triage.service';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'notifications',
    }),
  ],
  controllers: [TriageController],
  providers: [
    TriagePromptService,
    TriageService,
    {
      provide: AI_SERVICE,
      useClass:
        config.aiProvider === 'real'
          ? RealAiService
          : FakeAiService,
    },
  ],
  exports: [TriageService, TriagePromptService, AI_SERVICE],
})
export class TriageModule { }
