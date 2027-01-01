import { BadRequestException, Injectable } from '@nestjs/common';
import { AuthService } from '@thallesp/nestjs-better-auth';

import { ERROR_CODES, type CodeSent } from '@project-manager/schemas';

import { AUTH_OTP_EXPIRES_IN_MINUTES } from '../../lib/better-auth/better-auth.constants.js';
import { MailService } from '../mail/mail.service.js';
import { AuthBackgroundTasksService } from './auth-background-tasks.service.js';
import { AuthCodesService } from './auth-codes.service.js';
import { EMAIL_CHANGE_CODE_PREFIX, RESET_PASSWORD_PREFIX } from './auth.constants.js';
import type { Auth, EmailChangeCodeOptions } from './auth.types.js';

@Injectable()
export class AuthEmailChangeService {
  constructor(
    private readonly auth: AuthService<Auth>,
    private readonly codes: AuthCodesService,
    private readonly mail: MailService,
    private readonly tasks: AuthBackgroundTasksService,
  ) {}

  // Mailed after the reply, and a code is made either way, so an address that is free answers as
  // fast as one that is taken.
  async sendCode(
    userId: string,
    newEmail: string,
    { isTaken, locale }: EmailChangeCodeOptions,
  ): Promise<CodeSent> {
    const code = await this.codes.issue(this.codeIdentifier(userId, newEmail));

    if (!isTaken) {
      this.tasks.run(
        this.mail.sendOneTimeCode({
          to: newEmail,
          code,
          purpose: 'change-email',
          expiresInMinutes: AUTH_OTP_EXPIRES_IN_MINUTES,
          locale,
        }),
      );
    }

    return { expiresInMinutes: AUTH_OTP_EXPIRES_IN_MINUTES };
  }

  async verifyCode(userId: string, newEmail: string, code: string): Promise<void> {
    if (!(await this.codes.consume(this.codeIdentifier(userId, newEmail), code))) {
      throw new BadRequestException(undefined, { errorCode: ERROR_CODES.INVALID_CODE });
    }
  }

  // A reset link belongs to the user, not to an address, so one already mailed to the old inbox
  // would still open the account.
  async revokeResetLinks(userId: string): Promise<void> {
    const { adapter, internalAdapter } = await this.auth.instance.$context;
    const links = await adapter.findMany<{ identifier: string }>({
      model: 'verification',
      where: [
        { field: 'value', value: userId },
        { field: 'identifier', operator: 'starts_with', value: RESET_PASSWORD_PREFIX },
      ],
    });

    await Promise.all(
      links.map(({ identifier }) => internalAdapter.deleteVerificationByIdentifier(identifier)),
    );
  }

  private codeIdentifier(userId: string, newEmail: string): string {
    return `${EMAIL_CHANGE_CODE_PREFIX}${userId}:${newEmail}`;
  }
}
