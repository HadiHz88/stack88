import { z } from 'zod';

import { SUPPORTED_LOCALES } from '@project-manager/i18n';

export const queuedMailSchema = z.object({
  to: z.string(),
  locale: z.enum(SUPPORTED_LOCALES),
  subject: z.string(),
  html: z.string(),
  text: z.string(),
  expiresAt: z.iso.datetime(),
});
