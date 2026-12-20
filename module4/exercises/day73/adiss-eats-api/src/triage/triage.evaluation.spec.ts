import { FakeAiService } from './ai/fake-ai.service';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

describe('AI Triage Evaluation', () => {
  it('reports accuracy across 20 test cases', async () => {
    const cases = JSON.parse(
      readFileSync(
        join(process.cwd(), 'test-data/triage.cases.json'),
        'utf8',
      ),
    ) as Array<{ message: string; expected: string }>;

    const fake = new FakeAiService();
    const prompt = 'Customer support triage evaluation';

    let correct = 0;

    for (const testCase of cases) {
      const result = await fake.classify(prompt, testCase.message);

      if (result.category === testCase.expected) {
        correct++;
      }
    }

    const score = (correct / cases.length) * 100;

    console.log(
      `TRIAGE SCORE: ${correct}/${cases.length} (${score.toFixed(1)}%)`,
    );

    expect(cases).toHaveLength(20);
  });
});
