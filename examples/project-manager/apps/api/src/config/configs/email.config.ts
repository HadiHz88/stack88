import { registerAs, type ConfigType } from '@nestjs/config';

import { env } from '../env.js';

export const emailConfig = registerAs('email', () => ({
  provider: env.EMAIL_PROVIDER,
  from: env.EMAIL_FROM,
  outboxSecret: env.BETTER_AUTH_SECRET,
  resendApiKey: env.EMAIL_PROVIDER === 'resend' ? env.RESEND_API_KEY : undefined,
}));

export type EmailConfig = ConfigType<typeof emailConfig>;
