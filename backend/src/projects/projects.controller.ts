import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ProjectResponseDto } from './dto/project-response.dto';
import { ProjectsQueryDto } from './dto/projects-query.dto';
import { PaginatedProjectsResponseDto } from './dto/paginated-projects-response.dto';
import { AuthenticatedGuard } from '../auth/guards/authenticated.guard';

@Controller('projects')
@UseGuards(AuthenticatedGuard)
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Request() req: { user: any },
    @Body() createProjectDto: CreateProjectDto,
  ): Promise<ProjectResponseDto> {
    return this.projectsService.create(req.user.id, createProjectDto);
  }

  @Get()
  async findAll(
    @Request() req: { user: any },
    @Query() query: ProjectsQueryDto,
  ): Promise<PaginatedProjectsResponseDto> {
    return this.projectsService.findAll(req.user.id, query);
  }

  @Get(':id')
  async findOne(
    @Request() req: { user: any },
    @Param('id') id: string,
  ): Promise<ProjectResponseDto> {
    return this.projectsService.findOne(req.user.id, id);
  }

  @Patch(':id')
  async update(
    @Request() req: { user: any },
    @Param('id') id: string,
    @Body() updateProjectDto: UpdateProjectDto,
  ): Promise<ProjectResponseDto> {
    return this.projectsService.update(req.user.id, id, updateProjectDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Request() req: { user: any },
    @Param('id') id: string,
  ): Promise<void> {
    return this.projectsService.remove(req.user.id, id);
  }
}

