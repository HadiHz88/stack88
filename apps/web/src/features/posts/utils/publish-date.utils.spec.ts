import { afterEach, describe, expect, it, vi } from 'vitest';

import { fromDateTimeInput, toDateTimeInput } from './publish-date.utils';

afterEach(() => vi.unstubAllEnvs());

describe('publish date input', () => {
  it.each([
    ['America/New_York', '2027-01-05T03:30'],
    ['Asia/Kolkata', '2027-01-05T14:00'],
    ['UTC', '2027-01-05T08:30'],
  ])('shows the wall clock of %s and reads it back', (zone, wallClock) => {
    vi.stubEnv('TZ', zone);
    const publishAt = '2027-01-05T08:30:00.000Z';

    expect(toDateTimeInput(new Date(publishAt))).toBe(wallClock);
    expect(fromDateTimeInput(wallClock)).toBe(publishAt);
  });

  it('uses the offset of the date itself, not of today', () => {
    vi.stubEnv('TZ', 'Europe/Paris');

    expect(toDateTimeInput(new Date('2027-01-05T08:00:00.000Z'))).toBe('2027-01-05T09:00');
    expect(toDateTimeInput(new Date('2027-07-05T08:00:00.000Z'))).toBe('2027-07-05T10:00');
  });
});
