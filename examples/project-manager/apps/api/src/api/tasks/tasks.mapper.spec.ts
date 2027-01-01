import { describe, expect, it } from 'vitest';

import { toTask } from './tasks.mapper.js';

const row = {
  id: '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13',
  projectId: '0b8e2f4a-6c1d-4e3b-9a7f-1d2c3b4a5e6f',
  title: 'Write the copy',
  status: 'in_progress' as const,
  createdAt: new Date('2026-08-25T10:00:00.000Z'),
  updatedAt: new Date('2026-08-25T11:30:00.000Z'),
};

describe('toTask', () => {
  it('writes the dates as ISO strings', () => {
    expect(toTask(row)).toEqual({
      id: row.id,
      title: 'Write the copy',
      status: 'in_progress',
      createdAt: '2026-08-25T10:00:00.000Z',
      updatedAt: '2026-08-25T11:30:00.000Z',
    });
  });
});
