import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';

@Injectable()
export class AppService {
  constructor(private readonly prisma: PrismaService) {}

  getHello(): string {
    return 'Hello World!';
  }

  async getDatabaseStatus() {
    try {
      const userCount = await this.prisma.user.count();
      return {
        status: 'connected',
        message: 'Database connection successful',
        userCount,
      };
    } catch (error) {
      // Don't expose error details - log internally if needed
      return {
        status: 'error',
        message: 'Database connection failed',
        // Don't expose error.message in production
      };
    }
  }
}
