import {
  Controller,
  Get,
  Param,
  NotFoundException,
  Post,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { ProjectResponseDto } from './dto/project-response.dto';
import { ProjectsQueryDto } from './dto/projects-query.dto';
import { PaginatedProjectsResponseDto } from './dto/paginated-projects-response.dto';
import { Public } from '../common/decorators/public.decorator';

@Controller('posts')
@Public()
export class PostsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Get()
  async findAll(
    @Query() query: ProjectsQueryDto,
  ): Promise<PaginatedProjectsResponseDto> {
    return this.projectsService.findAllPublic(query);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<ProjectResponseDto> {
    try {
      return await this.projectsService.findOnePublic(id);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new NotFoundException(`Project with ID ${id} not found`);
    }
  }

  @Post(':id/view')
  @HttpCode(HttpStatus.OK)
  async incrementView(
    @Param('id') id: string,
  ): Promise<{ viewCount: number }> {
    const viewCount = await this.projectsService.incrementViewCount(id);
    return { viewCount };
  }
}

