import { describe, expect, it } from 'vitest';

import { parseRedirectTarget } from './redirect-target.utils';

const HOME = { pathname: '/', search: {} };

describe('parseRedirectTarget', () => {
  it('keeps a path and its query', () => {
    expect(parseRedirectTarget('/posts?tag=news')).toEqual({
      pathname: '/posts',
      search: { tag: 'news' },
    });
  });

  it('falls back home for a missing or relative target', () => {
    expect(parseRedirectTarget(undefined)).toEqual(HOME);
    expect(parseRedirectTarget('posts')).toEqual(HOME);
  });

  it('rejects foreign origins', () => {
    expect(parseRedirectTarget('https://evil.example/steal')).toEqual(HOME);
    expect(parseRedirectTarget('//evil.example/steal')).toEqual(HOME);
    expect(parseRedirectTarget('/\\evil.example/steal')).toEqual(HOME);
  });

  it('rejects auth routes so the guard cannot loop', () => {
    expect(parseRedirectTarget('/sign-in')).toEqual(HOME);
    expect(parseRedirectTarget('/sign-up')).toEqual(HOME);
    expect(parseRedirectTarget('/forgot-password')).toEqual(HOME);
    expect(parseRedirectTarget('/reset-password?token=abc')).toEqual(HOME);
    expect(parseRedirectTarget('/verify-email?email=ada%40example.com')).toEqual(HOME);
    expect(parseRedirectTarget('/sign-in/two-factor')).toEqual(HOME);
  });

  it('keeps a page whose name only starts like an auth route', () => {
    expect(parseRedirectTarget('/sign-inbox')).toEqual({ pathname: '/sign-inbox', search: {} });
  });
});
