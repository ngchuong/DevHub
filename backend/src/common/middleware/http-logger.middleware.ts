import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { Inject } from '@nestjs/common';
import { Logger } from 'winston';

/**
 * Middleware to log HTTP requests with structured logging
 * Logs request method, URL, status code, response time, and user info
 */
@Injectable()
export class HttpLoggerMiddleware implements NestMiddleware {
  constructor(
    @Inject(WINSTON_MODULE_NEST_PROVIDER) private readonly logger: Logger,
  ) {}

  use(req: Request, res: Response, next: NextFunction) {
    const startTime = Date.now();
    const requestId = req.headers['x-request-id'] || 'unknown';

    // Log request start (optional, only in debug mode)
    if (process.env.LOG_LEVEL === 'debug') {
      this.logger.debug({
        message: `Incoming request: ${req.method} ${req.url}`,
        requestId,
        method: req.method,
        url: req.url,
        ip: req.ip,
        userAgent: req.headers['user-agent'],
        context: 'HttpLogger',
      });
    }

    // Capture response finish
    res.on('finish', () => {
      const duration = Date.now() - startTime;
      const statusCode = res.statusCode;

      const logData = {
        requestId,
        method: req.method,
        url: req.url,
        statusCode,
        duration: `${duration}ms`,
        ip: req.ip,
        userAgent: req.headers['user-agent'],
        userId: (req as any).user?.id,
        context: 'HttpLogger',
      };

      // Log based on status code
      if (statusCode >= 500) {
        this.logger.error({
          message: `${req.method} ${req.url} ${statusCode} - ${duration}ms`,
          ...logData,
        });
      } else if (statusCode >= 400) {
        this.logger.warn({
          message: `${req.method} ${req.url} ${statusCode} - ${duration}ms`,
          ...logData,
        });
      } else {
        this.logger.info({
          message: `${req.method} ${req.url} ${statusCode} - ${duration}ms`,
          ...logData,
        });
      }
    });

    next();
  }
}
