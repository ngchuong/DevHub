import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { PrismaService } from '../prisma/prisma.service';
import { CacheService } from '../common/cache/cache.service';
import { GetUsersQueryDto } from './dto/get-users-query.dto';
import { UpdateUserDto } from './dto/update-user.dto';

describe('UsersService', () => {
  let service: UsersService;
  let prismaService: jest.Mocked<PrismaService>;
  let cacheService: jest.Mocked<CacheService>;

  const mockPrismaService = {
    user: {
      findMany: jest.fn(),
      count: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  };

  const mockCacheService = {
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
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

    service = module.get<UsersService>(UsersService);
    prismaService = module.get(PrismaService);
    cacheService = module.get(CacheService);

    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('should return paginated users', async () => {
      const query: GetUsersQueryDto = {
        page: 1,
        limit: 10,
      };

      const mockUsers = [
        {
          id: 'user-1',
          username: 'user1',
          email: 'user1@example.com',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      prismaService.user.count.mockResolvedValue(1);
      prismaService.user.findMany.mockResolvedValue(mockUsers as any);

      const result = await service.findAll(query);

      expect(prismaService.user.count).toHaveBeenCalled();
      expect(prismaService.user.findMany).toHaveBeenCalledWith({
        where: {},
        skip: 0,
        take: 10,
        orderBy: { createdAt: 'desc' },
        select: expect.any(Object),
      });
      expect(result.data).toHaveLength(1);
      expect(result.meta.total).toBe(1);
      expect(result.meta.page).toBe(1);
      expect(result.meta.limit).toBe(10);
    });

    it('should filter users by search query', async () => {
      const query: GetUsersQueryDto = {
        page: 1,
        limit: 10,
        search: 'test',
      };

      prismaService.user.count.mockResolvedValue(1);
      prismaService.user.findMany.mockResolvedValue([]);

      await service.findAll(query);

      expect(prismaService.user.findMany).toHaveBeenCalledWith({
        where: {
          OR: [
            { username: { contains: 'test', mode: 'insensitive' } },
            { email: { contains: 'test', mode: 'insensitive' } },
            { bio: { contains: 'test', mode: 'insensitive' } },
          ],
        },
        skip: 0,
        take: 10,
        orderBy: { createdAt: 'desc' },
        select: expect.any(Object),
      });
    });

    it('should calculate skip correctly for pagination', async () => {
      const query: GetUsersQueryDto = {
        page: 2,
        limit: 10,
      };

      prismaService.user.count.mockResolvedValue(25);
      prismaService.user.findMany.mockResolvedValue([]);

      await service.findAll(query);

      expect(prismaService.user.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          skip: 10, // (page - 1) * limit = (2 - 1) * 10
          take: 10,
        }),
      );
    });
  });

  describe('findOne', () => {
    const userId = 'user-1';

    it('should return user from cache if available', async () => {
      const cachedUser = {
        id: userId,
        username: 'testuser',
        email: 'test@example.com',
      };

      cacheService.get.mockResolvedValue(cachedUser);

      const result = await service.findOne(userId);

      expect(cacheService.get).toHaveBeenCalledWith(`user:${userId}`);
      expect(prismaService.user.findUnique).not.toHaveBeenCalled();
      expect(result).toBeDefined();
      expect(result?.id).toBe(userId);
    });

    it('should fetch user from database if not cached', async () => {
      const mockUser = {
        id: userId,
        username: 'testuser',
        email: 'test@example.com',
        avatarUrl: null,
        bio: null,
        location: null,
        githubUrl: null,
        linkedinUrl: null,
        websiteUrl: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      cacheService.get.mockResolvedValue(null);
      prismaService.user.findUnique.mockResolvedValue(mockUser as any);
      cacheService.set.mockResolvedValue(undefined);

      const result = await service.findOne(userId);

      expect(prismaService.user.findUnique).toHaveBeenCalledWith({
        where: { id: userId },
        select: expect.any(Object),
      });
      expect(cacheService.set).toHaveBeenCalledWith(
        `user:${userId}`,
        mockUser,
        900,
      );
      expect(result).toBeDefined();
      expect(result?.id).toBe(userId);
    });

    it('should return null if user not found', async () => {
      cacheService.get.mockResolvedValue(null);
      prismaService.user.findUnique.mockResolvedValue(null);

      const result = await service.findOne(userId);

      expect(result).toBeNull();
    });
  });

  describe('update', () => {
    const userId = 'user-1';
    const updateUserDto: UpdateUserDto = {
      bio: 'Updated bio',
    };

    it('should update user successfully', async () => {
      const updatedUser = {
        id: userId,
        username: 'testuser',
        email: 'test@example.com',
        bio: 'Updated bio',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      prismaService.user.update.mockResolvedValue(updatedUser as any);
      cacheService.del.mockResolvedValue(undefined);

      const result = await service.update(userId, updateUserDto);

      expect(prismaService.user.update).toHaveBeenCalledWith({
        where: { id: userId },
        data: updateUserDto,
      });
      expect(cacheService.del).toHaveBeenCalledWith(`user:${userId}`);
      expect(result).toBeDefined();
      expect(result.bio).toBe('Updated bio');
    });
  });
});
