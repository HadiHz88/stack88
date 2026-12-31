import { Body, Controller } from '@nestjs/common';
import { ApiCookieAuth, ApiUnauthorizedResponse } from '@nestjs/swagger';

import { usersContract } from '@project-manager/contracts';
import type { UpdateProfile } from '@project-manager/schemas';

import { Session } from '../../core/auth/auth.decorators.js';
import type { AuthSession } from '../../core/auth/auth.types.js';
import { Endpoint } from '../../core/http/endpoint.decorators.js';
import { toUser } from './users.mapper.js';
import { UsersService } from './users.service.js';

@Controller()
@ApiCookieAuth()
@ApiUnauthorizedResponse({ description: 'No session cookie, or it has expired.' })
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Endpoint(usersContract.me, {
    summary: 'The signed-in user',
    response: 'The session user.',
  })
  me(@Session() session: AuthSession) {
    return toUser(session.user);
  }

  @Endpoint(usersContract.updateMe, {
    summary: "Update the signed-in user's profile",
    response: 'The updated user.',
  })
  async updateMe(
    @Session() session: AuthSession,
    @Body({ schema: usersContract.updateMe.body }) body: UpdateProfile,
  ) {
    return toUser(await this.usersService.update(session.user.id, body));
  }
}
