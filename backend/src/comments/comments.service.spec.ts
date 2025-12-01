import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { CommentsService } from './comments.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCommentDto } from './dto/create-comment.dto';

describe('CommentsService', () => {
  let service: CommentsService;
  let prismaService: jest.Mocked<PrismaService>;

  const mockPrismaService = {
    comment: {
      findMany: jest.fn(),
      create: jest.fn(),
    },
    project: {
      findUnique: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CommentsService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<CommentsService>(CommentsService);
    prismaService = module.get(PrismaService);

    jest.clearAllMocks();
  });

  describe('getProjectComments', () => {
    const projectId = 'project-1';

    it('should return comments for a project', async () => {
      const mockComments = [
        {
          id: 'comment-1',
          content: 'Great project!',
          projectId,
          authorId: 'user-1',
          createdAt: new Date(),
          author: {
            id: 'user-1',
            username: 'testuser',
            email: 'test@example.com',
          },
        },
      ];

      prismaService.comment.findMany.mockResolvedValue(mockComments as any);

      const result = await service.getProjectComments(projectId);

      expect(prismaService.comment.findMany).toHaveBeenCalledWith({
        where: { projectId },
        include: {
          author: true,
        },
        orderBy: {
          createdAt: 'asc',
        },
      });
      expect(result).toHaveLength(1);
      expect(result[0].content).toBe('Great project!');
    });

    it('should return empty array if no comments', async () => {
      prismaService.comment.findMany.mockResolvedValue([]);

      const result = await service.getProjectComments(projectId);

      expect(result).toHaveLength(0);
    });
  });

  describe('createComment', () => {
    const userId = 'user-1';
    const projectId = 'project-1';
    const createCommentDto: CreateCommentDto = {
      projectId,
      content: 'Nice project!',
    };

    it('should create a comment successfully', async () => {
      const mockProject = {
        id: projectId,
        title: 'Test Project',
      };

      const mockComment = {
        id: 'comment-1',
        content: createCommentDto.content,
        projectId,
        authorId: userId,
        createdAt: new Date(),
        author: {
          id: userId,
          username: 'testuser',
          email: 'test@example.com',
        },
      };

      prismaService.project.findUnique.mockResolvedValue(mockProject as any);
      prismaService.comment.create.mockResolvedValue(mockComment as any);

      const result = await service.createComment(userId, createCommentDto);

      expect(prismaService.project.findUnique).toHaveBeenCalledWith({
        where: { id: projectId },
      });
      expect(prismaService.comment.create).toHaveBeenCalledWith({
        data: {
          content: createCommentDto.content,
          projectId,
          authorId: userId,
        },
        include: {
          author: true,
        },
      });
      expect(result).toBeDefined();
      expect(result.content).toBe(createCommentDto.content);
    });

    it('should throw NotFoundException if project not found', async () => {
      prismaService.project.findUnique.mockResolvedValue(null);

      await expect(
        service.createComment(userId, createCommentDto),
      ).rejects.toThrow(NotFoundException);
      expect(prismaService.comment.create).not.toHaveBeenCalled();
    });
  });
});
