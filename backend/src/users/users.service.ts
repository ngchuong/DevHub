import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CacheService } from '../common/cache/cache.service';
import { UserResponseDto } from './dto/user-response.dto';
import { GetUsersQueryDto } from './dto/get-users-query.dto';
import { PaginatedResponseDto } from './dto/paginated-response.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  private readonly CACHE_TTL_USER = 900; // 15 minutes

  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
  ) {}

  async findAll(
    query: GetUsersQueryDto,
  ): Promise<PaginatedResponseDto<UserResponseDto>> {
    const { page = 1, limit = 10, search } = query;
    const skip = (page - 1) * limit;

    // Build where clause for search
    const where = search
      ? {
          OR: [
            { username: { contains: search, mode: 'insensitive' as const } },
            { email: { contains: search, mode: 'insensitive' as const } },
            { bio: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : {};

    // Get total count and users
    const [total, users] = await Promise.all([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          username: true,
          email: true,
          avatarUrl: true,
          bio: true,
          location: true,
          githubUrl: true,
          linkedinUrl: true,
          websiteUrl: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
    ]);

    // Convert to DTOs
    const userDtos = users.map((user) => new UserResponseDto(user));

    return new PaginatedResponseDto(userDtos, total, page, limit);
  }

  async findOne(id: string): Promise<UserResponseDto | null> {
    // Try cache first
    const cacheKey = `user:${id}`;
    const cached = await this.cache.get<any>(cacheKey);
    if (cached) {
      return new UserResponseDto(cached);
    }

    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        username: true,
        email: true,
        avatarUrl: true,
        bio: true,
        location: true,
        githubUrl: true,
        linkedinUrl: true,
        websiteUrl: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      return null;
    }

    const userDto = new UserResponseDto(user);
    
    // Cache user profile
    await this.cache.set(cacheKey, user, this.CACHE_TTL_USER);

    return userDto;
  }

  async update(userId: string, updateUserDto: UpdateUserDto): Promise<UserResponseDto> {
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: updateUserDto,
    });

    // Invalidate user cache
    await this.cache.del(`user:${userId}`);

    return new UserResponseDto(user);
  }
}
