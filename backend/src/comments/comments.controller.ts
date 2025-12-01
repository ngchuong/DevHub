import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBearerAuth,
  ApiCreatedResponse,
} from '@nestjs/swagger';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { CommentResponseDto } from './dto/comment-response.dto';
import { AuthenticatedGuard } from '../auth/guards/authenticated.guard';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('comments')
@Controller()
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Get('projects/:projectId/comments')
  @Public()
  @ApiOperation({ summary: 'Get all comments for a project' })
  @ApiParam({ name: 'projectId', description: 'Project ID' })
  @ApiResponse({
    status: 200,
    description: 'Returns list of comments',
    type: [CommentResponseDto],
  })
  async getProjectComments(
    @Param('projectId') projectId: string,
  ): Promise<CommentResponseDto[]> {
    return this.commentsService.getProjectComments(projectId);
  }

  @Post('comments')
  @UseGuards(AuthenticatedGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Create a new comment' })
  @ApiCreatedResponse({
    description: 'Comment created successfully',
    type: CommentResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Project not found' })
  async createComment(
    @Request() req: { user: any },
    @Body() createCommentDto: CreateCommentDto,
  ): Promise<CommentResponseDto> {
    return this.commentsService.createComment(req.user.id, createCommentDto);
  }
}
