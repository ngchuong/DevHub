import {
  Controller,
  Get,
  Post,
  Param,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { BookmarksService } from './bookmarks.service';
import { AuthenticatedGuard } from '../auth/guards/authenticated.guard';
import { ProjectResponseDto } from '../projects/dto/project-response.dto';

@ApiTags('bookmarks')
@ApiBearerAuth('JWT-auth')
@Controller()
@UseGuards(AuthenticatedGuard)
export class BookmarksController {
  constructor(private readonly bookmarksService: BookmarksService) {}

  @Post('projects/:projectId/bookmark')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Toggle bookmark on a project' })
  @ApiParam({ name: 'projectId', description: 'Project ID' })
  @ApiResponse({
    status: 200,
    description: 'Bookmark toggled',
    schema: {
      type: 'object',
      properties: {
        bookmarked: { type: 'boolean', example: true },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async toggleBookmark(
    @Request() req: { user: any },
    @Param('projectId') projectId: string,
  ): Promise<{ bookmarked: boolean }> {
    return this.bookmarksService.toggleBookmark(req.user.id, projectId);
  }

  @Get('bookmarks')
  @ApiOperation({ summary: 'Get all bookmarked projects for current user' })
  @ApiResponse({
    status: 200,
    description: 'Returns list of bookmarked projects',
    type: [ProjectResponseDto],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getUserBookmarks(@Request() req: { user: any }): Promise<ProjectResponseDto[]> {
    return this.bookmarksService.getUserBookmarks(req.user.id);
  }

  @Get('projects/:projectId/bookmarked')
  @ApiOperation({ summary: 'Check if a project is bookmarked' })
  @ApiParam({ name: 'projectId', description: 'Project ID' })
  @ApiResponse({
    status: 200,
    description: 'Returns bookmark status',
    schema: {
      type: 'object',
      properties: {
        bookmarked: { type: 'boolean', example: true },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async isBookmarked(
    @Request() req: { user: any },
    @Param('projectId') projectId: string,
  ): Promise<{ bookmarked: boolean }> {
    const bookmarked = await this.bookmarksService.isBookmarked(req.user.id, projectId);
    return { bookmarked };
  }
}

