import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import helmet from 'helmet';
import { validateEnv } from './config/env.validation';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';

const passport = require('passport');

async function bootstrap() {
  // Validate environment variables before starting
  validateEnv();

  const app = await NestFactory.create(AppModule, {
    bufferLogs: true, // Buffer logs until Winston is ready
  });

  // Use Winston logger instead of default NestJS logger
  const logger = app.get(WINSTON_MODULE_NEST_PROVIDER);
  app.useLogger(logger);

  // Security: Helmet helps protect against common web vulnerabilities
  app.use(
    helmet({
      crossOriginEmbedderPolicy: false, // Allow embedding if needed
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'"],
          imgSrc: ["'self'", 'data:', 'https:'],
        },
      },
    }),
  );

  // Initialize Passport (no session needed for JWT)
  app.use(passport.initialize());

  // Enable validation pipe globally
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Global exception filter is registered in AppModule as APP_FILTER provider

  // Enable CORS
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3001',
    credentials: false, // Not needed for JWT
  });

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  logger.log(`Server started on http://0.0.0.0:${port}`, 'Bootstrap');
  logger.log(`Environment: ${process.env.NODE_ENV || 'development'}`, 'Bootstrap');
}
bootstrap().catch((error) => {
  console.error('Error starting server:', error);
  process.exit(1);
});
