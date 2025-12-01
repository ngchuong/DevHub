import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CacheService } from '../common/cache/cache.service';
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

  // Cache TTLs (in seconds)
  private readonly CACHE_TTL_PROJECT = 3600; // 1 hour
  private readonly CACHE_TTL_VOTE_COUNTS = 300; // 5 minutes
  private readonly CACHE_TTL_POPULAR_PROJECTS = 3600; // 1 hour

  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
  ) {}

  private async computeVoteCounts(projectIds: string[]) {
    if (!projectIds.length) {
      return new Map<string, { upvoteCount: number; downvoteCount: number }>();
    }

    // Try to get from cache first
    const cacheKeys = projectIds.map((id) => `vote:counts:${id}`);
    const cachedCounts: Map<
      string,
      { upvoteCount: number; downvoteCount: number }
    > = new Map();
    const uncachedIds: string[] = [];

    // Check cache for each project
    for (let i = 0; i < projectIds.length; i++) {
      const cached = await this.cache.get<{
        upvoteCount: number;
        downvoteCount: number;
      }>(cacheKeys[i]);
      if (cached) {
        cachedCounts.set(projectIds[i], cached);
      } else {
        uncachedIds.push(projectIds[i]);
      }
    }

    // If all cached, return cached results
    if (uncachedIds.length === 0) {
      return cachedCounts;
    }

    // Fetch uncached vote counts from database
    const aggregates = await this.prisma.projectVote.groupBy({
      by: ['projectId'],
      where: {
        projectId: { in: uncachedIds },
      },
      _count: { _all: true },
      _sum: { value: true },
    });

    // Process and cache results
    aggregates.forEach((aggregate) => {
      const total = aggregate._count._all ?? 0;
      const sum = aggregate._sum.value ?? 0;
      const upvoteCount = Math.max(Math.round((total + sum) / 2), 0);
      const downvoteCount = Math.max(total - upvoteCount, 0);
      const counts = { upvoteCount, downvoteCount };

      cachedCounts.set(aggregate.projectId, counts);
      // Cache individual vote counts (fire and forget)
      void this.cache.set(
        `vote:counts:${aggregate.projectId}`,
        counts,
        this.CACHE_TTL_VOTE_COUNTS,
      );
    });

    // Set cache for projects with no votes (0 counts)
    uncachedIds.forEach((projectId) => {
      if (!cachedCounts.has(projectId)) {
        const zeroCounts = { upvoteCount: 0, downvoteCount: 0 };
        cachedCounts.set(projectId, zeroCounts);
        // Cache zero counts (fire and forget)
        void this.cache.set(
          `vote:counts:${projectId}`,
          zeroCounts,
          this.CACHE_TTL_VOTE_COUNTS,
        );
      }
    });

    return cachedCounts;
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

    // Invalidate public projects cache
    await this.cache.invalidate('projects:public:*');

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
    const searchQuery = query?.search || '';

    // Build cache key based on query params
    // Only cache if no search query (popular projects)
    const cacheKey = searchQuery
      ? null
      : `projects:public:page:${currentPage}:limit:${itemsPerPage}`;

    // Try cache for popular projects (no search)
    if (cacheKey) {
      const cached =
        await this.cache.get<PaginatedProjectsResponseDto>(cacheKey);
      if (cached) {
        // Still need to enrich with user votes if authenticated
        if (currentUserId && cached.data.length > 0) {
          const projectIds = cached.data.map((p) => p.id);
          const userVotesMap = await this.fetchUserVotes(
            projectIds,
            currentUserId,
          );
          cached.data = cached.data.map((project) => ({
            ...project,
            userVote: userVotesMap.get(project.id) ?? null,
          }));
        }
        return cached;
      }
    }

    const where = this.buildSearchFilter(searchQuery);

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

    const result = new PaginatedProjectsResponseDto(
      projectsWithVotes,
      totalItems,
      currentPage,
      itemsPerPage,
    );

    // Cache popular projects (no search)
    if (cacheKey) {
      await this.cache.set(cacheKey, result, this.CACHE_TTL_POPULAR_PROJECTS);
    }

    return result;
  }

  async findOnePublic(
    id: string,
    currentUserId?: string,
  ): Promise<ProjectResponseDto> {
    // Try cache first
    const cacheKey = `project:${id}`;
    const cached = await this.cache.get<any>(cacheKey);

    if (cached) {
      // Still need to enrich with user vote if authenticated
      if (currentUserId) {
        const userVotesMap = await this.fetchUserVotes([id], currentUserId);
        cached.userVote = userVotesMap.get(id) ?? null;
      }
      return new ProjectResponseDto(cached);
    }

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

    const result = new ProjectResponseDto(projectWithVotes);

    // Cache project (without user vote as it's user-specific)
    const cacheData = { ...projectWithVotes };
    if (currentUserId) {
      delete cacheData.userVote; // Don't cache user-specific data
    }
    await this.cache.set(cacheKey, cacheData, this.CACHE_TTL_PROJECT);

    return result;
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

    // Invalidate cache for this project and public projects list
    await this.cache.del(`project:${id}`);
    await this.cache.invalidate('projects:public:*');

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

    // Invalidate vote counts cache and project cache
    await this.cache.del(`vote:counts:${projectId}`);
    await this.cache.del(`project:${projectId}`);
    await this.cache.invalidate('projects:public:*');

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

    // Invalidate all related caches
    await this.cache.del(`project:${id}`);
    await this.cache.del(`vote:counts:${id}`);
    await this.cache.invalidate('projects:public:*');
  }
}
