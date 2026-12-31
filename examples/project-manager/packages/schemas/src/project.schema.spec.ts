import { describe, expect, it } from 'vitest';

import { PAGE_SIZE_DEFAULT } from './page.constants.js';
import { projectListQuerySchema, projectPageSchema, projectSchema } from './project.schema.js';

const validProject = {
  id: '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13',
  name: 'Example',
  createdAt: '2026-08-25T10:00:00.000Z',
  updatedAt: '2026-08-25T10:00:00.000Z',
};

describe('projectSchema', () => {
  it('accepts a well-formed project', () => {
    expect(projectSchema.parse(validProject)).toEqual(validProject);
  });

  it('rejects a blank name', () => {
    expect(() => projectSchema.parse({ ...validProject, name: '   ' })).toThrow();
  });

  it('rejects a non-uuid id', () => {
    expect(() => projectSchema.parse({ ...validProject, id: 'project_1' })).toThrow();
  });
});

describe('projectListQuerySchema', () => {
  it('defaults to the first page, newest first', () => {
    expect(projectListQuerySchema.parse({})).toEqual({
      page: 1,
      pageSize: PAGE_SIZE_DEFAULT,
      sort: '-createdAt',
    });
  });

  it('rejects a sort key outside the allowed fields', () => {
    expect(() => projectListQuerySchema.parse({ sort: 'id' })).toThrow();
  });
});

describe('projectPageSchema', () => {
  it('accepts an empty page', () => {
    const empty = { items: [], total: 0, page: 1, pageSize: PAGE_SIZE_DEFAULT };

    expect(projectPageSchema.parse(empty)).toEqual(empty);
  });
});
