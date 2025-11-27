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
import { VoteDirection } from './dto/vote-project.dto';

@Injectable()
export class ProjectsService {
  private readonly DEFAULT_ITEMS_PER_PAGE = 20;
  private readonly MAX_ITEMS_PER_PAGE = 50;

  constructor(private readonly prisma: PrismaService) {}

  private async computeVoteCounts(projectIds: string[]) {
    if (!projectIds.length) {
      return new Map<
        string,
        { upvoteCount: number; downvoteCount: number }
      >();
    }

    const aggregates = await this.prisma.projectVote.groupBy({
      by: ['projectId'],
      where: {
        projectId: { in: projectIds },
      },
      _count: { _all: true },
      _sum: { value: true },
    });

    const map = new Map<
      string,
      { upvoteCount: number; downvoteCount: number }
    >();

    aggregates.forEach((aggregate) => {
      const total = aggregate._count._all ?? 0;
      const sum = aggregate._sum.value ?? 0;
      const upvoteCount = Math.max(Math.round((total + sum) / 2), 0);
      const downvoteCount = Math.max(total - upvoteCount, 0);
      map.set(aggregate.projectId, { upvoteCount, downvoteCount });
    });

    return map;
  }

  private async fetchUserVotes(
    projectIds: string[],
    userId?: string,
  ): Promise<Map<string, 'up' | 'down'>> {
    const map = new Map<string, 'up' | 'down'>();

    if (!userId || projectIds.length === 0) {
      return map;
    }

    const votes = await this.prisma.projectVote.findMany({
      where: {
        userId,
        projectId: { in: projectIds },
      },
      select: {
        projectId: true,
        value: true,
      },
    });

    votes.forEach((vote) => {
      map.set(vote.projectId, vote.value === 1 ? 'up' : 'down');
    });

    return map;
  }

  private async enrichProjectsWithVotes(
    projects: any[],
    userId?: string,
  ): Promise<any[]> {
    if (!projects.length) {
      return projects.map((project) => ({
        ...project,
        upvoteCount: 0,
        downvoteCount: 0,
        userVote: null,
      }));
    }

    const projectIds = projects.map((project) => project.id);
    const voteCountsMap = await this.computeVoteCounts(projectIds);
    const userVotesMap = await this.fetchUserVotes(projectIds, userId);

    return projects.map((project) => {
      const stats = voteCountsMap.get(project.id) ?? {
        upvoteCount: 0,
        downvoteCount: 0,
      };
      const userVote = userVotesMap.get(project.id) ?? null;
      return {
        ...project,
        upvoteCount: stats.upvoteCount,
        downvoteCount: stats.downvoteCount,
        userVote,
      };
    });
  }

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

    return new ProjectResponseDto({
      ...project,
      upvoteCount: 0,
      downvoteCount: 0,
      userVote: null,
    });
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

    const projectsWithVotes = await this.enrichProjectsWithVotes(
      projects,
      userId,
    );

    return new PaginatedProjectsResponseDto(
      projectsWithVotes,
      totalItems,
      currentPage,
      itemsPerPage,
    );
  }

  // Public methods - get all projects without authentication
  async findAllPublic(
    query?: ProjectsQueryDto,
    currentUserId?: string,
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

    const projectsWithVotes = await this.enrichProjectsWithVotes(
      projects,
      currentUserId,
    );

    return new PaginatedProjectsResponseDto(
      projectsWithVotes,
      totalItems,
      currentPage,
      itemsPerPage,
    );
  }

  async findOnePublic(
    id: string,
    currentUserId?: string,
  ): Promise<ProjectResponseDto> {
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

    const [projectWithVotes] = await this.enrichProjectsWithVotes(
      [project],
      currentUserId,
    );

    return new ProjectResponseDto(projectWithVotes);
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

    const [projectWithVotes] = await this.enrichProjectsWithVotes(
      [project],
      userId,
    );

    return new ProjectResponseDto(projectWithVotes);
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

    const [projectWithVotes] = await this.enrichProjectsWithVotes(
      [project],
      userId,
    );

    return new ProjectResponseDto(projectWithVotes);
  }

  async voteOnProject(
    userId: string,
    projectId: string,
    direction: VoteDirection,
  ): Promise<{
    upvoteCount: number;
    downvoteCount: number;
    userVote: 'up' | 'down' | null;
  }> {
    const projectExists = await this.prisma.project.findUnique({
      where: { id: projectId },
      select: { id: true },
    });

    if (!projectExists) {
      throw new NotFoundException(`Project with ID ${projectId} not found`);
    }

    const voteValue = direction === VoteDirection.UP ? 1 : -1;

    const existingVote = await this.prisma.projectVote.findUnique({
      where: {
        userId_projectId: {
          userId,
          projectId,
        },
      },
    });

    if (!existingVote) {
      await this.prisma.projectVote.create({
        data: {
          userId,
          projectId,
          value: voteValue,
        },
      });
    } else if (existingVote.value === voteValue) {
      await this.prisma.projectVote.delete({
        where: {
          userId_projectId: {
            userId,
            projectId,
          },
        },
      });
    } else {
      await this.prisma.projectVote.update({
        where: {
          userId_projectId: {
            userId,
            projectId,
          },
        },
        data: {
          value: voteValue,
        },
      });
    }

    const voteCountsMap = await this.computeVoteCounts([projectId]);
    const userVotesMap = await this.fetchUserVotes([projectId], userId);
    const stats = voteCountsMap.get(projectId) ?? {
      upvoteCount: 0,
      downvoteCount: 0,
    };
    const userVote = userVotesMap.get(projectId) ?? null;

    return {
      upvoteCount: stats.upvoteCount,
      downvoteCount: stats.downvoteCount,
      userVote,
    };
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
