import { describe, expect, it } from 'vitest';

import { MEMBERS } from './ui-examples.constants';
import { queryMembers } from './ui-examples.utils';

describe('queryMembers', () => {
  it('returns one page and the full count', () => {
    const { rows, total } = queryMembers({ pageSize: 10, page: 2 });

    expect(total).toBe(MEMBERS.length);
    expect(rows).toHaveLength(MEMBERS.length - 10);
  });

  it('sorts either way', () => {
    expect(queryMembers({}).rows[0]?.name).toBe('Ada Lovelace');
    expect(queryMembers({ sort: '-joined' }).rows[0]?.name).toBe('Radia Perlman');
  });

  it('filters by name, whatever the case', () => {
    expect(queryMembers({ q: 'HOPPER' }).rows.map((member) => member.name)).toEqual([
      'Grace Hopper',
    ]);
  });
});
