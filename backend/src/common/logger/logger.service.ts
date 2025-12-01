import { Injectable, LoggerService } from '@nestjs/common';
import { WinstonLogger } from 'nest-winston';

/**
 * Custom logger service that wraps Winston logger
 * This provides a consistent interface for logging throughout the application
 */
@Injectable()
export class AppLogger implements LoggerService {
  constructor(private readonly winston: WinstonLogger) {}

  log(message: any, context?: string): void {
    this.winston.log(message, context);
  }

  error(message: any, trace?: string, context?: string): void {
    this.winston.error(message, trace, context);
  }

  warn(message: any, context?: string): void {
    this.winston.warn(message, context);
  }

  debug(message: any, context?: string): void {
    this.winston.debug(message, context);
  }

  verbose(message: any, context?: string): void {
    this.winston.verbose(message, context);
  }

  /**
   * Log HTTP request with metadata
   */
  logHttpRequest(
    method: string,
    url: string,
    statusCode: number,
    duration: number,
    userId?: string,
  ): void {
    this.winston.log({
      level: 'info',
      message: `${method} ${url} ${statusCode}`,
      context: 'HTTP',
      method,
      url,
      statusCode,
      duration,
      userId,
    });
  }

  /**
   * Log database query
   */
  logDatabaseQuery(query: string, duration?: number, error?: string): void {
    if (error) {
      this.winston.error({
        message: 'Database query failed',
        query,
        duration,
        error,
        context: 'Database',
      });
    } else {
      this.winston.debug({
        message: 'Database query executed',
        query,
        duration,
        context: 'Database',
      });
    }
  }
}
