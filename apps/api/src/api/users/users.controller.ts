import { Controller, Get } from '@nestjs/common';
import {
  ApiCookieAuth,
  ApiOkResponse,
  ApiOperation,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import { userSchema, type User } from '@monostack-kit/schemas';

import { Session } from '../../core/auth/auth.decorator.js';
import type { AuthSession } from '../../core/auth/auth.types.js';
import { UsersService } from './users.service.js';

@Controller('users')
@ApiCookieAuth()
@ApiUnauthorizedResponse({ description: 'No session cookie, or it has expired.' })
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'The signed-in user' })
  @ApiOkResponse({ description: 'The session user.', standardSchema: userSchema })
  me(@Session() session: AuthSession): User {
    return this.usersService.toResponse(session.user);
  }
}
