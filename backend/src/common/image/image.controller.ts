import {
  Controller,
  Post,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  Body,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiResponse, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { ImageService } from './image.service';
import { AuthenticatedGuard } from '../../auth/guards/authenticated.guard';
import { ApiBearerAuthJWT } from '../decorators/api-bearer-auth.decorator';
import { memoryStorage } from 'multer';

@ApiTags('images')
@ApiBearerAuthJWT()
@Controller('images')
@UseGuards(AuthenticatedGuard)
export class ImageController {
  constructor(private readonly imageService: ImageService) {}

  @Post('upload')
  @ApiOperation({ summary: 'Upload and compress image' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'Image file (JPEG, PNG, WebP, max 5MB)',
        },
        generateThumbnail: {
          type: 'boolean',
          description: 'Generate thumbnail (default: true)',
        },
        width: {
          type: 'number',
          description: 'Max width (default: 1200)',
        },
        height: {
          type: 'number',
          description: 'Max height (default: 1200)',
        },
        quality: {
          type: 'number',
          description: 'Image quality 1-100 (default: 80)',
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Image uploaded and compressed successfully',
    schema: {
      type: 'object',
      properties: {
        url: { type: 'string' },
        thumbnailUrl: { type: 'string' },
        metadata: {
          type: 'object',
          properties: {
            width: { type: 'number' },
            height: { type: 'number' },
            format: { type: 'string' },
            size: { type: 'number' },
          },
        },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
      },
    }),
  )
  async uploadImage(
    @UploadedFile() file: Express.Multer.File,
    @Body('generateThumbnail') generateThumbnail?: string,
    @Body('width') width?: string,
    @Body('height') height?: string,
    @Body('quality') quality?: string,
  ) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    // Validate image
    this.imageService.validateImage(file.mimetype, file.size);

    // Process options
    const options = {
      generateThumbnail: generateThumbnail !== 'false',
      width: width ? parseInt(width, 10) : undefined,
      height: height ? parseInt(height, 10) : undefined,
      quality: quality ? parseInt(quality, 10) : undefined,
    };

    // Process and save image
    const { url, thumbnailUrl } = await this.imageService.processAndSaveImage(
      file.buffer,
      file.mimetype,
      options,
    );

    // Get metadata
    const metadata = await this.imageService.getImageMetadata(file.buffer);

    return {
      url,
      thumbnailUrl,
      metadata: {
        width: metadata.width,
        height: metadata.height,
        format: metadata.format,
        originalSize: file.size,
        compressedSize: metadata.size,
      },
    };
  }
}
