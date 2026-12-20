export type TriageCategory =
  | 'BILLING'
  | 'DELIVERY'
  | 'REFUND'
  | 'ACCOUNT'
  | 'TECHNICAL'
  | 'GENERAL';

export type TriagePriority = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';

export interface AiClassification {
  category: TriageCategory;
  priority: TriagePriority;
  confidence: number;
  reason: string;
}

export interface AiResponse extends AiClassification {
  promptTokens: number;
  completionTokens: number;
}

export interface AiService {
  classify(prompt: string, message: string): Promise<AiResponse>;
}
