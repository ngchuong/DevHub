import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserResponseDto } from '../../users/dto/user-response.dto';

export class CommentResponseDto {
  @ApiProperty({ description: 'Comment ID', example: 'clx1234567890' })
  id: string;

  @ApiProperty({
    description: 'Comment content',
    example: 'This is a great project!',
  })
  content: string;

  @ApiProperty({
    description: 'Comment creation timestamp',
    example: '2024-01-15T10:30:00Z',
  })
  createdAt: Date;

  @ApiProperty({ description: 'Author user ID', example: 'clx1234567890' })
  authorId: string;

  @ApiProperty({ description: 'Project ID', example: 'clx1234567890' })
  projectId: string;

  @ApiPropertyOptional({
    description: 'Author user information',
    type: () => UserResponseDto,
  })
  author?: UserResponseDto;

  constructor(comment: any) {
    this.id = comment.id;
    this.content = comment.content;
    this.createdAt = comment.createdAt;
    this.authorId = comment.authorId;
    this.projectId = comment.projectId;
    if (comment.author) {
      this.author = new UserResponseDto(comment.author);
    }
  }
}


