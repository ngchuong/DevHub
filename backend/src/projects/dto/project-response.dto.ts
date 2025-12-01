import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserResponseDto } from '../../users/dto/user-response.dto';

export class ProjectResponseDto {
  @ApiProperty({ description: 'Project ID', example: 'clx1234567890' })
  id: string;

  @ApiProperty({ description: 'Project title', example: 'My Awesome Project' })
  title: string;

  @ApiProperty({
    description: 'Project description',
    example: 'This is an awesome project that solves real-world problems.',
  })
  description: string;

  @ApiPropertyOptional({
    description: 'Thumbnail image URL',
    example: 'https://example.com/thumbnail.jpg',
    nullable: true,
  })
  thumbnailUrl: string | null;

  @ApiPropertyOptional({
    description: 'GitHub repository URL',
    example: 'https://github.com/username/project',
    nullable: true,
  })
  githubUrl: string | null;

  @ApiPropertyOptional({
    description: 'Live demo URL',
    example: 'https://myproject.example.com',
    nullable: true,
  })
  demoUrl: string | null;

  @ApiProperty({
    description: 'List of technologies used',
    type: [String],
    example: ['React', 'Node.js', 'TypeScript'],
  })
  techStack: string[];

  @ApiProperty({ description: 'Number of views', example: 100 })
  viewCount: number;

  @ApiProperty({ description: 'Number of upvotes', example: 42 })
  upvoteCount: number;

  @ApiProperty({ description: 'Number of downvotes', example: 5 })
  downvoteCount: number;

  @ApiPropertyOptional({
    description: 'Current user vote (if authenticated)',
    enum: ['up', 'down', null],
    example: 'up',
    nullable: true,
  })
  userVote: 'up' | 'down' | null;

  @ApiProperty({ description: 'Creation timestamp', example: '2024-01-15T10:30:00Z' })
  createdAt: Date;

  @ApiProperty({ description: 'Last update timestamp', example: '2024-01-15T10:30:00Z' })
  updatedAt: Date;

  @ApiProperty({ description: 'Author user ID', example: 'clx1234567890' })
  authorId: string;

  @ApiPropertyOptional({
    description: 'Author user information',
    type: () => UserResponseDto,
  })
  author?: UserResponseDto;

  @ApiPropertyOptional({
    description: 'Count statistics',
    example: { comments: 10, bookmarks: 5 },
  })
  _count?: {
    comments: number;
    bookmarks: number;
  };

  constructor(project: any) {
    this.id = project.id;
    this.title = project.title;
    this.description = project.description;
    this.thumbnailUrl = project.thumbnailUrl;
    this.githubUrl = project.githubUrl;
    this.demoUrl = project.demoUrl;
    this.techStack = project.techStack;
    this.viewCount = project.viewCount ?? 0;
    this.upvoteCount = project.upvoteCount ?? 0;
    this.downvoteCount = project.downvoteCount ?? 0;
    this.userVote =
      project.userVote === 'up' || project.userVote === 'down'
        ? project.userVote
        : null;
    this.createdAt = project.createdAt;
    this.updatedAt = project.updatedAt;
    this.authorId = project.authorId;
    if (project.author) {
      this.author = new UserResponseDto(project.author);
    }
    if (project._count) {
      this._count = project._count;
    }
  }
}

