
import {
  Injectable,
  BadRequestException,
} from '@nestjs/common';
import {
  mkdir,
  writeFile,
  unlink,
} from 'node:fs/promises';
import {
  isAbsolute,
  resolve,
  sep,
} from 'node:path';

import type { StorageService } from './storage.service';

@Injectable()
export class LocalStorageService implements StorageService {
  private readonly uploadDirectory = resolve(process.cwd(), 'uploads');

  private resolveSafePath(key: string): string {
    if (!key || isAbsolute(key)) {
      throw new BadRequestException('Invalid storage key.');
    }

    const filePath = resolve(this.uploadDirectory, key);

    if (
      filePath !== this.uploadDirectory &&
      !filePath.startsWith(this.uploadDirectory + sep)
    ) {
      throw new BadRequestException('Storage path escapes upload directory.');
    }

    return filePath;
  }

  async save(key: string, buffer: Buffer): Promise<void> {
    const filePath = this.resolveSafePath(key);

    await mkdir(this.uploadDirectory, { recursive: true });

    await writeFile(filePath, buffer, { flag: 'wx' });
  }

  async delete(key: string): Promise<void> {
    const filePath = this.resolveSafePath(key);

    try {
      await unlink(filePath);
    } catch (error: unknown) {
      if (
        error instanceof Error &&
        'code' in error &&
        error.code === 'ENOENT'
      ) {
        return;
      }

      throw error;
    }
  }
}
