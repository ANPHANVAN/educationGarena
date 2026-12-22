import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBody,
  ApiConsumes,
  ApiCookieAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import {
  IMAGE_UPLOAD_FIELD,
  PERMISSIONS,
  type StoredImage,
} from '@educational-arena/shared';
import { toFieldValidationError } from '#platform/errors/validation-error.js';
import { RequirePermissions } from '#modules/identity/guards/require-permissions.decorator.js';
import { FileService } from './file.service.js';

/** Multer's hard ceiling; the configurable limit (`files.image.max_bytes`) is checked by FileService. */
const UPLOAD_HARD_LIMIT_BYTES = 25 * 1024 * 1024;

@ApiTags('files')
@ApiCookieAuth()
@Controller('files')
export class FileController {
  constructor(private readonly files: FileService) {}

  @Post('images')
  @RequirePermissions(PERMISSIONS.BANK_WRITE)
  @UseInterceptors(
    FileInterceptor(IMAGE_UPLOAD_FIELD, {
      limits: { fileSize: UPLOAD_HARD_LIMIT_BYTES, files: 1 },
    }),
  )
  @ApiOperation({
    summary:
      'Upload one PNG/JPEG/WebP image; returns its id and a presigned URL',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: [IMAGE_UPLOAD_FIELD],
      properties: {
        [IMAGE_UPLOAD_FIELD]: { type: 'string', format: 'binary' },
      },
    },
  })
  uploadImage(
    @UploadedFile() file: { buffer: Buffer } | undefined,
  ): Promise<StoredImage> {
    if (!file)
      throw toFieldValidationError({ file: 'Chọn một ảnh để tải lên' });
    return this.files.uploadImage(file.buffer, 'question');
  }
}
