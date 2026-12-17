import { Injectable, OnModuleInit } from '@nestjs/common';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

@Injectable()
export class TriagePromptService implements OnModuleInit {
  private prompt = '';

  onModuleInit(): void {
    const candidates = [
      join(__dirname, 'prompts', 'triage.system.md'),
      join(process.cwd(), 'src', 'triage', 'prompts', 'triage.system.md'),
      join(process.cwd(), 'dist', 'src', 'triage', 'prompts', 'triage.system.md'),
      join(process.cwd(), 'dist', 'triage', 'prompts', 'triage.system.md'),
    ];

    for (const path of candidates) {
      try {
        this.prompt = readFileSync(path, 'utf8');
        break;
      } catch {
        // Try the next known location.
      }
    }

    if (!this.prompt.trim()) {
      throw new Error('Could not load prompts/triage.system.md');
    }
  }

  getPrompt(): string {
    return this.prompt;
  }
}
