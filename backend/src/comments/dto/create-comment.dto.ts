import { IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCommentDto {
  @ApiProperty({
    description: 'Comment content',
    minLength: 1,
    example: 'This is a great project!',
  })
  @IsString()
  @MinLength(1)
  content: string;

  @ApiProperty({
    description: 'Project ID to comment on',
    example: 'clx1234567890',
  })
  @IsString()
  @MinLength(1)
  projectId: string;
}


