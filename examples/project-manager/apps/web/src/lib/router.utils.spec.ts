import { describe, expect, it } from 'vitest';

import { isAuthPath } from './router.utils';

// TanStack Router file names: `.` separates segments, a trailing `_` only opts out of nesting.
const authPagePaths = Object.keys(import.meta.glob('/src/routes/_auth/*.tsx')).map(
  (file) =>
    `/${(file.split('/').at(-1) ?? '')
      .replace(/\.tsx$/, '')
      .replaceAll('_.', '/')
      .replaceAll('.', '/')}`,
);

describe('isAuthPath', () => {
  it('covers every page under routes/_auth', () => {
    expect(authPagePaths).toContain('/sign-in/link');
    expect(authPagePaths).toContain('/verify-email');

    expect(authPagePaths.filter((path) => !isAuthPath(path))).toEqual([]);
  });

  it('matches a path or one of its subpaths, never a longer name', () => {
    expect(isAuthPath('/sign-in')).toBe(true);
    expect(isAuthPath('/sign-in/')).toBe(true);
    expect(isAuthPath('/sign-in/code')).toBe(true);
    expect(isAuthPath('/sign-inx')).toBe(false);
    expect(isAuthPath('/sign-up-later')).toBe(false);
    expect(isAuthPath('/settings')).toBe(false);
    expect(isAuthPath('/')).toBe(false);
  });
});
