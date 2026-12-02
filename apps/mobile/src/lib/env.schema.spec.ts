import { describe, expect, it } from 'vitest';

import { parseMobileEnv } from './env.schema';

describe('parseMobileEnv', () => {
  it('defaults to http://localhost:3000 when unset', () => {
    expect(parseMobileEnv({})).toEqual({ EXPO_PUBLIC_API_URL: 'http://localhost:3000' });
  });

  it('normalizes EXPO_PUBLIC_API_URL to a bare origin', () => {
    expect(parseMobileEnv({ EXPO_PUBLIC_API_URL: 'https://api.example.com/v1/' })).toEqual({
      EXPO_PUBLIC_API_URL: 'https://api.example.com',
    });
  });

  it('throws on an invalid URL', () => {
    expect(() => parseMobileEnv({ EXPO_PUBLIC_API_URL: 'not-a-url' })).toThrow(
      /Invalid mobile environment variables/,
    );
  });
});
