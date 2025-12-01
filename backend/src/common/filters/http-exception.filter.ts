import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { Inject } from '@nestjs/common';
import { Logger } from 'winston';

@Catch()
@Injectable()
export class HttpExceptionFilter implements ExceptionFilter {
  constructor(
    @Inject(WINSTON_MODULE_NEST_PROVIDER) private readonly logger: Logger,
  ) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    // Get request ID from headers
    const requestId = request.headers['x-request-id'] || 'unknown';

    // Extract message safely
    let message: string | object = 'Internal server error';
    if (exception instanceof HttpException) {
      const exceptionResponse = exception.getResponse();
      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (
        typeof exceptionResponse === 'object' &&
        exceptionResponse !== null &&
        'message' in exceptionResponse
      ) {
        message = (exceptionResponse as { message: string | object }).message;
      } else {
        message = 'An error occurred';
      }
    }

    // Build log metadata
    const logMetadata = {
      requestId,
      method: request.method,
      url: request.url,
      statusCode: status,
      userId: (request as any).user?.id,
      ip: request.ip,
      userAgent: request.headers['user-agent'],
    };

    // Log internal errors but don't expose details to client
    if (status === HttpStatus.INTERNAL_SERVER_ERROR) {
      const errorMessage = exception instanceof Error ? exception.message : 'Unknown error';
      const stack = exception instanceof Error ? exception.stack : undefined;

      this.logger.error({
        message: `Internal Server Error: ${errorMessage}`,
        ...logMetadata,
        error: errorMessage,
        stack,
        context: 'HttpExceptionFilter',
      });
      // Don't expose internal error details to client
      message = 'Internal server error';
    } else {
      this.logger.warn({
        message: `HTTP ${status}: ${typeof message === 'string' ? message : JSON.stringify(message)}`,
        ...logMetadata,
        context: 'HttpExceptionFilter',
      });
    }

    response.status(status).json({
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      message,
      requestId,
    });
  }
}
