import { describe, expect, it } from 'vitest';

import { magicLinkCallbacks } from './magic-link.utils';

const ORIGIN = 'https://app.example.com';

describe('magicLinkCallbacks', () => {
  it('returns to the page that asked for sign-in, with its query', () => {
    expect(magicLinkCallbacks('/settings?tab=security', ORIGIN)).toEqual({
      callbackURL: 'https://app.example.com/settings?tab=security',
      newUserCallbackURL: 'https://app.example.com/settings?tab=security',
      errorCallbackURL:
        'https://app.example.com/sign-in/link?redirect=%2Fsettings%3Ftab%3Dsecurity',
    });
  });

  it('falls back to home for a target on another site', () => {
    expect(magicLinkCallbacks('https://evil.example/', ORIGIN).callbackURL).toBe(
      'https://app.example.com/',
    );
  });
});
