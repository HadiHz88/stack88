import { z } from 'zod';

import { SETTINGS_TABS } from '$/features/auth/model/settings.constants';

export const settingsSearchSchema = z.object({
  tab: z.enum(SETTINGS_TABS).optional().catch(undefined),
});
