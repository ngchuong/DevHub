import { Test, TestingModule } from '@nestjs/testing';
import { ProjectsService } from '../../src/projects/projects.service';
import { PrismaService } from '../../src/prisma/prisma.service';
import { CacheService } from '../../src/common/cache/cache.service';
import { AppModule } from '../../src/app.module';
import * as bcrypt from 'bcrypt';

/**
 * Integration tests for ProjectsService
 * These tests use a real database connection
 */
describe('ProjectsService Integration', () => {
  let service: ProjectsService;
  let prisma: PrismaService;
  let cacheService: CacheService;
  let module: TestingModule;
  let userId: string;
  let projectId: string;

  beforeAll(async () => {
    module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    service = module.get<ProjectsService>(ProjectsService);
    prisma = module.get<PrismaService>(PrismaService);
    cacheService = module.get<CacheService>(CacheService);

    // Create test user
    const hashedPassword = await bcrypt.hash('testpassword123', 10);
    const user = await prisma.user.create({
      data: {
        username: 'integrationuser',
        email: 'integration@example.com',
        password: hashedPassword,
        provider: 'local',
      },
    });
    userId = user.id;
  });

  afterAll(async () => {
    // Cleanup
    await prisma.projectVote.deleteMany({
      where: { projectId },
    });
    await prisma.project.deleteMany({
      where: { authorId: userId },
    });
    await prisma.user.delete({
      where: { id: userId },
    });
    await prisma.$disconnect();
    await module.close();
  });

  describe('Project CRUD Operations', () => {
    it('should create a project', async () => {
      const createDto = {
        title: 'Integration Test Project',
        description: 'Description for integration test',
        techStack: ['TypeScript', 'NestJS'],
      };

      const project = await service.create(userId, createDto);

      expect(project).toBeDefined();
      expect(project.title).toBe(createDto.title);
      expect(project.techStack).toEqual(createDto.techStack);
      expect(project.upvoteCount).toBe(0);
      expect(project.downvoteCount).toBe(0);
      
      projectId = project.id;
    });

    it('should find project by id', async () => {
      const project = await service.findOnePublic(projectId);

      expect(project).toBeDefined();
      expect(project.id).toBe(projectId);
      expect(project.title).toBe('Integration Test Project');
    });

    it('should update project', async () => {
      const updateDto = {
        title: 'Updated Integration Test Project',
      };

      const updated = await service.update(userId, projectId, updateDto);

      expect(updated.title).toBe(updateDto.title);
    });

    it('should delete project', async () => {
      await service.remove(userId, projectId);

      const project = await prisma.project.findUnique({
        where: { id: projectId },
      });

      expect(project).toBeNull();
    });
  });

  describe('Vote Operations', () => {
    let testProjectId: string;

    beforeAll(async () => {
      // Create a project for voting tests
      const project = await prisma.project.create({
        data: {
          title: 'Vote Test Project',
          description: 'Description',
          authorId: userId,
          techStack: [],
        },
      });
      testProjectId = project.id;
    });

    afterAll(async () => {
      await prisma.projectVote.deleteMany({
        where: { projectId: testProjectId },
      });
      await prisma.project.delete({
        where: { id: testProjectId },
      });
    });

    it('should upvote a project', async () => {
      const result = await service.voteOnProject(
        userId,
        testProjectId,
        'up' as any,
      );

      expect(result.upvoteCount).toBeGreaterThan(0);
      expect(result.userVote).toBe('up');
    });

    it('should change vote from up to down', async () => {
      const result = await service.voteOnProject(
        userId,
        testProjectId,
        'down' as any,
      );

      expect(result.userVote).toBe('down');
    });

    it('should remove vote when voting same direction', async () => {
      // Vote down again should remove the vote
      const result = await service.voteOnProject(
        userId,
        testProjectId,
        'down' as any,
      );

      expect(result.userVote).toBeNull();
    });
  });

  describe('Pagination and Search', () => {
    beforeAll(async () => {
      // Create multiple projects for pagination tests
      await Promise.all([
        prisma.project.create({
          data: {
            title: 'Search Project 1',
            description: 'First project',
            authorId: userId,
            techStack: ['React'],
          },
        }),
        prisma.project.create({
          data: {
            title: 'Search Project 2',
            description: 'Second project',
            authorId: userId,
            techStack: ['Vue'],
          },
        }),
        prisma.project.create({
          data: {
            title: 'Different Project',
            description: 'Third project',
            authorId: userId,
            techStack: ['Angular'],
          },
        }),
      ]);
    });

    it('should return paginated results', async () => {
      const result = await service.findAllPublic({
        currentPage: 1,
        itemsPerPage: 2,
      });

      expect(result.data).toHaveLength(2);
      expect(result.meta.currentPage).toBe(1);
      expect(result.meta.itemsPerPage).toBe(2);
      expect(result.meta.total).toBeGreaterThanOrEqual(2);
    });

    it('should filter by search query', async () => {
      const result = await service.findAllPublic({
        search: 'Search Project',
      });

      expect(result.data.length).toBeGreaterThan(0);
      result.data.forEach((project) => {
        expect(
          project.title.toLowerCase().includes('search project') ||
          project.description.toLowerCase().includes('search project'),
        ).toBe(true);
      });
    });
  });
});
