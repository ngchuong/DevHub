import { UserResponseDto } from '../../users/dto/user-response.dto';

export class CommentResponseDto {
  id: string;
  content: string;
  createdAt: Date;
  authorId: string;
  projectId: string;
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


