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
import { BookmarksService } from './bookmarks.service';
import { AuthenticatedGuard } from '../auth/guards/authenticated.guard';
import { ProjectResponseDto } from '../projects/dto/project-response.dto';

@Controller()
@UseGuards(AuthenticatedGuard)
export class BookmarksController {
  constructor(private readonly bookmarksService: BookmarksService) {}

  @Post('projects/:projectId/bookmark')
  @HttpCode(HttpStatus.OK)
  async toggleBookmark(
    @Request() req: { user: any },
    @Param('projectId') projectId: string,
  ): Promise<{ bookmarked: boolean }> {
    return this.bookmarksService.toggleBookmark(req.user.id, projectId);
  }

  @Get('bookmarks')
  async getUserBookmarks(@Request() req: { user: any }): Promise<ProjectResponseDto[]> {
    return this.bookmarksService.getUserBookmarks(req.user.id);
  }

  @Get('projects/:projectId/bookmarked')
  async isBookmarked(
    @Request() req: { user: any },
    @Param('projectId') projectId: string,
  ): Promise<{ bookmarked: boolean }> {
    const bookmarked = await this.bookmarksService.isBookmarked(req.user.id, projectId);
    return { bookmarked };
  }
}

