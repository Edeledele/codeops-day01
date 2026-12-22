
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
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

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

  @ApiOperation({ summary: 'Upload an image for a restaurant' })
  @ApiParam({ name: 'id', type: Number, example: 1, description: 'Restaurant ID.' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        file: { type: 'string', format: 'binary', description: 'JPEG, PNG, or WebP image; maximum size 2 MB.' },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Restaurant image uploaded.' })
  @ApiResponse({ status: 400, description: 'Invalid ID, file type, or file size.' })
  @ApiResponse({ status: 403, description: 'User is not authorized to upload this image.' })
  @ApiResponse({ status: 404, description: 'Restaurant not found.' })
  @ApiResponse({ status: 500, description: 'Image upload failed.' })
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

  @ApiOperation({ summary: 'Upload an image for a dish' })
  @ApiParam({ name: 'id', type: Number, example: 1, description: 'Dish ID.' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        file: { type: 'string', format: 'binary', description: 'JPEG, PNG, or WebP image; maximum size 2 MB.' },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Dish image uploaded.' })
  @ApiResponse({ status: 400, description: 'Invalid ID, file type, or file size.' })
  @ApiResponse({ status: 403, description: 'User is not authorized to upload this image.' })
  @ApiResponse({ status: 404, description: 'Dish not found.' })
  @ApiResponse({ status: 500, description: 'Image upload failed.' })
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
