import {
  Controller,
  Get,
  ServiceUnavailableException,
  VERSION_NEUTRAL,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '#modules/identity/guards/public.decorator.js';
import { SessionService } from '#modules/identity/session.service.js';
import { PrismaService } from '../database/prisma.service.js';

@ApiTags('health')
@Public()
@Controller({ version: VERSION_NEUTRAL })
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly sessions: SessionService,
  ) {}

  @Get('health')
  @ApiOperation({ summary: 'Liveness — process up (no dependencies)' })
  live() {
    return { ok: true, service: 'api' };
  }

  @Get('ready')
  @ApiOperation({ summary: 'Readiness — DB + Redis (session hard-dep)' })
  async ready() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      await this.sessions.ping();
      return { ok: true, service: 'api' };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'dependency check failed';
      throw new ServiceUnavailableException({
        ok: false,
        service: 'api',
        error: message,
      });
    }
  }
}
