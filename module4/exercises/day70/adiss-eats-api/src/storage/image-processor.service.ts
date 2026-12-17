
import { Injectable, BadRequestException } from '@nestjs/common';
import sharp from 'sharp';

export interface ProcessedImages {
  main: Buffer;
  thumbnail: Buffer;
}

@Injectable()
export class ImageProcessorService {
  async process(buffer: Buffer): Promise<ProcessedImages> {
    try {
      const main = await sharp(buffer)
        .rotate()
        .resize(1200, 800, {
          fit: 'cover',
          position: 'centre',
        })
        .webp({ quality: 85 })
        .toBuffer();

      const thumbnail = await sharp(buffer)
        .rotate()
        .resize(320, 240, {
          fit: 'cover',
          position: 'centre',
        })
        .webp({ quality: 80 })
        .toBuffer();

      return { main, thumbnail };
    } catch {
      throw new BadRequestException(
        'The uploaded file could not be processed as an image.',
      );
    }
  }
}
