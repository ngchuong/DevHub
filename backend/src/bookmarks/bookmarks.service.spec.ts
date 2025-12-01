import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { BookmarksService } from './bookmarks.service';
import { PrismaService } from '../prisma/prisma.service';

describe('BookmarksService', () => {
  let service: BookmarksService;
  let prismaService: jest.Mocked<PrismaService>;

  const mockPrismaService = {
    bookmark: {
      findFirst: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
    },
    project: {
      findUnique: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BookmarksService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<BookmarksService>(BookmarksService);
    prismaService = module.get(PrismaService);

    jest.clearAllMocks();
  });

  describe('toggleBookmark', () => {
    const userId = 'user-1';
    const projectId = 'project-1';

    it('should add bookmark if not exists', async () => {
      const mockProject = {
        id: projectId,
        title: 'Test Project',
      };

      prismaService.project.findUnique.mockResolvedValue(mockProject as any);
      prismaService.bookmark.findFirst.mockResolvedValue(null);
      prismaService.bookmark.create.mockResolvedValue({
        id: 'bookmark-1',
        userId,
        projectId,
      } as any);

      const result = await service.toggleBookmark(userId, projectId);

      expect(prismaService.project.findUnique).toHaveBeenCalledWith({
        where: { id: projectId },
      });
      expect(prismaService.bookmark.findFirst).toHaveBeenCalledWith({
        where: {
          userId,
          projectId,
        },
      });
      expect(prismaService.bookmark.create).toHaveBeenCalledWith({
        data: {
          userId,
          projectId,
        },
      });
      expect(result).toEqual({ bookmarked: true });
    });

    it('should remove bookmark if exists', async () => {
      const mockProject = {
        id: projectId,
        title: 'Test Project',
      };

      const existingBookmark = {
        id: 'bookmark-1',
        userId,
        projectId,
      };

      prismaService.project.findUnique.mockResolvedValue(mockProject as any);
      prismaService.bookmark.findFirst.mockResolvedValue(
        existingBookmark as any,
      );
      prismaService.bookmark.delete.mockResolvedValue({} as any);

      const result = await service.toggleBookmark(userId, projectId);

      expect(prismaService.bookmark.delete).toHaveBeenCalledWith({
        where: { id: existingBookmark.id },
      });
      expect(result).toEqual({ bookmarked: false });
    });

    it('should throw NotFoundException if project not found', async () => {
      prismaService.project.findUnique.mockResolvedValue(null);

      await expect(
        service.toggleBookmark(userId, projectId),
      ).rejects.toThrow(NotFoundException);
      expect(prismaService.bookmark.findFirst).not.toHaveBeenCalled();
    });
  });

  describe('getUserBookmarks', () => {
    const userId = 'user-1';

    it('should return user bookmarks', async () => {
      const mockBookmarks = [
        {
          id: 'bookmark-1',
          userId,
          projectId: 'project-1',
          createdAt: new Date(),
          project: {
            id: 'project-1',
            title: 'Test Project',
            description: 'Description',
            authorId: 'user-2',
            thumbnailUrl: null,
            githubUrl: null,
            demoUrl: null,
            techStack: [],
            viewCount: 0,
            createdAt: new Date(),
            updatedAt: new Date(),
            author: {
              id: 'user-2',
              username: 'author',
              email: 'author@example.com',
            },
            _count: {
              comments: 0,
              bookmarks: 1,
            },
          },
        },
      ];

      prismaService.bookmark.findMany.mockResolvedValue(mockBookmarks as any);

      const result = await service.getUserBookmarks(userId);

      expect(prismaService.bookmark.findMany).toHaveBeenCalledWith({
        where: { userId },
        include: {
          project: {
            include: {
              author: true,
              _count: {
                select: {
                  comments: true,
                  bookmarks: true,
                },
              },
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('project-1');
    });

    it('should return empty array if no bookmarks', async () => {
      prismaService.bookmark.findMany.mockResolvedValue([]);

      const result = await service.getUserBookmarks(userId);

      expect(result).toHaveLength(0);
    });
  });

  describe('isBookmarked', () => {
    const userId = 'user-1';
    const projectId = 'project-1';

    it('should return true if bookmarked', async () => {
      const mockBookmark = {
        id: 'bookmark-1',
        userId,
        projectId,
      };

      prismaService.bookmark.findFirst.mockResolvedValue(mockBookmark as any);

      const result = await service.isBookmarked(userId, projectId);

      expect(prismaService.bookmark.findFirst).toHaveBeenCalledWith({
        where: {
          userId,
          projectId,
        },
      });
      expect(result).toBe(true);
    });

    it('should return false if not bookmarked', async () => {
      prismaService.bookmark.findFirst.mockResolvedValue(null);

      const result = await service.isBookmarked(userId, projectId);

      expect(result).toBe(false);
    });
  });
});
