import { getDrizzleToken } from '@nestjs/drizzle';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';

import { CategoriesService } from './categories.service.js';

const row = {
  id: '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13',
  name: 'Example',
  slug: 'example',
  createdAt: new Date('2026-08-25T10:00:00.000Z'),
  updatedAt: new Date('2026-08-25T11:30:00.000Z'),
};

async function serviceReturning(rows: (typeof row)[], total: number) {
  const select = {
    from() {
      return this;
    },
    where() {
      return this;
    },
    orderBy() {
      return this;
    },
    limit() {
      return this;
    },
    offset: () => Promise.resolve(rows),
  };
  const moduleRef = await Test.createTestingModule({
    providers: [
      CategoriesService,
      {
        provide: getDrizzleToken(),
        useValue: { select: () => select, $count: () => Promise.resolve(total) },
      },
    ],
  }).compile();

  return moduleRef.get(CategoriesService);
}

describe('CategoriesService', () => {
  it('returns a page of rows in the shape of the shared schema', async () => {
    const service = await serviceReturning([row], 1);

    await expect(service.list({ page: 1, pageSize: 20, sort: '-createdAt' })).resolves.toEqual({
      items: [
        {
          id: row.id,
          name: 'Example',
          slug: 'example',
          createdAt: '2026-08-25T10:00:00.000Z',
          updatedAt: '2026-08-25T11:30:00.000Z',
        },
      ],
      total: 1,
      page: 1,
      pageSize: 20,
    });
  });

  it('keeps the total when the page is past the end', async () => {
    const service = await serviceReturning([], 1);

    await expect(service.list({ page: 5, pageSize: 20, sort: 'name' })).resolves.toEqual({
      items: [],
      total: 1,
      page: 5,
      pageSize: 20,
    });
  });
});
