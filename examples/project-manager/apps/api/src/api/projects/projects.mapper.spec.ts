import { describe, expect, it } from 'vitest';

import { toProject } from './projects.mapper.js';

const row = {
  id: '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13',
  userId: '0b8e2f4a-6c1d-4e3b-9a7f-1d2c3b4a5e6f',
  name: 'Website',
  createdAt: new Date('2026-08-25T10:00:00.000Z'),
  updatedAt: new Date('2026-08-25T11:30:00.000Z'),
};

describe('toProject', () => {
  it('writes the dates as ISO strings and keeps the owner private', () => {
    expect(toProject(row)).toEqual({
      id: row.id,
      name: 'Website',
      createdAt: '2026-08-25T10:00:00.000Z',
      updatedAt: '2026-08-25T11:30:00.000Z',
    });
  });

  it('refuses a row the contract would reject', () => {
    expect(() => toProject({ ...row, name: '' })).toThrow('name');
  });
});
