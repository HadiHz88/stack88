import { describe, expect, it } from 'vitest';

import { signInCallbacks } from './sign-in-callbacks.utils';

const ORIGIN = 'https://app.example.com';

describe('signInCallbacks', () => {
  it('returns to the page that asked for sign-in, with its query', () => {
    expect(signInCallbacks('/settings?tab=security', ORIGIN, '/sign-in/link')).toEqual({
      callbackURL: 'https://app.example.com/settings?tab=security',
      newUserCallbackURL: 'https://app.example.com/settings?tab=security',
      errorCallbackURL:
        'https://app.example.com/sign-in/link?redirect=%2Fsettings%3Ftab%3Dsecurity',
    });
  });

  it('falls back to home for a target on another site', () => {
    expect(signInCallbacks('https://evil.example/', ORIGIN, '/sign-in').callbackURL).toBe(
      'https://app.example.com/',
    );
  });
});
