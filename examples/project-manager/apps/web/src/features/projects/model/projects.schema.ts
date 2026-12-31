import { z } from 'zod';

export const projectsSearchSchema = z.object({
  page: z.number().int().min(1).optional().catch(undefined),
});
