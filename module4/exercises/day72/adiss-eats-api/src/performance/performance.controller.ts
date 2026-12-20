
import {
    Controller,
    Get,
    Query,
    BadRequestException,
} from '@nestjs/common';
import { Worker } from 'node:worker_threads';

import { Public } from '../common/decorators/public.decorator';

@Controller('performance')
export class PerformanceController {
    private getDuration(value?: string): number {
        const duration = Number(value ?? 3000);

        if (!Number.isInteger(duration) || duration < 100 || duration > 10000) {
            throw new BadRequestException(
                'Duration must be between 100 and 10000 milliseconds',
            );
        }

        return duration;
    }

    @Public()
    @Get('blocking')
    blocking(@Query('ms') ms?: string) {
        const duration = this.getDuration(ms);
        const started = Date.now();

        while (Date.now() - started < duration) {
            Math.sqrt(Math.random() * 1_000_000);
        }

        return {
            method: 'main-thread',
            blockedForMs: Date.now() - started,
        };
    }

    @Public()
    @Get('worker')
    runInWorker(@Query('ms') ms?: string): Promise<{
        method: string;
        completedInMs: number;
    }> {
        const duration = this.getDuration(ms);

        const source = `
      const { parentPort, workerData } = require('node:worker_threads');

      const started = Date.now();

      while (Date.now() - started < workerData.duration) {
        Math.sqrt(Math.random() * 1000000);
      }

      parentPort.postMessage({
        completedInMs: Date.now() - started
      });
    `;

        return new Promise((resolve, reject) => {
            const worker = new Worker(source, {
                eval: true,
                workerData: { duration },
            });

            worker.once('message', (result: { completedInMs: number }) => {
                resolve({
                    method: 'worker-thread',
                    completedInMs: result.completedInMs,
                });
            });

            worker.once('error', reject);

            worker.once('exit', (code) => {
                if (code !== 0) {
                    reject(new Error(`Worker stopped with exit code ${code}`));
                }
            });
        });
    }
}
