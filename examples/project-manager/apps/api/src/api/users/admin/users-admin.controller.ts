import { Body, Controller, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCookieAuth,
  ApiForbiddenResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import { usersContract } from '@project-manager/contracts';
import {
  ADMIN_ROLE,
  type ManagedUserListQuery,
  type SetUsersRole,
  type UsersSelection,
} from '@project-manager/schemas';

import { Roles, Session } from '../../../core/auth/auth.decorators.js';
import type { AuthSession } from '../../../core/auth/auth.types.js';
import { Endpoint } from '../../../core/http/endpoint.decorators.js';
import { UsersAdminService } from './users-admin.service.js';

@Controller()
@Roles([ADMIN_ROLE])
@ApiCookieAuth()
@ApiUnauthorizedResponse({ description: 'No session cookie, or it has expired.' })
@ApiForbiddenResponse({ description: 'The signed-in user is not an admin.' })
export class UsersAdminController {
  constructor(private readonly usersAdmin: UsersAdminService) {}

  @Endpoint(usersContract.list, {
    summary: 'List users (admins only)',
    response: 'One page of users.',
  })
  list(@Query({ schema: usersContract.list.query }) query: ManagedUserListQuery) {
    return this.usersAdmin.list(query);
  }

  @Endpoint(usersContract.setRole, {
    summary: 'Set the role of several users (admins only)',
    response: 'How many users were changed.',
  })
  @ApiBadRequestResponse({
    description: 'The selection includes yourself and drops your admin role.',
  })
  setRole(
    @Session() session: AuthSession,
    @Body({ schema: usersContract.setRole.body }) body: SetUsersRole,
  ) {
    return this.usersAdmin.setRole(session.user.id, body);
  }

  @Endpoint(usersContract.ban, {
    summary: 'Ban several users and end their sessions (admins only)',
    response: 'How many users were banned.',
  })
  @ApiBadRequestResponse({ description: 'The selection includes yourself.' })
  ban(
    @Session() session: AuthSession,
    @Body({ schema: usersContract.ban.body }) body: UsersSelection,
  ) {
    return this.usersAdmin.ban(session.user.id, body);
  }

  @Endpoint(usersContract.unban, {
    summary: 'Lift the ban on several users (admins only)',
    response: 'How many users were unbanned.',
  })
  unban(@Body({ schema: usersContract.unban.body }) body: UsersSelection) {
    return this.usersAdmin.unban(body);
  }
}
