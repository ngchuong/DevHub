import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UserResponseDto {
  @ApiProperty({ description: 'User ID', example: 'clx1234567890' })
  id: string;

  @ApiProperty({ description: 'Username', example: 'johndoe' })
  username: string;

  @ApiProperty({ description: 'Email address', example: 'john@example.com' })
  email: string;

  @ApiPropertyOptional({
    description: 'Avatar image URL',
    example: 'https://example.com/avatar.jpg',
    nullable: true,
  })
  avatarUrl: string | null;

  @ApiPropertyOptional({
    description: 'User bio',
    example: 'Full-stack developer passionate about web technologies',
    nullable: true,
  })
  bio: string | null;

  @ApiPropertyOptional({
    description: 'User location',
    example: 'San Francisco, CA',
    nullable: true,
  })
  location: string | null;

  @ApiPropertyOptional({
    description: 'GitHub profile URL',
    example: 'https://github.com/johndoe',
    nullable: true,
  })
  githubUrl: string | null;

  @ApiPropertyOptional({
    description: 'LinkedIn profile URL',
    example: 'https://linkedin.com/in/johndoe',
    nullable: true,
  })
  linkedinUrl: string | null;

  @ApiPropertyOptional({
    description: 'Personal website URL',
    example: 'https://johndoe.com',
    nullable: true,
  })
  websiteUrl: string | null;

  @ApiProperty({ description: 'Account creation timestamp', example: '2024-01-15T10:30:00Z' })
  createdAt: Date;

  @ApiProperty({ description: 'Last update timestamp', example: '2024-01-15T10:30:00Z' })
  updatedAt: Date;

  // Exclude password from response
  constructor(user: any) {
    this.id = user.id;
    this.username = user.username;
    this.email = user.email;
    this.avatarUrl = user.avatarUrl;
    this.bio = user.bio;
    this.location = user.location;
    this.githubUrl = user.githubUrl;
    this.linkedinUrl = user.linkedinUrl;
    this.websiteUrl = user.websiteUrl;
    this.createdAt = user.createdAt;
    this.updatedAt = user.updatedAt;
  }
}
