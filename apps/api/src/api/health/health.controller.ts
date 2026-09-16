import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation } from '@nestjs/swagger';
import { z } from 'zod';

import { Public } from '../../core/auth/auth.decorator.js';

const healthSchema = z.object({
  status: z.literal('ok'),
});

type Health = z.infer<typeof healthSchema>;

@Controller('health')
export class HealthController {
  @Get()
  @Public()
  @ApiOperation({
    summary: 'Liveness probe',
    description: 'Answers without touching the database, so it cannot detect an outage there.',
  })
  @ApiOkResponse({ description: 'The process is up.', standardSchema: healthSchema })
  check(): Health {
    return { status: 'ok' };
  }
}
