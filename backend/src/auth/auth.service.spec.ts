import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';

describe('AuthService', () => {
  let service: AuthService;
  let prismaService: jest.Mocked<PrismaService>;
  let jwtService: jest.Mocked<JwtService>;

  const mockPrismaService = {
    user: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
  };

  const mockJwtService = {
    sign: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    prismaService = module.get(PrismaService);
    jwtService = module.get(JwtService);

    jest.clearAllMocks();
  });

  describe('generateToken', () => {
    it('should generate token and return user data', () => {
      const mockUser = {
        id: 'user-1',
        email: 'test@example.com',
        username: 'testuser',
      };

      jwtService.sign.mockReturnValue('mock-jwt-token');

      const result = service.generateToken(mockUser);

      expect(jwtService.sign).toHaveBeenCalledWith({
        sub: mockUser.id,
        email: mockUser.email,
        username: mockUser.username,
      });
      expect(result).toHaveProperty('access_token', 'mock-jwt-token');
      expect(result).toHaveProperty('user');
    });
  });

  describe('getCurrentUser', () => {
    const userId = 'user-1';

    it('should return user if found', async () => {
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

      prismaService.user.findUnique.mockResolvedValue(mockUser as any);

      const result = await service.getCurrentUser(userId);

      expect(prismaService.user.findUnique).toHaveBeenCalledWith({
        where: { id: userId },
        select: expect.any(Object),
      });
      expect(result).toBeDefined();
      expect(result?.id).toBe(userId);
    });

    it('should return null if user not found', async () => {
      prismaService.user.findUnique.mockResolvedValue(null);

      const result = await service.getCurrentUser(userId);

      expect(result).toBeNull();
    });
  });

  describe('validateOAuthUser', () => {
    const oauthUser = {
      provider: 'google',
      providerId: 'google-123',
      email: 'test@example.com',
      username: 'testuser',
      avatarUrl: 'https://example.com/avatar.jpg',
    };

    it('should return existing user if found by provider', async () => {
      const existingUser = {
        id: 'user-1',
        username: 'testuser',
        email: 'test@example.com',
        avatarUrl: 'https://example.com/avatar-old.jpg',
        bio: null,
        location: null,
        githubUrl: null,
        linkedinUrl: null,
        websiteUrl: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      prismaService.user.findFirst.mockResolvedValue(existingUser as any);
      prismaService.user.update.mockResolvedValue({
        ...existingUser,
        avatarUrl: oauthUser.avatarUrl,
      } as any);

      const result = await service.validateOAuthUser(oauthUser);

      expect(prismaService.user.findFirst).toHaveBeenCalledWith({
        where: {
          provider: oauthUser.provider,
          providerId: oauthUser.providerId,
        },
        select: expect.any(Object),
      });
      expect(prismaService.user.update).toHaveBeenCalled();
      expect(result).toBeDefined();
    });

    it('should link OAuth to existing user by email', async () => {
      const existingUser = {
        id: 'user-1',
        username: 'testuser',
        email: 'test@example.com',
      };

      prismaService.user.findFirst.mockResolvedValue(null);
      prismaService.user.findUnique.mockResolvedValue(existingUser as any);
      prismaService.user.update.mockResolvedValue({
        ...existingUser,
        provider: oauthUser.provider,
        providerId: oauthUser.providerId,
        avatarUrl: oauthUser.avatarUrl,
      } as any);

      const result = await service.validateOAuthUser(oauthUser);

      expect(prismaService.user.findUnique).toHaveBeenCalledWith({
        where: { email: oauthUser.email },
      });
      expect(prismaService.user.update).toHaveBeenCalled();
      expect(result).toBeDefined();
    });

    it('should create new user if not exists', async () => {
      const newUser = {
        id: 'user-1',
        username: 'testuser',
        email: 'test@example.com',
        provider: 'google',
        providerId: 'google-123',
        avatarUrl: 'https://example.com/avatar.jpg',
        bio: null,
        location: null,
        githubUrl: null,
        linkedinUrl: null,
        websiteUrl: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      prismaService.user.findFirst.mockResolvedValue(null);
      prismaService.user.findUnique.mockResolvedValue(null);
      prismaService.user.create.mockResolvedValue(newUser as any);

      const result = await service.validateOAuthUser(oauthUser);

      expect(prismaService.user.create).toHaveBeenCalled();
      expect(result).toBeDefined();
      expect(result.id).toBe(newUser.id);
    });

    it('should generate unique username if exists', async () => {
      prismaService.user.findFirst.mockResolvedValue(null);
      prismaService.user.findUnique
        .mockResolvedValueOnce(null) // Email check
        .mockResolvedValueOnce({ id: 'user-1' } as any) // Username exists
        .mockResolvedValueOnce(null); // Username_1 doesn't exist

      prismaService.user.create.mockResolvedValue({
        id: 'user-2',
        username: 'testuser_1',
        email: 'test@example.com',
      } as any);

      const result = await service.validateOAuthUser(oauthUser);

      expect(prismaService.user.findUnique).toHaveBeenCalledTimes(3);
      expect(prismaService.user.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            username: 'testuser_1',
          }),
        }),
      );
      expect(result).toBeDefined();
    });
  });
});
