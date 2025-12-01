import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import helmet from 'helmet';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { validateEnv } from './config/env.validation';

const passport = require('passport');

async function bootstrap() {
  // Validate environment variables before starting
  validateEnv();

  const app = await NestFactory.create(AppModule);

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

  // Global exception filter for better error handling
  app.useGlobalFilters(new HttpExceptionFilter());

  // Enable CORS
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3001',
    credentials: false, // Not needed for JWT
  });

  await app.listen(process.env.PORT ?? 3000);
  console.log('Server started on http://0.0.0.0:3000');
}
bootstrap().catch((error) => {
  console.error('Error starting server:', error);
  process.exit(1);
});
