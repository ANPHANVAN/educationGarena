import { describe, expect, it } from 'vitest';
import { AppController } from './app.controller.js';

describe('AppController', () => {
  it('returns ok payload', () => {
    const controller = new AppController();
    expect(controller.root()).toEqual({
      name: 'educational-arena-api',
      status: 'ok',
    });
  });
});
