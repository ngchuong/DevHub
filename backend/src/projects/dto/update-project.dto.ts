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

export class UpdateProjectDto {
  @IsOptional()
  @IsString({ message: 'Title must be a string' })
  @MinLength(3, { message: 'Title must be at least 3 characters' })
  @MaxLength(100, { message: 'Title must not exceed 100 characters' })
  title?: string;

  @IsOptional()
  @IsString({ message: 'Description must be a string' })
  @MinLength(10, { message: 'Description must be at least 10 characters' })
  @MaxLength(2000, { message: 'Description must not exceed 2000 characters' })
  description?: string;

  @IsOptional()
  @IsUrl({}, { message: 'Thumbnail URL must be a valid URL' })
  thumbnailUrl?: string;

  @IsOptional()
  @IsUrl({}, { message: 'GitHub URL must be a valid URL' })
  githubUrl?: string;

  @IsOptional()
  @IsUrl({}, { message: 'Demo URL must be a valid URL' })
  demoUrl?: string;

  @IsOptional()
  @IsArray({ message: 'Tech stack must be an array' })
  @IsString({ each: true, message: 'Each tech stack item must be a string' })
  @ArrayMinSize(0, { message: 'Tech stack cannot be empty if provided' })
  @ArrayMaxSize(50, { message: 'Tech stack cannot exceed 50 items' })
  techStack?: string[];
}

