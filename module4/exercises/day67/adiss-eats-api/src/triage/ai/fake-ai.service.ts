import { Injectable } from '@nestjs/common';
import { AiResponse, AiService } from './ai-service.interface';

@Injectable()
export class FakeAiService implements AiService {
  async classify(_prompt: string, message: string): Promise<AiResponse> {
    const text = message.toLowerCase();

    let category: AiResponse['category'] = 'GENERAL';
    let priority: AiResponse['priority'] = 'NORMAL';
    let reason = 'General customer support request';

    if (/refund|money back|reimburse/.test(text)) {
      category = 'REFUND';
      reason = 'Customer requests a refund';
    } else if (/payment|paid|charge|bill|invoice|transaction/.test(text)) {
      category = 'BILLING';
      reason = 'Payment or billing issue';
    } else if (/delivery|deliver|driver|late order|not arrived|missing order/.test(text)) {
      category = 'DELIVERY';
      reason = 'Delivery or order arrival issue';
    } else if (/password|login|sign in|account|reset/.test(text)) {
      category = 'ACCOUNT';
      reason = 'Account access issue';
    } else if (/bug|error|crash|website|app|technical/.test(text)) {
      category = 'TECHNICAL';
      reason = 'Technical problem';
    }

    if (/urgent|immediately|asap|fraud|stolen|charged twice/.test(text)) {
      priority = 'URGENT';
    } else if (/angry|unacceptable|complaint|very late/.test(text)) {
      priority = 'HIGH';
    } else if (/question|wondering|information/.test(text)) {
      priority = 'LOW';
    }

    return {
      category,
      priority,
      confidence: 0.9,
      reason,
      promptTokens: Math.ceil((_prompt.length + message.length) / 4),
      completionTokens: 35,
    };
  }
}
