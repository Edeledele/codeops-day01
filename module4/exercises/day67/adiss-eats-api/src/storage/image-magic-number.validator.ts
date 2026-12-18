import 'multer';
import { FileValidator } from '@nestjs/common';

import { detectImageType } from './image-type';

export class ImageMagicNumberValidator extends FileValidator {
  constructor() {
    super({});
  }

  isValid(file?: Express.Multer.File): boolean {
    if (!file?.buffer || file.buffer.length === 0) {
      return false;
    }

    return detectImageType(file.buffer) !== null;
  }

  buildErrorMessage(): string {
    return 'Only valid JPEG, PNG, and WebP image files are allowed.';
  }
}
