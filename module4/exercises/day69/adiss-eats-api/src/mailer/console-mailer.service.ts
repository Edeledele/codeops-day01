import { Injectable, Logger } from '@nestjs/common';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import type { MailMessage, MailerService } from './mailer.service';

@Injectable()
export class ConsoleMailerService implements MailerService {
  private readonly logger = new Logger(ConsoleMailerService.name);

  async send(message: MailMessage): Promise<void> {
    const maskedRecipient = message.to.replace(
      /^(.{2}).*(@.*)$/,
      '$1***$2',
    );

    const directory = join(process.cwd(), 'tmp', 'mail');
    await mkdir(directory, { recursive: true });

    const safeName = message.idempotencyKey.replace(/[^a-zA-Z0-9_-]/g, '_');

    await writeFile(
      join(directory, `${safeName}.html`),
      message.html,
      'utf8',
    );

    this.logger.log(`Email saved for ${maskedRecipient}: ${message.subject}`);
  }
}
