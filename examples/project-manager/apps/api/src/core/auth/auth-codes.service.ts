import { createHash, randomInt, timingSafeEqual } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { AuthService } from '@thallesp/nestjs-better-auth';

import {
  AUTH_OTP_ALLOWED_ATTEMPTS,
  AUTH_OTP_LENGTH,
} from '../../lib/better-auth/better-auth.constants.js';
import { CODE_ATTEMPTS_SEPARATOR, CODE_EXPIRES_IN_MS, CODE_UPPER_BOUND } from './auth.constants.js';
import type { Auth } from './auth.types.js';

// One-time codes for changes to an account. better-auth's own code routes only know its four uses,
// and its email change would write the user record. The storage is the same: hashed, in
// `verifications`, one live code per identifier.
@Injectable()
export class AuthCodesService {
  constructor(private readonly auth: AuthService<Auth>) {}

  async issue(identifier: string): Promise<string> {
    const { internalAdapter } = await this.auth.instance.$context;
    const code = randomInt(CODE_UPPER_BOUND).toString().padStart(AUTH_OTP_LENGTH, '0');

    await internalAdapter.deleteVerificationByIdentifier(identifier);
    await internalAdapter.createVerificationValue({
      identifier,
      value: `${this.hash(identifier, code)}${CODE_ATTEMPTS_SEPARATOR}0`,
      expiresAt: new Date(Date.now() + CODE_EXPIRES_IN_MS),
    });

    return code;
  }

  // Consuming first lets only one of several simultaneous guesses be compared; a wrong one puts the
  // code back with an attempt less and its original times, so a newer code still wins.
  async consume(identifier: string, code: string): Promise<boolean> {
    const { internalAdapter } = await this.auth.instance.$context;
    const stored = await internalAdapter.consumeVerificationValue(identifier);

    if (stored === null) {
      return false;
    }

    const [hash = '', attempts = '0'] = stored.value.split(CODE_ATTEMPTS_SEPARATOR);

    if (timingSafeEqual(Buffer.from(hash), Buffer.from(this.hash(identifier, code)))) {
      return true;
    }

    const used = Number(attempts) + 1;

    if (used < AUTH_OTP_ALLOWED_ATTEMPTS) {
      await internalAdapter.createVerificationValue({
        identifier,
        value: `${hash}${CODE_ATTEMPTS_SEPARATOR}${used}`,
        expiresAt: stored.expiresAt,
        createdAt: stored.createdAt,
      });
    }

    return false;
  }

  private hash(identifier: string, code: string): string {
    return createHash('sha256').update(`${identifier}:${code}`).digest('hex');
  }
}
