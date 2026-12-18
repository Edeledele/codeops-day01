import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { AiResponse, AiService } from './ai-service.interface';

@Injectable()
export class RealAiService implements AiService {
  async classify(prompt: string, message: string): Promise<AiResponse> {
    const apiKey = process.env.AI_API_KEY;
    const apiUrl = process.env.AI_API_URL;
    const model = process.env.AI_MODEL;

    if (!apiKey || !apiUrl || !model) {
      throw new InternalServerErrorException('AI provider configuration is missing');
    }

    const configuredLimit = Number(process.env.AI_MAX_TOKENS ?? 300);
    const maxTokens = Math.max(1, Math.min(configuredLimit || 300, 300));

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout(5000),
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: prompt },
          { role: 'user', content: message },
        ],
        max_tokens: maxTokens,
        response_format: { type: 'json_object' },
      }),
    });

    if (!response.ok) {
      throw new Error(`AI provider returned HTTP ${response.status}`);
    }

    const data = await response.json() as {
      choices?: Array<{ message?: { content?: string } }>;
      usage?: { prompt_tokens?: number; completion_tokens?: number };
    };

    const content = data.choices?.[0]?.message?.content;
    if (!content) throw new Error('AI provider returned an empty response');

    const result = JSON.parse(content) as Omit<AiResponse, 'promptTokens' | 'completionTokens'>;

    return {
      ...result,
      promptTokens: data.usage?.prompt_tokens ?? 0,
      completionTokens: data.usage?.completion_tokens ?? 0,
    };
  }
}
