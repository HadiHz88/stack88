import type { z } from 'zod';

import type {
  createTaskSchema,
  projectTasksParamsSchema,
  taskParamsSchema,
  taskSchema,
  updateTaskSchema,
} from './task.schema.js';

export type Task = z.infer<typeof taskSchema>;
export type TaskStatus = Task['status'];
export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type ProjectTasksParams = z.infer<typeof projectTasksParamsSchema>;
export type TaskParams = z.infer<typeof taskParamsSchema>;
