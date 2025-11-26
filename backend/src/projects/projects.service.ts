import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ProjectResponseDto } from './dto/project-response.dto';
import { ProjectsQueryDto } from './dto/projects-query.dto';
import { PaginatedProjectsResponseDto } from './dto/paginated-projects-response.dto';

@Injectable()
export class ProjectsService {
  private readonly DEFAULT_ITEMS_PER_PAGE = 20;
  private readonly MAX_ITEMS_PER_PAGE = 50;

  constructor(private readonly prisma: PrismaService) {}

  private resolvePagination(query?: ProjectsQueryDto) {
    const itemsPerPage = Math.min(
      Math.max(query?.itemsPerPage ?? this.DEFAULT_ITEMS_PER_PAGE, 1),
      this.MAX_ITEMS_PER_PAGE,
    );
    const currentPage = Math.max(query?.currentPage ?? 1, 1);
    const skip = (currentPage - 1) * itemsPerPage;

    return { itemsPerPage, currentPage, skip };
  }

  private buildSearchFilter(search?: string): Prisma.ProjectWhereInput {
    if (!search?.trim()) {
      return {};
    }

    const query = search.trim();

    return {
      OR: [
        {
          title: {
            contains: query,
            mode: 'insensitive',
          },
        },
        {
          description: {
            contains: query,
            mode: 'insensitive',
          },
        },
        {
          author: {
            username: {
              contains: query,
              mode: 'insensitive',
            },
          },
        },
        {
          techStack: {
            has: query,
          },
        },
      ],
    };
  }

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

  async findAll(
    userId: string,
    query?: ProjectsQueryDto,
  ): Promise<PaginatedProjectsResponseDto> {
    const { itemsPerPage, currentPage, skip } = this.resolvePagination(query);
    const searchFilter = this.buildSearchFilter(query?.search);

    const where: Prisma.ProjectWhereInput = {
      authorId: userId,
      ...searchFilter,
    };

    const [projects, totalItems] = await Promise.all([
      this.prisma.project.findMany({
        where,
        skip,
        take: itemsPerPage,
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
      }),
      this.prisma.project.count({
        where,
      }),
    ]);

    return new PaginatedProjectsResponseDto(
      projects,
      totalItems,
      currentPage,
      itemsPerPage,
    );
  }

  // Public methods - get all projects without authentication
  async findAllPublic(
    query?: ProjectsQueryDto,
  ): Promise<PaginatedProjectsResponseDto> {
    const { itemsPerPage, currentPage, skip } = this.resolvePagination(query);
    const where = this.buildSearchFilter(query?.search);

    const [projects, totalItems] = await Promise.all([
      this.prisma.project.findMany({
        where,
        skip,
        take: itemsPerPage,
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
      }),
      this.prisma.project.count({ where }),
    ]);

    return new PaginatedProjectsResponseDto(
      projects,
      totalItems,
      currentPage,
      itemsPerPage,
    );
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
