# Logging Documentation

DevHub backend sử dụng **Winston** cho structured logging với các tính năng:

- ✅ Structured JSON logging
- ✅ Console logging với colors (development)
- ✅ File logging (error.log, combined.log)
- ✅ Request ID tracking
- ✅ HTTP request logging
- ✅ Error tracking với stack traces
- ✅ Log rotation (max 5-10MB per file)

## Cấu trúc

```
backend/src/common/logger/
├── winston.config.ts      # Winston configuration
├── logger.module.ts       # NestJS logger module (global)
└── logger.service.ts      # Custom logger service (optional)

backend/src/common/middleware/
├── request-id.middleware.ts    # Adds request ID to requests
└── http-logger.middleware.ts   # Logs all HTTP requests
```

## Log Levels

- `error`: Errors that require immediate attention
- `warn`: Warning messages
- `info`: Informational messages (default in production)
- `debug`: Debug messages (default in development)
- `verbose`: Verbose messages

## Environment Variables

```env
# Log level (error, warn, info, debug, verbose)
LOG_LEVEL=info

# Enable file logging (true/false, default: true in production)
LOG_TO_FILE=true

# Node environment
NODE_ENV=production
```

## Cách sử dụng

### 1. Sử dụng NestJS Logger (đơn giản nhất)

Sau khi setup Winston, NestJS Logger sẽ tự động sử dụng Winston:

```typescript
import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class MyService {
  private readonly logger = new Logger(MyService.name);

  doSomething() {
    this.logger.log('Doing something...');
    this.logger.error('Error occurred', stack);
    this.logger.warn('Warning message');
    this.logger.debug('Debug message');
  }
}
```

### 2. Sử dụng Winston trực tiếp

```typescript
import { Injectable, Inject } from '@nestjs/common';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';

@Injectable()
export class MyService {
  constructor(
    @Inject(WINSTON_MODULE_NEST_PROVIDER) private readonly logger: Logger,
  ) {}

  doSomething() {
    this.logger.info({
      message: 'Doing something...',
      userId: '123',
      action: 'doSomething',
      context: 'MyService',
    });
  }
}
```

### 3. Sử dụng AppLogger service

```typescript
import { Injectable } from '@nestjs/common';
import { AppLogger } from '../common/logger/logger.service';

@Injectable()
export class MyService {
  constructor(private readonly logger: AppLogger) {}

  doSomething() {
    this.logger.log('Doing something...', 'MyService');
    this.logger.logHttpRequest('GET', '/api/users', 200, 150, 'user123');
  }
}
```

## Log Files

Logs được lưu trong thư mục `logs/`:

- `logs/error.log` - Chỉ log errors (max 5MB, giữ 5 files)
- `logs/combined.log` - Tất cả logs (production only, max 5MB, giữ 10 files)
- `logs/exceptions.log` - Uncaught exceptions (max 5MB, giữ 5 files)
- `logs/rejections.log` - Unhandled promise rejections (max 5MB, giữ 5 files)

**Note**: Thư mục `logs/` đã được thêm vào `.gitignore`

## Request ID Tracking

Mọi request đều được gán một unique request ID:
- Header: `X-Request-ID`
- Tự động được thêm vào mọi log entries
- Giúp trace requests qua toàn bộ application

Ví dụ log:

```json
{
  "level": "info",
  "message": "GET /api/posts 200 - 45ms",
  "requestId": "550e8400-e29b-41d4-a716-446655440000",
  "method": "GET",
  "url": "/api/posts",
  "statusCode": 200,
  "duration": "45ms",
  "ip": "127.0.0.1",
  "timestamp": "2024-01-15 10:30:00",
  "context": "HttpLogger"
}
```

## HTTP Request Logging

HTTP requests được log tự động với:
- Method, URL, status code
- Response time
- Request ID
- User ID (nếu authenticated)
- IP address
- User agent

### Log levels cho HTTP requests:
- `error`: Status >= 500
- `warn`: Status >= 400
- `info`: Status < 400

## Error Logging

Errors được log với đầy đủ thông tin:

```typescript
// Automatic error logging in HttpExceptionFilter
this.logger.error({
  message: 'Internal Server Error: Database connection failed',
  requestId: '550e8400-e29b-41d4-a716-446655440000',
  method: 'POST',
  url: '/api/projects',
  statusCode: 500,
  error: 'Database connection failed',
  stack: 'Error: Database connection failed\n    at ...',
  context: 'HttpExceptionFilter',
});
```

## Production Best Practices

1. **Log Level**: Set `LOG_LEVEL=info` trong production
2. **File Logging**: Enable với `LOG_TO_FILE=true`
3. **Log Rotation**: Đã được config tự động (5MB max, giữ 5-10 files)
4. **Sensitive Data**: Không log passwords, tokens, credit cards
5. **Structured Logs**: Sử dụng JSON format để dễ parse
6. **Log Aggregation**: Có thể tích hợp với ELK, Datadog, CloudWatch

## Tích hợp với Log Aggregation Services

### CloudWatch (AWS)

```bash
# Install CloudWatch Logs agent
# Configure log files
# Logs sẽ tự động được gửi lên CloudWatch
```

### ELK Stack

```bash
# Use Filebeat để ship logs từ logs/ directory
# Logs đã ở JSON format, sẵn sàng để parse
```

### Datadog

```bash
# Install Datadog agent
# Configure log collection từ logs/ directory
# Logs sẽ được index và searchable
```

## Ví dụ Log Output

### Development (Console)
```
2024-01-15 10:30:00 info [HttpLogger] GET /api/posts 200 - 45ms
2024-01-15 10:30:01 error [HttpExceptionFilter] Internal Server Error: Database connection failed
```

### Production (JSON File)
```json
{
  "level": "info",
  "message": "GET /api/posts 200 - 45ms",
  "requestId": "550e8400-e29b-41d4-a716-446655440000",
  "method": "GET",
  "url": "/api/posts",
  "statusCode": 200,
  "duration": "45ms",
  "ip": "127.0.0.1",
  "userAgent": "Mozilla/5.0...",
  "timestamp": "2024-01-15 10:30:00",
  "service": "devhub-backend",
  "environment": "production",
  "context": "HttpLogger"
}
```

## Troubleshooting

### Logs không xuất hiện

1. Kiểm tra `LOG_LEVEL` environment variable
2. Kiểm tra quyền ghi file trong thư mục `logs/`
3. Kiểm tra console output nếu LOG_TO_FILE=false

### Log files quá lớn

- Log rotation đã được config tự động
- Max file size: 5MB
- Old files sẽ được rotate tự động

### Request ID không có trong logs

- Đảm bảo `RequestIdMiddleware` được apply trước `HttpLoggerMiddleware`
- Kiểm tra middleware order trong `app.module.ts`

## Testing

Để test logging trong development:

```bash
# Set log level to debug
LOG_LEVEL=debug npm run start:dev

# Enable file logging
LOG_TO_FILE=true npm run start:dev
```

## Tài liệu tham khảo

- [Winston Documentation](https://github.com/winstonjs/winston)
- [Nest Winston](https://github.com/gremo/nest-winston)
- [Structured Logging Best Practices](https://www.loggly.com/ultimate-guide/node-logging-basics/)
