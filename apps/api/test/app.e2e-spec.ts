import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, VersioningType } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppController } from './../src/app.controller.js';

describe('AppController (e2e-lite)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.enableVersioning({
      type: VersioningType.URI,
      defaultVersion: '1',
    });
    await app.init();
  });

  it('GET /api/v1', () => {
    return request(app.getHttpServer())
      .get('/api/v1')
      .expect(200)
      .expect({ name: 'educational-arena-api', status: 'ok' });
  });

  it('GET /api is not the versioned root', () => {
    return request(app.getHttpServer()).get('/api').expect(404);
  });

  afterEach(async () => {
    await app.close();
  });
});
