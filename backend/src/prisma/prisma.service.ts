import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

/**
 * PrismaService with connection pooling configuration
 * Connection pooling is configured via DATABASE_URL query parameters
 * Example: postgresql://user:password@host:port/db?connection_limit=10&pool_timeout=20
 */
@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);

  constructor() {
    super({
      log:
        process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
      errorFormat: 'pretty',
    });
  }

  async onModuleInit() {
    await this.$connect();
    this.logger.log('Database connected successfully', 'PrismaService');

    // Log connection pool info if available
    const connectionLimit = process.env.DATABASE_CONNECTION_LIMIT || 'not set';
    this.logger.log(
      `Connection pool limit: ${connectionLimit}`,
      'PrismaService',
    );
  }

  async onModuleDestroy() {
    await this.$disconnect();
    this.logger.log('Database disconnected', 'PrismaService');
  }
}
