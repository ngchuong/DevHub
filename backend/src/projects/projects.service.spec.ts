import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { PrismaService } from '../prisma/prisma.service';
import { CacheService } from '../common/cache/cache.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { VoteDirection } from './dto/vote-project.dto';

describe('ProjectsService', () => {
  let service: ProjectsService;
  let prismaService: jest.Mocked<PrismaService>;
  let cacheService: jest.Mocked<CacheService>;

  const mockPrismaService = {
    project: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    projectVote: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findMany: jest.fn(),
      groupBy: jest.fn(),
    },
  };

  const mockCacheService = {
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
    invalidate: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProjectsService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: CacheService,
          useValue: mockCacheService,
        },
      ],
    }).compile();

    service = module.get<ProjectsService>(ProjectsService);
    prismaService = module.get(PrismaService);
    cacheService = module.get(CacheService);

    // Reset all mocks
    jest.clearAllMocks();
  });

  describe('create', () => {
    const userId = 'user-1';
    const createProjectDto: CreateProjectDto = {
      title: 'Test Project',
      description: 'Test Description',
      techStack: ['React', 'Node.js'],
    };

    it('should create a project successfully', async () => {
      const mockProject = {
        id: 'project-1',
        ...createProjectDto,
        authorId: userId,
        thumbnailUrl: null,
        githubUrl: null,
        demoUrl: null,
        viewCount: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
        author: {
          id: userId,
          username: 'testuser',
          email: 'test@example.com',
        },
        _count: {
          comments: 0,
          bookmarks: 0,
        },
      };

      prismaService.project.create.mockResolvedValue(mockProject as any);
      cacheService.invalidate.mockResolvedValue(undefined);

      const result = await service.create(userId, createProjectDto);

      expect(prismaService.project.create).toHaveBeenCalledWith({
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
      expect(cacheService.invalidate).toHaveBeenCalledWith('projects:public:*');
      expect(result).toBeDefined();
      expect(result.id).toBe(mockProject.id);
    });
  });

  describe('findOnePublic', () => {
    const projectId = 'project-1';

    it('should return project from cache if available', async () => {
      const cachedProject = {
        id: projectId,
        title: 'Cached Project',
        description: 'Description',
        upvoteCount: 10,
        downvoteCount: 2,
        userVote: null,
      };

      cacheService.get.mockResolvedValue(cachedProject);

      const result = await service.findOnePublic(projectId);

      expect(cacheService.get).toHaveBeenCalledWith(`project:${projectId}`);
      expect(result).toBeDefined();
      expect(result.id).toBe(projectId);
    });

    it('should fetch project from database if not cached', async () => {
      const mockProject = {
        id: projectId,
        title: 'Test Project',
        description: 'Description',
        authorId: 'user-1',
        thumbnailUrl: null,
        githubUrl: null,
        demoUrl: null,
        techStack: [],
        viewCount: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
        author: {
          id: 'user-1',
          username: 'testuser',
          email: 'test@example.com',
        },
        _count: {
          comments: 0,
          bookmarks: 0,
        },
      };

      cacheService.get.mockResolvedValue(null);
      prismaService.project.findUnique.mockResolvedValue(mockProject as any);
      prismaService.projectVote.groupBy.mockResolvedValue([]);
      prismaService.projectVote.findMany.mockResolvedValue([]);
      cacheService.set.mockResolvedValue(undefined);

      const result = await service.findOnePublic(projectId);

      expect(prismaService.project.findUnique).toHaveBeenCalledWith({
        where: { id: projectId },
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
      expect(cacheService.set).toHaveBeenCalled();
      expect(result).toBeDefined();
    });

    it('should throw NotFoundException if project not found', async () => {
      cacheService.get.mockResolvedValue(null);
      prismaService.project.findUnique.mockResolvedValue(null);

      await expect(service.findOnePublic(projectId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('voteOnProject', () => {
    const userId = 'user-1';
    const projectId = 'project-1';

    it('should create a new upvote', async () => {
      prismaService.project.findUnique.mockResolvedValue({
        id: projectId,
      } as any);
      prismaService.projectVote.findUnique.mockResolvedValue(null);
      prismaService.projectVote.create.mockResolvedValue({
        id: 'vote-1',
        userId,
        projectId,
        value: 1,
      } as any);
      prismaService.projectVote.groupBy.mockResolvedValue([
        {
          projectId,
          _count: { _all: 1 },
          _sum: { value: 1 },
        },
      ]);
      prismaService.projectVote.findMany.mockResolvedValue([]);
      cacheService.del.mockResolvedValue(undefined);

      const result = await service.voteOnProject(
        userId,
        projectId,
        VoteDirection.UP,
      );

      expect(prismaService.projectVote.create).toHaveBeenCalledWith({
        data: {
          userId,
          projectId,
          value: 1,
        },
      });
      expect(result).toHaveProperty('upvoteCount');
      expect(result).toHaveProperty('downvoteCount');
      expect(result).toHaveProperty('userVote');
    });

    it('should remove vote if same direction', async () => {
      prismaService.project.findUnique.mockResolvedValue({
        id: projectId,
      } as any);
      prismaService.projectVote.findUnique.mockResolvedValue({
        id: 'vote-1',
        userId,
        projectId,
        value: 1,
      } as any);
      prismaService.projectVote.delete.mockResolvedValue({} as any);
      prismaService.projectVote.groupBy.mockResolvedValue([]);
      prismaService.projectVote.findMany.mockResolvedValue([]);
      cacheService.del.mockResolvedValue(undefined);

      const result = await service.voteOnProject(
        userId,
        projectId,
        VoteDirection.UP,
      );

      expect(prismaService.projectVote.delete).toHaveBeenCalled();
      expect(result.userVote).toBeNull();
    });

    it('should throw NotFoundException if project not found', async () => {
      prismaService.project.findUnique.mockResolvedValue(null);

      await expect(
        service.voteOnProject(userId, projectId, VoteDirection.UP),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    const userId = 'user-1';
    const projectId = 'project-1';
    const updateProjectDto: UpdateProjectDto = {
      title: 'Updated Title',
    };

    it('should update project successfully', async () => {
      const existingProject = {
        id: projectId,
        authorId: userId,
        title: 'Old Title',
      };
      const updatedProject = {
        ...existingProject,
        ...updateProjectDto,
      };

      prismaService.project.findUnique.mockResolvedValue(
        existingProject as any,
      );
      prismaService.project.update.mockResolvedValue({
        ...updatedProject,
        author: { id: userId },
        _count: { comments: 0, bookmarks: 0 },
      } as any);
      prismaService.projectVote.groupBy.mockResolvedValue([]);
      prismaService.projectVote.findMany.mockResolvedValue([]);
      cacheService.del.mockResolvedValue(undefined);
      cacheService.invalidate.mockResolvedValue(undefined);

      const result = await service.update(userId, projectId, updateProjectDto);

      expect(prismaService.project.update).toHaveBeenCalled();
      expect(cacheService.del).toHaveBeenCalledWith(`project:${projectId}`);
      expect(result).toBeDefined();
    });

    it('should throw NotFoundException if project not found', async () => {
      prismaService.project.findUnique.mockResolvedValue(null);

      await expect(
        service.update(userId, projectId, updateProjectDto),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException if user is not owner', async () => {
      const existingProject = {
        id: projectId,
        authorId: 'other-user',
      };

      prismaService.project.findUnique.mockResolvedValue(
        existingProject as any,
      );

      await expect(
        service.update(userId, projectId, updateProjectDto),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('remove', () => {
    const userId = 'user-1';
    const projectId = 'project-1';

    it('should delete project successfully', async () => {
      const existingProject = {
        id: projectId,
        authorId: userId,
      };

      prismaService.project.findUnique.mockResolvedValue(
        existingProject as any,
      );
      prismaService.project.delete.mockResolvedValue({} as any);
      cacheService.del.mockResolvedValue(undefined);
      cacheService.invalidate.mockResolvedValue(undefined);

      await service.remove(userId, projectId);

      expect(prismaService.project.delete).toHaveBeenCalledWith({
        where: { id: projectId },
      });
      expect(cacheService.del).toHaveBeenCalledWith(`project:${projectId}`);
      expect(cacheService.invalidate).toHaveBeenCalledWith('projects:public:*');
    });

    it('should throw NotFoundException if project not found', async () => {
      prismaService.project.findUnique.mockResolvedValue(null);

      await expect(service.remove(userId, projectId)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ForbiddenException if user is not owner', async () => {
      const existingProject = {
        id: projectId,
        authorId: 'other-user',
      };

      prismaService.project.findUnique.mockResolvedValue(
        existingProject as any,
      );

      await expect(service.remove(userId, projectId)).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  describe('computeVoteCounts', () => {
    it('should return empty map for empty projectIds', async () => {
      const result = await (service as any).computeVoteCounts([]);

      expect(result).toBeInstanceOf(Map);
      expect(result.size).toBe(0);
    });

    it('should use cached vote counts if available', async () => {
      const projectIds = ['project-1', 'project-2'];
      const cachedCounts = { upvoteCount: 10, downvoteCount: 2 };

      cacheService.get.mockResolvedValue(cachedCounts);

      const result = await (service as any).computeVoteCounts(projectIds);

      expect(cacheService.get).toHaveBeenCalled();
      expect(result.size).toBeGreaterThan(0);
    });

    it('should fetch from database if not cached', async () => {
      const projectIds = ['project-1'];
      const aggregateResult = [
        {
          projectId: 'project-1',
          _count: { _all: 10 },
          _sum: { value: 6 },
        },
      ];

      cacheService.get.mockResolvedValue(null);
      prismaService.projectVote.groupBy.mockResolvedValue(aggregateResult as any);
      cacheService.set.mockResolvedValue(undefined);

      const result = await (service as any).computeVoteCounts(projectIds);

      expect(prismaService.projectVote.groupBy).toHaveBeenCalled();
      expect(result.get('project-1')).toHaveProperty('upvoteCount');
      expect(result.get('project-1')).toHaveProperty('downvoteCount');
    });
  });
});
