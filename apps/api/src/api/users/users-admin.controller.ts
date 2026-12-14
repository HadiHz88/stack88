import { Body, Controller, Get, HttpCode, HttpStatus, Post, Put, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCookieAuth,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import { usersContract } from '@stack88/contracts';
import {
  ADMIN_ROLE,
  type BulkResult,
  type ManagedUserListQuery,
  type ManagedUserPage,
  type SetUsersRole,
  type UsersSelection,
} from '@stack88/schemas';

import { Roles, Session } from '../../core/auth/auth.decorators.js';
import type { AuthSession } from '../../core/auth/auth.types.js';
import { UsersAdminService } from './users-admin.service.js';
import { UsersService } from './users.service.js';

@Controller('users')
@Roles([ADMIN_ROLE])
@ApiCookieAuth()
@ApiUnauthorizedResponse({ description: 'No session cookie, or it has expired.' })
@ApiForbiddenResponse({ description: 'The signed-in user is not an admin.' })
export class UsersAdminController {
  constructor(
    private readonly usersService: UsersService,
    private readonly usersAdmin: UsersAdminService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List users (admins only)' })
  @ApiOkResponse({ description: 'One page of users.', standardSchema: usersContract.list.response })
  list(
    @Query({ schema: usersContract.list.query }) query: ManagedUserListQuery,
  ): Promise<ManagedUserPage> {
    return this.usersService.list(query);
  }

  @Put('role')
  @ApiOperation({ summary: 'Set the role of several users (admins only)' })
  @ApiOkResponse({
    description: 'How many users were changed.',
    standardSchema: usersContract.setRole.response,
  })
  @ApiBadRequestResponse({
    description: 'The selection includes yourself and drops your admin role.',
  })
  setRole(
    @Session() session: AuthSession,
    @Body({ schema: usersContract.setRole.body }) body: SetUsersRole,
  ): Promise<BulkResult> {
    return this.usersAdmin.setRole(session.user.id, body);
  }

  @Post('ban')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Ban several users and end their sessions (admins only)' })
  @ApiOkResponse({
    description: 'How many users were banned.',
    standardSchema: usersContract.ban.response,
  })
  @ApiBadRequestResponse({ description: 'The selection includes yourself.' })
  ban(
    @Session() session: AuthSession,
    @Body({ schema: usersContract.ban.body }) body: UsersSelection,
  ): Promise<BulkResult> {
    return this.usersAdmin.ban(session.user.id, body);
  }

  @Post('unban')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Lift the ban on several users (admins only)' })
  @ApiOkResponse({
    description: 'How many users were unbanned.',
    standardSchema: usersContract.unban.response,
  })
  unban(@Body({ schema: usersContract.unban.body }) body: UsersSelection): Promise<BulkResult> {
    return this.usersAdmin.unban(body);
  }
}
