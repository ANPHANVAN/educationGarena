import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { StandardSchemaValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { ERROR_CODES } from '@educational-arena/shared';
import { AppExceptionFilter } from '#platform/errors/app-exception.filter.js';
import { toValidationError } from '#platform/errors/validation-error.js';
import { LOGGER } from '#platform/logging/logger.token.js';
import { AuthCookies } from './auth-cookies.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';

const sessionUser = {
  id: '00000000-0000-0000-0000-000000000002',
  email: 'student@demo.local',
  displayName: 'HS Demo',
  organizationId: null,
  roles: ['student'],
  permissions: [],
};

describe('AuthController validation', () => {
  let app: INestApplication;
  const register = vi.fn(async () => ({ sessionId: 'sid-1', user: sessionUser }));
  const login = vi.fn(async () => ({ sessionId: 'sid-1', user: sessionUser }));

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        { provide: AuthService, useValue: { register, login } },
        AuthCookies,
        {
          provide: ConfigService,
          useValue: {
            get: (key: string) =>
              ({ SESSION_COOKIE_NAME: 'ea_session', SESSION_TTL_SECONDS: 60, NODE_ENV: 'test' })[
                key
              ],
          },
        },
        { provide: LOGGER, useValue: { log() {}, error() {}, warn() {} } },
        { provide: APP_FILTER, useClass: AppExceptionFilter },
        {
          provide: APP_PIPE,
          useValue: new StandardSchemaValidationPipe({ exceptionFactory: toValidationError }),
        },
      ],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('returns 400 with field errors when consent is missing', async () => {
    const response = await request(app.getHttpServer()).post('/auth/register').send({
      email: 'student@demo.local',
      password: 'password123',
      displayName: 'HS Demo',
      acceptTerms: false,
    });

    expect(response.status).toBe(400);
    expect(response.body.code).toBe(ERROR_CODES.VALIDATION);
    expect(Object.keys(response.body.details.fieldErrors)).toEqual(['acceptTerms']);
    expect(register).not.toHaveBeenCalled();
  });

  it('returns 400 (not 401) for a malformed login payload', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'nope' });

    expect(response.status).toBe(400);
    expect(response.body.details.fieldErrors).toHaveProperty('email');
    expect(response.body.details.fieldErrors).toHaveProperty('password');
    expect(login).not.toHaveBeenCalled();
  });

  it('passes the normalized payload to the service and sets the session cookie', async () => {
    const response = await request(app.getHttpServer()).post('/auth/register').send({
      email: ' Student@Demo.Local',
      password: 'password123',
      displayName: 'HS Demo',
      acceptTerms: true,
    });

    expect(response.status).toBe(201);
    expect(register).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'student@demo.local' }),
    );
    expect(response.headers['set-cookie']?.[0]).toMatch(/^ea_session=sid-1;.*HttpOnly/);
  });
});
