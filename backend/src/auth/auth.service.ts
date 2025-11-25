import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { UserResponseDto } from '../users/dto/user-response.dto';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async validateUser(email: string, password: string) {
    // Find user by email only
    const user = await this.prisma.user.findUnique({
      where: {
        email: email,
      },
    });

    if (!user) {
      return null;
    }

    // OAuth users don't have passwords
    if (!user.password) {
      return null;
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return null;
    }

    // Return user without password
    const { password: _, ...result } = user;
    return result;
  }

  async login(email: string, password: string) {
    const user = await this.validateUser(email, password);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return new UserResponseDto(user);
  }

  async register(registerDto: RegisterDto): Promise<UserResponseDto> {
    // Check if username or email already exists
    const existingUser = await this.prisma.user.findFirst({
      where: {
        OR: [{ username: registerDto.username }, { email: registerDto.email }],
      },
    });

    if (existingUser) {
      if (existingUser.username === registerDto.username) {
        throw new ConflictException('Username already exists');
      }
      if (existingUser.email === registerDto.email) {
        throw new ConflictException('Email already exists');
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(registerDto.password, 10);

    // Create user
    const user = await this.prisma.user.create({
      data: {
        username: registerDto.username,
        email: registerDto.email,
        password: hashedPassword,
        provider: 'local',
        bio: registerDto.bio,
        location: registerDto.location,
      },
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

    return new UserResponseDto(user);
  }

  async getCurrentUser(userId: string): Promise<UserResponseDto | null> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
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

    return user ? new UserResponseDto(user) : null;
  }

  async validateOAuthUser(oauthUser: {
    provider: string;
    providerId: string;
    email: string;
    username: string;
    firstName?: string;
    lastName?: string;
    avatarUrl?: string;
    githubUrl?: string;
    accessToken?: string;
  }) {
    // Try to find existing user by provider and providerId
    let user = await this.prisma.user.findFirst({
      where: {
        provider: oauthUser.provider,
        providerId: oauthUser.providerId,
      },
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

    if (user) {
      // Update avatar if it's different
      if (oauthUser.avatarUrl && user.avatarUrl !== oauthUser.avatarUrl) {
        user = await this.prisma.user.update({
          where: { id: user.id },
          data: { avatarUrl: oauthUser.avatarUrl },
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
      }
      return user;
    }

    // Try to find user by email (might be existing user linking OAuth)
    const existingUser = await this.prisma.user.findUnique({
      where: { email: oauthUser.email },
    });

    if (existingUser) {
      // Link OAuth account to existing user
      user = await this.prisma.user.update({
        where: { id: existingUser.id },
        data: {
          provider: oauthUser.provider,
          providerId: oauthUser.providerId,
          avatarUrl: oauthUser.avatarUrl || existingUser.avatarUrl,
          githubUrl: oauthUser.githubUrl || existingUser.githubUrl,
        },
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
      return user;
    }

    // Generate unique username if it already exists
    let username = oauthUser.username;
    let usernameExists = await this.prisma.user.findUnique({
      where: { username },
    });

    let counter = 1;
    while (usernameExists) {
      username = `${oauthUser.username}_${counter}`;
      usernameExists = await this.prisma.user.findUnique({
        where: { username },
      });
      counter++;
    }

    // Create new user
    user = await this.prisma.user.create({
      data: {
        username,
        email: oauthUser.email,
        provider: oauthUser.provider,
        providerId: oauthUser.providerId,
        avatarUrl: oauthUser.avatarUrl,
        githubUrl: oauthUser.githubUrl,
        bio: oauthUser.firstName && oauthUser.lastName
          ? `${oauthUser.firstName} ${oauthUser.lastName}`
          : null,
      },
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

    return user;
  }
}
