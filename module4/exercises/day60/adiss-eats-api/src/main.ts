import { NestFactory } from '@nestjs/core';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { writeFileSync } from 'node:fs';

import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { StructuredLogger } from './common/logger/structured.logger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: new StructuredLogger(),
  });

  app.setGlobalPrefix('api');
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  app.useGlobalFilters(new AllExceptionsFilter());

  if (process.env.NODE_ENV !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('Adiss Eats API')
      .setDescription(
        'Food ordering and delivery API for Addis Ababa restaurants, dishes, and orders.',
      )
      .setVersion('1.0')
      .addTag('orders', 'Order lifecycle, filtering, and status transitions')
      .addTag('dishes', 'Menu dishes management')
      .addTag('restaurants', 'Restaurant-scoped order queries')
      .addTag('health', 'Service health check')
      .addApiKey(
        { type: 'apiKey', name: 'x-api-key', in: 'header' },
        'api-key',
      )
      .build();

    const document = SwaggerModule.createDocument(app, config);
    writeFileSync('openapi.json', JSON.stringify(document, null, 2));
    SwaggerModule.setup('docs', app, document);
  }

  await app.listen(process.env.PORT ?? 3000);
}

bootstrap();
