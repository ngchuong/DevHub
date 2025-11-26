import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ProjectResponseDto } from './dto/project-response.dto';

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    userId: string,
    createProjectDto: CreateProjectDto,
  ): Promise<ProjectResponseDto> {
    const project = await this.prisma.project.create({
      data: {
        ...createProjectDto,
        authorId: userId,
        techStack: createProjectDto.techStack || [],
      },
      include: {
        author: true,
        _count: {
          select: {
            comments: true,
            bookmarks: true,
          },
        },
      },
    });

    return new ProjectResponseDto(project);
  }

  async findAll(userId: string): Promise<ProjectResponseDto[]> {
    const projects = await this.prisma.project.findMany({
      where: {
        authorId: userId,
      },
      include: {
        author: true,
        _count: {
          select: {
            comments: true,
            bookmarks: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return projects.map((project) => new ProjectResponseDto(project));
  }

  // Public methods - get all projects without authentication
  async findAllPublic(): Promise<ProjectResponseDto[]> {
    const projects = await this.prisma.project.findMany({
      include: {
        author: true,
        _count: {
          select: {
            comments: true,
            bookmarks: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return projects.map((project) => new ProjectResponseDto(project));
  }

  async findOnePublic(id: string): Promise<ProjectResponseDto> {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: {
        author: true,
        _count: {
          select: {
            comments: true,
            bookmarks: true,
          },
        },
      },
    });

    if (!project) {
      throw new NotFoundException(`Project with ID ${id} not found`);
    }

    return new ProjectResponseDto(project);
  }

  async incrementViewCount(id: string): Promise<number> {
    const existingProject = await this.prisma.project.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existingProject) {
      throw new NotFoundException(`Project with ID ${id} not found`);
    }

    const project = (await this.prisma.project.update({
      where: { id },
      data: {
        viewCount: {
          increment: 1,
        },
      },
      select: {
        viewCount: true,
      },
    })) as { viewCount: number };

    return project.viewCount;
  }

  async findOne(userId: string, id: string): Promise<ProjectResponseDto> {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: {
        author: true,
        _count: {
          select: {
            comments: true,
            bookmarks: true,
          },
        },
      },
    });

    if (!project) {
      throw new NotFoundException(`Project with ID ${id} not found`);
    }

    // Ensure user can only access their own projects
    if (project.authorId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to access this project',
      );
    }

    return new ProjectResponseDto(project);
  }

  async update(
    userId: string,
    id: string,
    updateProjectDto: UpdateProjectDto,
  ): Promise<ProjectResponseDto> {
    // Check if project exists and belongs to user
    const existingProject = await this.prisma.project.findUnique({
      where: { id },
    });

    if (!existingProject) {
      throw new NotFoundException(`Project with ID ${id} not found`);
    }

    if (existingProject.authorId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to update this project',
      );
    }

    const project = await this.prisma.project.update({
      where: { id },
      data: updateProjectDto,
      include: {
        author: true,
        _count: {
          select: {
            comments: true,
            bookmarks: true,
          },
        },
      },
    });

    return new ProjectResponseDto(project);
  }

  async remove(userId: string, id: string): Promise<void> {
    // Check if project exists and belongs to user
    const existingProject = await this.prisma.project.findUnique({
      where: { id },
    });

    if (!existingProject) {
      throw new NotFoundException(`Project with ID ${id} not found`);
    }

    if (existingProject.authorId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to delete this project',
      );
    }

    await this.prisma.project.delete({
      where: { id },
    });
  }
}
