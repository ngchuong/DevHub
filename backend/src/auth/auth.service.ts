import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { UserResponseDto } from '../users/dto/user-response.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  generateToken(user: any) {
    const payload = { sub: user.id, email: user.email, username: user.username };
    return {
      access_token: this.jwtService.sign(payload),
      user: new UserResponseDto(user),
    };
  }

  async getCurrentUser(userId: string) {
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

    if (!user) {
      return null;
    }

    // Return user object with id for JWT strategy
    return {
      id: user.id,
      username: user.username,
      email: user.email,
      avatarUrl: user.avatarUrl,
      bio: user.bio,
      location: user.location,
      githubUrl: user.githubUrl,
      linkedinUrl: user.linkedinUrl,
      websiteUrl: user.websiteUrl,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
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

  async generateTokenForOAuthUser(user: any) {
    return this.generateToken(user);
  }
}
