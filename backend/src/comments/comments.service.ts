import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { CommentResponseDto } from './dto/comment-response.dto';

@Injectable()
export class CommentsService {
  constructor(private readonly prisma: PrismaService) {}

  async getProjectComments(projectId: string): Promise<CommentResponseDto[]> {
    const comments = await this.prisma.comment.findMany({
      where: { projectId },
      include: {
        author: true,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    return comments.map((comment) => new CommentResponseDto(comment));
  }

  async createComment(
    userId: string,
    createCommentDto: CreateCommentDto,
  ): Promise<CommentResponseDto> {
    const { projectId, content } = createCommentDto;

    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      throw new NotFoundException(`Project with ID ${projectId} not found`);
    }

    const comment = await this.prisma.comment.create({
      data: {
        content,
        projectId,
        authorId: userId,
      },
      include: {
        author: true,
      },
    });

    return new CommentResponseDto(comment);
  }
}


