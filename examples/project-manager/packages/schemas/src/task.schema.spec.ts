import { describe, expect, it } from 'vitest';

import { TASK_TITLE_MAX_LENGTH } from './task.constants.js';
import { createTaskSchema, updateTaskSchema } from './task.schema.js';

describe('createTaskSchema', () => {
  it('trims the title', () => {
    expect(createTaskSchema.parse({ title: '  Write the copy ' })).toEqual({
      title: 'Write the copy',
    });
  });

  it('rejects a blank title and one over the limit', () => {
    const tooLong = 'a'.repeat(TASK_TITLE_MAX_LENGTH + 1);

    expect(createTaskSchema.safeParse({ title: '   ' }).success).toBe(false);
    expect(createTaskSchema.safeParse({ title: tooLong }).success).toBe(false);
  });
});

describe('updateTaskSchema', () => {
  it('rejects a status outside the list', () => {
    expect(updateTaskSchema.safeParse({ status: 'done' }).success).toBe(true);
    expect(updateTaskSchema.safeParse({ status: 'blocked' }).success).toBe(false);
  });
});
