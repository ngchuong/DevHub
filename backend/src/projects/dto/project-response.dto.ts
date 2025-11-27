import { UserResponseDto } from '../../users/dto/user-response.dto';

export class ProjectResponseDto {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string | null;
  githubUrl: string | null;
  demoUrl: string | null;
  techStack: string[];
  viewCount: number;
  upvoteCount: number;
  downvoteCount: number;
  userVote: 'up' | 'down' | null;
  createdAt: Date;
  updatedAt: Date;
  authorId: string;
  author?: UserResponseDto;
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

