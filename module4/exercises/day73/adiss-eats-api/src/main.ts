import { config } from './config/configuration';

import { NestFactory } from '@nestjs/core';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { json, urlencoded } from 'express';
import helmet from 'helmet';
import { writeFileSync } from 'node:fs';


import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['log', 'error', 'warn', 'debug', 'verbose'],
    bodyParser: false,
  });

  // Enable graceful shutdown hooks
  app.enableShutdownHooks();

  // Security headers
  app.use(
    helmet({
      hidePoweredBy: true,
      hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
      },
    }),
  );

  // CORS
  const allowedOrigins = (
    config.corsOrigins.join(',') ??
    'http://localhost:3000,http://localhost:5173,http://localhost:5500,http://127.0.0.1:5500'
  )
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Request-Id',
    ],
  });

  // Request body size limits
  app.use(json({ limit: '100kb' }));
  app.use(urlencoded({ extended: true, limit: '100kb' }));

  // API prefix and versioning
  app.setGlobalPrefix('api');

  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });

  // Global validation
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

  // Global exception filter
  app.useGlobalFilters(new AllExceptionsFilter());

  // Swagger
  if (config.nodeEnv !== 'production') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('Adiss Eats API')
      .setDescription(
        'Food ordering and delivery API for Addis Ababa restaurants, dishes, and orders.',
      )
      .setVersion('1.0')
      .addTag('auth', 'Authentication and token rotation')
      .addTag('orders', 'Order lifecycle, filtering, and status transitions')
      .addTag('dishes', 'Menu dishes management')
      .addTag('restaurants', 'Restaurant-scoped order queries')
      .addTag('health', 'Service health check')
      .addBearerAuth()
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);

    writeFileSync('openapi.json', JSON.stringify(document, null, 2));

    SwaggerModule.setup('docs', app, document);
  }

  await app.listen(config.port);

  console.log(`API running at http://localhost:${config.port}`);
}

bootstrap().catch((error: unknown) => {
  console.error('Application startup failed:', error);
  process.exit(1);
});
