
import {
  Controller,
  Param,
  ParseIntPipe,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  ParseFilePipe,
  MaxFileSizeValidator,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { ImageUploadService } from './image-upload.service';
import { ImageMagicNumberValidator } from './image-magic-number.validator';
import { ImageUploadPolicy } from './image-upload-policy.decorator';
import { ImageUploadPolicyGuard } from './image-upload-policy.guard';

const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

@ApiTags('image uploads')
@ApiBearerAuth()
@Controller()
@UseGuards(ImageUploadPolicyGuard)
export class ImageUploadController {
  constructor(
    private readonly uploads: ImageUploadService,
  ) {}

  @Post('restaurants/:id/image')
  @ImageUploadPolicy('restaurant')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: {
        fileSize: MAX_IMAGE_SIZE,
      },
    }),
  )
  uploadRestaurant(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({
            maxSize: MAX_IMAGE_SIZE,
          }),
          new ImageMagicNumberValidator(),
        ],
      }),
    )
    file: Express.Multer.File,
  ) {
    return this.uploads.uploadRestaurant(id, file.buffer);
  }

  @Post('dishes/:id/image')
  @ImageUploadPolicy('dish')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: {
        fileSize: MAX_IMAGE_SIZE,
      },
    }),
  )
  uploadDish(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({
            maxSize: MAX_IMAGE_SIZE,
          }),
          new ImageMagicNumberValidator(),
        ],
      }),
    )
    file: Express.Multer.File,
  ) {
    return this.uploads.uploadDish(id, file.buffer);
  }
}
