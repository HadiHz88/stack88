import type { IncomingHttpHeaders } from 'node:http';
import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';

import {
  ERROR_CODES,
  type ChangeEmail,
  type CodeSent,
  type RequestEmailChange,
} from '@project-manager/schemas';

import { AuthEmailChangeService } from '../../../core/auth/auth-email-change.service.js';
import { MailService } from '../../../core/mail/mail.service.js';
import { USER_EMAIL_CONSTRAINT } from '../../../database/constraints.constants.js';
import { violatedConstraint } from '../../../database/constraints.utils.js';
import type { UserRecord } from '../../../database/database.types.js';
import { UsersService } from '../users.service.js';
import { UserIdentityService } from './user-identity.service.js';

@Injectable()
export class UserEmailService {
  constructor(
    private readonly users: UsersService,
    private readonly identity: UserIdentityService,
    private readonly emailChange: AuthEmailChangeService,
    private readonly mail: MailService,
  ) {}

  // A taken address gets the same answer and no email, so this cannot tell who has an account.
  async requestChange(
    userId: string,
    { newEmail, proof }: RequestEmailChange,
    headers: IncomingHttpHeaders,
  ): Promise<CodeSent> {
    const user = await this.identity.confirm(userId, proof, headers);

    if (newEmail === user.email) {
      throw new BadRequestException(undefined, { errorCode: ERROR_CODES.EMAIL_UNCHANGED });
    }

    return this.emailChange.sendCode(userId, newEmail, {
      isTaken: await this.users.hasEmail(newEmail),
      locale: headers['accept-language'],
    });
  }

  async change(
    userId: string,
    { newEmail, code }: ChangeEmail,
    headers: IncomingHttpHeaders,
  ): Promise<UserRecord> {
    const { email: previousEmail } = await this.users.get(userId);
    await this.emailChange.verifyCode(userId, newEmail, code);

    const updated = await this.save(userId, newEmail);
    await this.emailChange.revokeResetLinks(userId);
    await this.mail.sendAccountNotice({
      to: previousEmail,
      notice: 'emailChanged',
      locale: headers['accept-language'],
    });

    return updated;
  }

  private async save(userId: string, email: string): Promise<UserRecord> {
    try {
      return await this.users.update(userId, { email, emailVerified: true });
    } catch (error) {
      if (violatedConstraint(error) === USER_EMAIL_CONSTRAINT) {
        throw new ConflictException(undefined, {
          errorCode: ERROR_CODES.EMAIL_TAKEN,
          cause: error,
        });
      }

      throw error;
    }
  }
}
