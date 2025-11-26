import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ProjectResponseDto } from '../projects/dto/project-response.dto';

@Injectable()
export class BookmarksService {
  constructor(private readonly prisma: PrismaService) {}

  async toggleBookmark(userId: string, projectId: string): Promise<{ bookmarked: boolean }> {
    // Check if project exists
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      throw new NotFoundException(`Project with ID ${projectId} not found`);
    }

    // Check if bookmark already exists
    const existingBookmark = await this.prisma.bookmark.findFirst({
      where: {
        userId,
        projectId,
      },
    });

    if (existingBookmark) {
      // Remove bookmark
      await this.prisma.bookmark.delete({
        where: { id: existingBookmark.id },
      });
      return { bookmarked: false };
    } else {
      // Add bookmark
      await this.prisma.bookmark.create({
        data: {
          userId,
          projectId,
        },
      });
      return { bookmarked: true };
    }
  }

  async getUserBookmarks(userId: string): Promise<ProjectResponseDto[]> {
    const bookmarks = await this.prisma.bookmark.findMany({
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

    return bookmarks.map((bookmark) => new ProjectResponseDto(bookmark.project));
  }

  async isBookmarked(userId: string, projectId: string): Promise<boolean> {
    const bookmark = await this.prisma.bookmark.findFirst({
      where: {
        userId,
        projectId,
      },
    });
    return !!bookmark;
  }
}

