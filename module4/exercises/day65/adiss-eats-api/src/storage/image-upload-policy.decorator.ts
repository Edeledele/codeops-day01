import { SetMetadata } from '@nestjs/common';

export const IMAGE_UPLOAD_TARGET = 'imageUploadTarget';

export type ImageUploadTarget = 'restaurant' | 'dish';

export const ImageUploadPolicy = (target: ImageUploadTarget) =>
    SetMetadata(IMAGE_UPLOAD_TARGET, target);