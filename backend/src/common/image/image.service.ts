import { Injectable } from '@nestjs/common';
import sharp from 'sharp';
import { existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import { randomUUID } from 'crypto';

/**
 * Image processing service for compression and optimization
 */
@Injectable()
export class ImageService {
  private readonly uploadDir: string;
  private readonly maxFileSize: number = 5 * 1024 * 1024; // 5MB
  private readonly allowedMimeTypes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
  ];

  constructor() {
    // Use CDN URL if provided, otherwise use local storage
    const uploadPath = process.env.UPLOAD_DIR || './uploads';
    this.uploadDir = uploadPath;

    // Ensure upload directory exists
    if (!existsSync(this.uploadDir)) {
      mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  /**
   * Get CDN base URL for images
   */
  private getCdnUrl(): string | null {
    return process.env.CDN_URL || null;
  }

  /**
   * Validate image file
   */
  validateImage(mimetype: string, size: number): void {
    if (!this.allowedMimeTypes.includes(mimetype)) {
      throw new Error(
        `Invalid image type. Allowed types: ${this.allowedMimeTypes.join(', ')}`,
      );
    }

    if (size > this.maxFileSize) {
      throw new Error(
        `File size too large. Maximum size: ${this.maxFileSize / 1024 / 1024}MB`,
      );
    }
  }

  /**
   * Compress and optimize image
   */
  async compressImage(
    buffer: Buffer,
    options?: {
      width?: number;
      height?: number;
      quality?: number;
      format?: 'jpeg' | 'png' | 'webp';
    },
  ): Promise<Buffer> {
    const {
      width = 1200,
      height = 1200,
      quality = 80,
      format = 'webp',
    } = options || {};

    let sharpInstance = sharp(buffer)
      .resize(width, height, {
        fit: 'inside',
        withoutEnlargement: true,
      })
      .rotate(); // Auto-rotate based on EXIF

    // Apply format-specific optimizations
    if (format === 'webp') {
      sharpInstance = sharpInstance.webp({ quality });
    } else if (format === 'jpeg') {
      sharpInstance = sharpInstance.jpeg({ quality, mozjpeg: true });
    } else if (format === 'png') {
      sharpInstance = sharpInstance.png({ quality, compressionLevel: 9 });
    }

    return sharpInstance.toBuffer();
  }

  /**
   * Generate thumbnail from image
   */
  async generateThumbnail(
    buffer: Buffer,
    width: number = 400,
    height: number = 300,
  ): Promise<Buffer> {
    return sharp(buffer)
      .resize(width, height, {
        fit: 'cover',
        position: 'center',
      })
      .webp({ quality: 75 })
      .toBuffer();
  }

  /**
   * Save image to disk and return URL
   */
  async saveImage(
    buffer: Buffer,
    filename?: string,
    subfolder: string = 'images',
  ): Promise<string> {
    const uniqueFilename = filename || `${randomUUID()}.webp`;
    const folderPath = join(this.uploadDir, subfolder);

    // Ensure subfolder exists
    if (!existsSync(folderPath)) {
      mkdirSync(folderPath, { recursive: true });
    }

    const filePath = join(folderPath, uniqueFilename);

    await sharp(buffer).toFile(filePath);

    // Return CDN URL if configured, otherwise return relative path
    const cdnUrl = this.getCdnUrl();
    if (cdnUrl) {
      return `${cdnUrl}/${subfolder}/${uniqueFilename}`;
    }

    // For local development, return path relative to public/uploads
    return `/uploads/${subfolder}/${uniqueFilename}`;
  }

  /**
   * Process uploaded image: compress and save
   */
  async processAndSaveImage(
    buffer: Buffer,
    mimetype: string,
    options?: {
      generateThumbnail?: boolean;
      width?: number;
      height?: number;
      quality?: number;
    },
  ): Promise<{ url: string; thumbnailUrl?: string }> {
    const { generateThumbnail = true, width, height, quality } = options || {};

    // Compress main image
    const compressedBuffer = await this.compressImage(buffer, {
      width: width || 1200,
      height: height || 1200,
      quality: quality || 80,
      format: 'webp',
    });

    const url = await this.saveImage(compressedBuffer, undefined, 'images');

    let thumbnailUrl: string | undefined;

    if (generateThumbnail) {
      // Generate thumbnail
      const thumbnailBuffer = await this.generateThumbnail(buffer, 400, 300);
      thumbnailUrl = await this.saveImage(
        thumbnailBuffer,
        undefined,
        'thumbnails',
      );
    }

    return {
      url,
      thumbnailUrl,
    };
  }

  /**
   * Delete image file
   */
  async deleteImage(imageUrl: string): Promise<void> {
    // Extract filename from URL
    const filename = imageUrl.split('/').pop();
    if (!filename) return;

    // Check if it's a CDN URL
    const cdnUrl = this.getCdnUrl();
    if (cdnUrl && imageUrl.startsWith(cdnUrl)) {
      // CDN deletion - would need to implement CDN-specific deletion
      // For now, just log (in production, implement CDN API calls)
      console.log(`CDN image deletion: ${imageUrl}`);
      return;
    }

    // Local file deletion
    const filePath = join(this.uploadDir, filename);
    if (existsSync(filePath)) {
      const { unlink } = await import('fs/promises');
      await unlink(filePath);
    }
  }

  /**
   * Get image metadata
   */
  async getImageMetadata(buffer: Buffer): Promise<{
    width: number;
    height: number;
    format: string;
    size: number;
  }> {
    const metadata = await sharp(buffer).metadata();
    return {
      width: metadata.width || 0,
      height: metadata.height || 0,
      format: metadata.format || 'unknown',
      size: buffer.length,
    };
  }
}
