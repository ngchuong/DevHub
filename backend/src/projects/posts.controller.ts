import {
  Body,
  Controller,
  Get,
  Param,
  NotFoundException,
  Post,
  Query,
  HttpCode,
  HttpStatus,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { ProjectResponseDto } from './dto/project-response.dto';
import { ProjectsQueryDto } from './dto/projects-query.dto';
import { PaginatedProjectsResponseDto } from './dto/paginated-projects-response.dto';
import { Public } from '../common/decorators/public.decorator';
import { JwtService } from '@nestjs/jwt';
import type { Request as ExpressRequest } from 'express';
import { JWT_SECRET } from '../auth/constants/jwt.constants';
import { VoteProjectDto } from './dto/vote-project.dto';
import { AuthenticatedGuard } from '../auth/guards/authenticated.guard';

@Controller('posts')
export class PostsController {
  constructor(
    private readonly projectsService: ProjectsService,
    private readonly jwtService: JwtService,
  ) {}

  private extractUserId(req: ExpressRequest): string | undefined {
    const authHeader = req.headers['authorization'];
    if (!authHeader?.startsWith('Bearer ')) {
      return undefined;
    }

    const token = authHeader.slice(7);
    try {
      const payload = this.jwtService.verify(token, {
        secret: JWT_SECRET,
      });
      return payload?.sub;
    } catch {
      return undefined;
    }
  }

  @Get()
  @Public()
  async findAll(
    @Request() req: ExpressRequest,
    @Query() query: ProjectsQueryDto,
  ): Promise<PaginatedProjectsResponseDto> {
    const userId = this.extractUserId(req);
    return this.projectsService.findAllPublic(query, userId);
  }

  @Get(':id')
  @Public()
  async findOne(
    @Request() req: ExpressRequest,
    @Param('id') id: string,
  ): Promise<ProjectResponseDto> {
    const userId = this.extractUserId(req);

    try {
      return await this.projectsService.findOnePublic(id, userId);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new NotFoundException(`Project with ID ${id} not found`);
    }
  }

  @Post(':id/view')
  @HttpCode(HttpStatus.OK)
  @Public()
  async incrementView(@Param('id') id: string): Promise<{ viewCount: number }> {
    const viewCount = await this.projectsService.incrementViewCount(id);
    return { viewCount };
  }

  @Post(':id/vote')
  @UseGuards(AuthenticatedGuard)
  async voteOnProject(
    @Request() req: { user: any },
    @Param('id') id: string,
    @Body() voteProjectDto: VoteProjectDto,
  ) {
    return this.projectsService.voteOnProject(
      req.user.id,
      id,
      voteProjectDto.direction,
    );
  }
}
