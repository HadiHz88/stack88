import type { IncomingHttpHeaders } from 'node:http';
import { BadRequestException, HttpStatus, Inject, Injectable } from '@nestjs/common';
import { AuthService } from '@thallesp/nestjs-better-auth';
import { APIError } from 'better-auth/api';
import { fromNodeHeaders } from 'better-auth/node';

import {
  EMAILED_CODE_PATTERN,
  ERROR_CODES,
  type CodeSent,
  type IdentityProof,
  type IdentityRequirement,
} from '@project-manager/schemas';

import {
  authMethodsConfig,
  type AuthMethodsConfig,
} from '../../config/configs/auth-methods.config.js';
import type { UserRecord } from '../../database/database.types.js';
import { AUTH_OTP_EXPIRES_IN_MINUTES } from '../../lib/better-auth/better-auth.constants.js';
import { MailService } from '../mail/mail.service.js';
import { AuthCodesService } from './auth-codes.service.js';
import { IDENTITY_CODE_PREFIX } from './auth.constants.js';
import type { Auth } from './auth.types.js';

// Asks the signed-in person to prove who they are again, so an unlocked laptop or a stolen session
// is not enough to take the account over or delete it.
@Injectable()
export class AuthIdentityService {
  constructor(
    private readonly auth: AuthService<Auth>,
    private readonly codes: AuthCodesService,
    private readonly mail: MailService,
    @Inject(authMethodsConfig.KEY) private readonly config: AuthMethodsConfig,
  ) {}

  async requirement(user: UserRecord): Promise<IdentityRequirement> {
    const passwordHash = await this.passwordHash(user.id);

    return {
      factor: passwordHash === null ? 'email-code' : 'password',
      twoFactor: user.twoFactorEnabled === true,
    };
  }

  // For an account with no password: to the address it has now, never one from the request.
  async sendCode(user: UserRecord, locale: string | undefined): Promise<CodeSent> {
    await this.mail.sendOneTimeCode({
      to: user.email,
      code: await this.codes.issue(this.codeIdentifier(user.id)),
      purpose: 'confirm-identity',
      expiresInMinutes: AUTH_OTP_EXPIRES_IN_MINUTES,
      locale,
    });

    return { expiresInMinutes: AUTH_OTP_EXPIRES_IN_MINUTES };
  }

  // The second step comes last: it can spend a backup code, which a wrong password must not.
  async verify(
    user: UserRecord,
    proof: IdentityProof,
    headers: IncomingHttpHeaders,
  ): Promise<void> {
    await this.verifyFirstFactor(user.id, proof);

    if (user.twoFactorEnabled === true) {
      await this.verifyTwoFactor(proof.twoFactorCode, headers);
    }
  }

  private async verifyFirstFactor(userId: string, proof: IdentityProof): Promise<void> {
    const hash = await this.passwordHash(userId);

    if (hash === null) {
      const isValid =
        proof.code !== undefined &&
        (await this.codes.consume(this.codeIdentifier(userId), proof.code));

      return this.refuseUnless(isValid, ERROR_CODES.INVALID_CODE);
    }

    const { password } = await this.auth.instance.$context;
    const isValid =
      proof.password !== undefined && (await password.verify({ hash, password: proof.password }));

    return this.refuseUnless(isValid, ERROR_CODES.INVALID_PASSWORD);
  }

  private async verifyTwoFactor(
    code: string | undefined,
    nodeHeaders: IncomingHttpHeaders,
  ): Promise<void> {
    if (code === undefined) {
      return this.refuseUnless(false, ERROR_CODES.INVALID_TWO_FACTOR_CODE);
    }

    const request = { body: { code }, headers: fromNodeHeaders(nodeHeaders) };

    try {
      // Authenticator apps show six digits; a backup code never looks like that.
      await (EMAILED_CODE_PATTERN.test(code)
        ? this.auth.api.verifyTOTP(request)
        : this.auth.api.verifyBackupCode(request));
    } catch (error) {
      if (
        error instanceof APIError &&
        error.statusCode < Number(HttpStatus.INTERNAL_SERVER_ERROR)
      ) {
        throw new BadRequestException(undefined, {
          errorCode: ERROR_CODES.INVALID_TWO_FACTOR_CODE,
          cause: error,
        });
      }

      throw error;
    }
  }

  // Null when passwords are off too: what nobody signs in with any more proves nothing.
  private async passwordHash(userId: string): Promise<string | null> {
    if (!this.config.methods.includes('password')) {
      return null;
    }

    const { internalAdapter } = await this.auth.instance.$context;
    const account = await internalAdapter.findCredentialAccount(userId);

    return account?.password ?? null;
  }

  private codeIdentifier(userId: string): string {
    return `${IDENTITY_CODE_PREFIX}${userId}`;
  }

  private refuseUnless(isValid: boolean, errorCode: string): void {
    if (!isValid) {
      throw new BadRequestException(undefined, { errorCode });
    }
  }
}
