
import {
    Controller,
    Get,
    Query,
    BadRequestException,
} from '@nestjs/common';
import {
    ApiOperation,
    ApiQuery,
    ApiResponse,
    ApiTags,
} from '@nestjs/swagger';
import { Worker } from 'node:worker_threads';

import { Public } from '../common/decorators/public.decorator';

@ApiTags('Performance')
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
    @ApiOperation({ summary: 'Measure synchronous main-thread execution time' })
    @ApiQuery({ name: 'ms', required: false, example: 3000, description: 'Duration in milliseconds (100–10000).' })
    @ApiResponse({ status: 200, description: 'Main-thread execution completed.' })
    @ApiResponse({ status: 400, description: 'Duration must be an integer between 100 and 10000 milliseconds.' })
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
    @ApiOperation({ summary: 'Measure execution time using a worker thread' })
    @ApiQuery({ name: 'ms', required: false, example: 3000, description: 'Duration in milliseconds (100–10000).' })
    @ApiResponse({ status: 200, description: 'Worker-thread execution completed.' })
    @ApiResponse({ status: 400, description: 'Duration must be an integer between 100 and 10000 milliseconds.' })
    @ApiResponse({ status: 500, description: 'Worker-thread execution failed.' })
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
