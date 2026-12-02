import { registerAs } from '@nestjs/config';

import { env } from '../env.js';

export const emailConfig = registerAs('email', () => ({
  provider: env.EMAIL_PROVIDER,
  from: env.EMAIL_FROM,
  resend: {
    apiKey: env.RESEND_API_KEY,
  },
}));
