import {
  IsString,
  IsOptional,
  IsArray,
  IsUrl,
  MinLength,
  MaxLength,
  ArrayMinSize,
  ArrayMaxSize,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateProjectDto {
  @ApiPropertyOptional({
    description: 'Project title',
    minLength: 3,
    maxLength: 100,
    example: 'My Updated Project',
  })
  @IsOptional()
  @IsString({ message: 'Title must be a string' })
  @MinLength(3, { message: 'Title must be at least 3 characters' })
  @MaxLength(100, { message: 'Title must not exceed 100 characters' })
  title?: string;

  @ApiPropertyOptional({
    description: 'Project description',
    minLength: 10,
    maxLength: 2000,
    example: 'Updated description of the project.',
  })
  @IsOptional()
  @IsString({ message: 'Description must be a string' })
  @MinLength(10, { message: 'Description must be at least 10 characters' })
  @MaxLength(2000, { message: 'Description must not exceed 2000 characters' })
  description?: string;

  @ApiPropertyOptional({
    description: 'Thumbnail image URL',
    example: 'https://example.com/thumbnail.jpg',
  })
  @IsOptional()
  @IsUrl({}, { message: 'Thumbnail URL must be a valid URL' })
  thumbnailUrl?: string;

  @ApiPropertyOptional({
    description: 'GitHub repository URL',
    example: 'https://github.com/username/project',
  })
  @IsOptional()
  @IsUrl({}, { message: 'GitHub URL must be a valid URL' })
  githubUrl?: string;

  @ApiPropertyOptional({
    description: 'Live demo URL',
    example: 'https://myproject.example.com',
  })
  @IsOptional()
  @IsUrl({}, { message: 'Demo URL must be a valid URL' })
  demoUrl?: string;

  @ApiPropertyOptional({
    description: 'List of technologies used',
    type: [String],
    example: ['React', 'Node.js', 'TypeScript'],
    maxItems: 50,
  })
  @IsOptional()
  @IsArray({ message: 'Tech stack must be an array' })
  @IsString({ each: true, message: 'Each tech stack item must be a string' })
  @ArrayMinSize(0, { message: 'Tech stack cannot be empty if provided' })
  @ArrayMaxSize(50, { message: 'Tech stack cannot exceed 50 items' })
  techStack?: string[];
}

