import { LoggerService, VersioningType } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import { AppModule, ObserveInstrument } from './app.module.js';
import type { EnvConfig } from '#platform/config/env.schema.js';
import { LOGGER } from '#platform/logging/logger.token.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true, instrument: ObserveInstrument });
  const logger = app.get<LoggerService>(LOGGER);
  app.useLogger(logger);

  const config = app.get(ConfigService<EnvConfig, true>);

  app.enableShutdownHooks();
  app.use(cookieParser());
  app.enableCors({
    origin: config.get('WEB_ORIGIN', { infer: true }).split(','),
    credentials: true,
  });
  app.setGlobalPrefix('api');
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });

  const cookieName = config.get('SESSION_COOKIE_NAME', { infer: true });
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Educational Arena API')
    .setDescription('Modular monolith REST API. Business routes are /api/v1. Health stays unversioned.')
    .setVersion('1')
    .addCookieAuth(cookieName)
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      withCredentials: true,
    },
  });

  const port = config.get('API_PORT', { infer: true });
  await app.listen(port);
  logger.log(`API v1 on http://localhost:${port}/api/v1`, 'Bootstrap');
  logger.log(`Swagger UI on http://localhost:${port}/api/docs`, 'Bootstrap');
}

await bootstrap();
