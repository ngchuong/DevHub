import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

const passport = require('passport');

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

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
