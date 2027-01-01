import { z } from 'zod';

import { TASK_STATUSES, TASK_TITLE_MAX_LENGTH, TASK_TITLE_MIN_LENGTH } from './task.constants.js';

export const taskSchema = z.object({
  id: z.uuid(),
  title: z.string().trim().min(TASK_TITLE_MIN_LENGTH).max(TASK_TITLE_MAX_LENGTH),
  status: z.enum(TASK_STATUSES),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const taskListSchema = z.array(taskSchema);

export const createTaskSchema = taskSchema.pick({ title: true });

export const updateTaskSchema = taskSchema.pick({ status: true });

export const projectTasksParamsSchema = z.object({ projectId: z.uuid() });

export const taskParamsSchema = z.object({ id: z.uuid() });
