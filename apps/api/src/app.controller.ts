import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '#modules/identity/guards/public.decorator.js';

@ApiTags('root')
@Public()
@Controller()
export class AppController {
  @Get()
  @ApiOperation({ summary: 'API root status' })
  root() {
    return { name: 'educational-arena-api', status: 'ok' };
  }
}
