import { Module } from '@nestjs/common';
import { AI_SERVICE } from './ai/ai-provider.token';
import { FakeAiService } from './ai/fake-ai.service';
import { RealAiService } from './ai/real-ai.service';
import { TriageController } from './triage.controller';
import { TriagePromptService } from './triage-prompt.service';
import { TriageService } from './triage.service';

@Module({
  controllers: [TriageController],
  providers: [
    TriagePromptService,
    TriageService,
    {
      provide: AI_SERVICE,
      useClass: process.env.AI_PROVIDER === 'real'
        ? RealAiService
        : FakeAiService,
    },
  ],
})
export class TriageModule {}
