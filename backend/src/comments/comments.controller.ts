import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { CommentResponseDto } from './dto/comment-response.dto';
import { AuthenticatedGuard } from '../auth/guards/authenticated.guard';
import { Public } from '../common/decorators/public.decorator';

@Controller()
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Get('projects/:projectId/comments')
  @Public()
  async getProjectComments(
    @Param('projectId') projectId: string,
  ): Promise<CommentResponseDto[]> {
    return this.commentsService.getProjectComments(projectId);
  }

  @Post('comments')
  @UseGuards(AuthenticatedGuard)
  async createComment(
    @Request() req: { user: any },
    @Body() createCommentDto: CreateCommentDto,
  ): Promise<CommentResponseDto> {
    return this.commentsService.createComment(req.user.id, createCommentDto);
  }
}
