import type { IncomingHttpHeaders } from 'node:http';
import { Body, Controller, Headers } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCookieAuth,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';

import { usersContract } from '@project-manager/contracts';
import type { ChangeEmail, DeleteAccount, RequestEmailChange } from '@project-manager/schemas';

import { IDENTITY_THROTTLE } from '../../../core/auth/auth.constants.js';
import { Session } from '../../../core/auth/auth.decorators.js';
import type { AuthSession } from '../../../core/auth/auth.types.js';
import { Endpoint } from '../../../core/http/endpoint.decorators.js';
import { toUser } from '../users.mapper.js';
import { UserDeletionService } from './user-deletion.service.js';
import { UserEmailService } from './user-email.service.js';
import { UserIdentityService } from './user-identity.service.js';

@Controller()
@ApiCookieAuth()
@ApiUnauthorizedResponse({ description: 'No session cookie, or it has expired.' })
export class UserAccountController {
  constructor(
    private readonly userIdentity: UserIdentityService,
    private readonly userEmail: UserEmailService,
    private readonly userDeletion: UserDeletionService,
  ) {}

  @Endpoint(usersContract.identity, {
    summary: 'What the signed-in user must give to confirm a sensitive change',
    response: 'The first factor, and whether a second step is needed.',
  })
  identity(@Session() session: AuthSession) {
    return this.userIdentity.requirement(session.user.id);
  }

  @Endpoint(usersContract.sendIdentityCode, {
    summary: 'Email a code that stands in for the password, for an account without one',
    response: 'How long the code lasts.',
  })
  @Throttle({ default: IDENTITY_THROTTLE })
  @ApiTooManyRequestsResponse({ description: 'Too many attempts in a minute.' })
  sendIdentityCode(@Session() session: AuthSession, @Headers() headers: IncomingHttpHeaders) {
    return this.userIdentity.sendCode(session.user.id, headers);
  }

  @Endpoint(usersContract.requestEmailChange, {
    summary: 'Email a code to a new address, after confirming who is asking',
    response: 'How long the code lasts. The same answer when the address is taken.',
  })
  @Throttle({ default: IDENTITY_THROTTLE })
  @ApiBadRequestResponse({ description: 'The proof is wrong, or the address is the current one.' })
  @ApiTooManyRequestsResponse({ description: 'Too many attempts in a minute.' })
  requestEmailChange(
    @Session() session: AuthSession,
    @Body({ schema: usersContract.requestEmailChange.body }) body: RequestEmailChange,
    @Headers() headers: IncomingHttpHeaders,
  ) {
    return this.userEmail.requestChange(session.user.id, body, headers);
  }

  @Endpoint(usersContract.changeEmail, {
    summary: 'Switch to the new address with the code sent to it',
    response: 'The user with the new email.',
  })
  @Throttle({ default: IDENTITY_THROTTLE })
  @ApiBadRequestResponse({ description: 'The code is wrong or has expired.' })
  @ApiConflictResponse({ description: 'Someone took the address in the meantime.' })
  @ApiTooManyRequestsResponse({ description: 'Too many attempts in a minute.' })
  async changeEmail(
    @Session() session: AuthSession,
    @Body({ schema: usersContract.changeEmail.body }) body: ChangeEmail,
    @Headers() headers: IncomingHttpHeaders,
  ) {
    return toUser(await this.userEmail.change(session.user.id, body, headers));
  }

  @Endpoint(usersContract.deleteMe, {
    summary: 'Delete the account of the signed-in user, and everything it owns',
    response: 'The user that was deleted.',
  })
  @Throttle({ default: IDENTITY_THROTTLE })
  @ApiBadRequestResponse({ description: 'The proof is wrong.' })
  @ApiConflictResponse({ description: 'The user is the only admin.' })
  @ApiTooManyRequestsResponse({ description: 'Too many attempts in a minute.' })
  async deleteMe(
    @Session() session: AuthSession,
    @Body({ schema: usersContract.deleteMe.body }) body: DeleteAccount,
    @Headers() headers: IncomingHttpHeaders,
  ) {
    return toUser(await this.userDeletion.delete(session.user.id, body, headers));
  }
}
