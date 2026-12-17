import { Body, Controller, Get, Patch } from '@nestjs/common';
import {
  ApiCookieAuth,
  ApiOkResponse,
  ApiOperation,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import { usersContract } from '@stack88/contracts';
import type { UpdateProfile, User } from '@stack88/schemas';

import { Session } from '../../core/auth/auth.decorators.js';
import type { AuthSession } from '../../core/auth/auth.types.js';
import { toUser } from './users.mapper.js';
import { UsersService } from './users.service.js';

@Controller('users')
@ApiCookieAuth()
@ApiUnauthorizedResponse({ description: 'No session cookie, or it has expired.' })
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'The signed-in user' })
  @ApiOkResponse({ description: 'The session user.', standardSchema: usersContract.me.response })
  me(@Session() session: AuthSession): User {
    return toUser(session.user);
  }

  @Patch('me')
  @ApiOperation({ summary: "Update the signed-in user's profile" })
  @ApiOkResponse({
    description: 'The updated user.',
    standardSchema: usersContract.updateMe.response,
  })
  async updateMe(
    @Session() session: AuthSession,
    @Body({ schema: usersContract.updateMe.body }) body: UpdateProfile,
  ): Promise<User> {
    return toUser(await this.usersService.update(session.user.id, body));
  }
}
