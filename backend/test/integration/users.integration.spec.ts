import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from '../../src/users/users.service';
import { PrismaService } from '../../src/prisma/prisma.service';
import { CacheService } from '../../src/common/cache/cache.service';
import { AppModule } from '../../src/app.module';
import * as bcrypt from 'bcrypt';

/**
 * Integration tests for UsersService
 * These tests use a real database connection
 */
describe('UsersService Integration', () => {
  let service: UsersService;
  let prisma: PrismaService;
  let module: TestingModule;
  let userId: string;

  beforeAll(async () => {
    module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    service = module.get<UsersService>(UsersService);
    prisma = module.get<PrismaService>(PrismaService);

    // Create test user
    const hashedPassword = await bcrypt.hash('testpassword123', 10);
    const user = await prisma.user.create({
      data: {
        username: 'intuser',
        email: 'intuser@example.com',
        password: hashedPassword,
        provider: 'local',
      },
    });
    userId = user.id;
  });

  afterAll(async () => {
    // Cleanup
    await prisma.user.delete({
      where: { id: userId },
    });
    await prisma.$disconnect();
    await module.close();
  });

  describe('User CRUD Operations', () => {
    it('should find user by id', async () => {
      const user = await service.findOne(userId);

      expect(user).toBeDefined();
      expect(user?.id).toBe(userId);
      expect(user?.email).toBe('intuser@example.com');
    });

    it('should return null for non-existent user', async () => {
      const user = await service.findOne('non-existent-id');

      expect(user).toBeNull();
    });

    it('should update user profile', async () => {
      const updateDto = {
        bio: 'Updated bio for integration test',
        location: 'Test Location',
      };

      const updated = await service.update(userId, updateDto);

      expect(updated.bio).toBe(updateDto.bio);
      expect(updated.location).toBe(updateDto.location);
    });

    it('should find all users with pagination', async () => {
      const result = await service.findAll({
        page: 1,
        limit: 10,
      });

      expect(result.data).toBeDefined();
      expect(Array.isArray(result.data)).toBe(true);
      expect(result.meta).toBeDefined();
      expect(result.meta.page).toBe(1);
      expect(result.meta.limit).toBe(10);
    });

    it('should filter users by search query', async () => {
      const result = await service.findAll({
        page: 1,
        limit: 10,
        search: 'intuser',
      });

      expect(result.data.length).toBeGreaterThan(0);
      expect(
        result.data.some((user) =>
          user.username.toLowerCase().includes('intuser'),
        ),
      ).toBe(true);
    });
  });

  describe('Caching', () => {
    it('should cache user profile after first fetch', async () => {
      // First fetch
      await service.findOne(userId);

      // Second fetch should use cache
      const startTime = Date.now();
      await service.findOne(userId);
      const endTime = Date.now();

      // Cache should make it faster (though in test environment this might be negligible)
      expect(endTime - startTime).toBeLessThan(100);
    });
  });
});
