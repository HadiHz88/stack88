import { generateKeyPairSync } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { socialProvidersCredentials } from './auth-env.utils.js';
import { envSchema } from './env.schema.js';
import { parseEnv } from './env.utils.js';

const valid = {
  DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/project_manager_db',
  BETTER_AUTH_SECRET: 'a'.repeat(32),
  API_PUBLIC_URL: 'http://localhost:3000',
  TRUSTED_ORIGINS: 'http://localhost:5174',
  S3_BUCKET: 'project-manager',
  S3_REGION: 'eu-west-3',
  S3_ACCESS_KEY_ID: 'key-id',
  S3_SECRET_ACCESS_KEY: 'secret',
};

describe('parseEnv', () => {
  it('applies the documented defaults', () => {
    const env = parseEnv(valid);

    expect(env.NODE_ENV).toBe('development');
    expect(env.PORT).toBe(3000);
    expect(env.TRUSTED_PROXIES).toEqual([]);
    expect(env.API_DOCS).toBeUndefined();
  });

  it('normalizes http(s) origins and preserves custom URL schemes in TRUSTED_ORIGINS', () => {
    const env = parseEnv({
      ...valid,
      TRUSTED_ORIGINS:
        'https://app.example.com/dashboard/, http://localhost:5173, project-manager://',
    });

    expect(env.TRUSTED_ORIGINS).toEqual([
      'https://app.example.com',
      'http://localhost:5173',
      'project-manager://',
    ]);
  });

  it('rejects an empty or malformed TRUSTED_ORIGINS value', () => {
    expect(() => parseEnv({ ...valid, TRUSTED_ORIGINS: ' , ' })).toThrow(/TRUSTED_ORIGINS/);
    expect(() => parseEnv({ ...valid, TRUSTED_ORIGINS: 'not-an-origin' })).toThrow(
      /TRUSTED_ORIGINS/,
    );
  });

  // Image and auth URLs are built against the origin, so a path would be dropped from them.
  it('takes API_PUBLIC_URL as an origin and refuses one with a path', () => {
    expect(parseEnv({ ...valid, API_PUBLIC_URL: 'https://api.example.com/' }).API_PUBLIC_URL).toBe(
      'https://api.example.com',
    );
    expect(() => parseEnv({ ...valid, API_PUBLIC_URL: 'https://example.com/api' })).toThrow(
      /API_PUBLIC_URL/,
    );
  });

  it('parses TRUSTED_PROXIES and API_DOCS overrides', () => {
    const env = parseEnv({
      ...valid,
      TRUSTED_PROXIES: 'loopback, 10.0.0.0/8',
      API_DOCS: 'true',
    });

    expect(env.TRUSTED_PROXIES).toEqual(['loopback', '10.0.0.0/8']);
    expect(env.API_DOCS).toBe(true);
  });

  it('rejects a secret shorter than 32 characters', () => {
    expect(() => parseEnv({ ...valid, BETTER_AUTH_SECRET: 'too-short' })).toThrow(
      /BETTER_AUTH_SECRET/,
    );
  });

  it('leaves observability off when neither credential is set', () => {
    const env = parseEnv(valid);

    expect(env.OBSERVE_APP_KEY).toBeUndefined();
    expect(env.OBSERVE_APP_SECRET).toBeUndefined();
  });

  it('treats a blank observe credential as unset', () => {
    const env = parseEnv({ ...valid, OBSERVE_APP_KEY: '', OBSERVE_APP_SECRET: '   ' });

    expect(env.OBSERVE_APP_KEY).toBeUndefined();
    expect(env.OBSERVE_APP_SECRET).toBeUndefined();
  });

  it('turns observability on when both credentials are set', () => {
    const env = parseEnv({ ...valid, OBSERVE_APP_KEY: 'key', OBSERVE_APP_SECRET: 'secret' });

    expect(env.OBSERVE_APP_KEY).toBe('key');
    expect(env.OBSERVE_APP_SECRET).toBe('secret');
  });

  it('rejects one observe credential without the other', () => {
    expect(() => parseEnv({ ...valid, OBSERVE_APP_KEY: 'key' })).toThrow(/must be set together/);
    expect(() => parseEnv({ ...valid, OBSERVE_APP_SECRET: 'secret' })).toThrow(
      /must be set together/,
    );
  });

  it('freezes the result so nothing can rewrite the environment later', () => {
    expect(Object.isFrozen(parseEnv(valid))).toBe(true);
  });
});

describe('provider selection', () => {
  it('defaults to the providers that need no credentials', () => {
    const env = parseEnv(valid);

    expect(env.EMAIL_PROVIDER).toBe('log');
    expect(env.CACHE_PROVIDER).toBe('memory');
  });

  it('requires a redis url once that cache provider is chosen', () => {
    expect(() => parseEnv({ ...valid, CACHE_PROVIDER: 'redis' })).toThrow(/REDIS_URL/);

    expect(() =>
      parseEnv({ ...valid, CACHE_PROVIDER: 'redis', REDIS_URL: 'redis://localhost:6379' }),
    ).not.toThrow();
  });

  it('requires the Resend credentials once that provider is chosen', () => {
    expect(() => parseEnv({ ...valid, EMAIL_PROVIDER: 'resend' })).toThrow(/RESEND_API_KEY/);
    expect(() => parseEnv({ ...valid, EMAIL_PROVIDER: 'resend' })).toThrow(/EMAIL_FROM/);

    expect(() =>
      parseEnv({
        ...valid,
        EMAIL_PROVIDER: 'resend',
        EMAIL_FROM: 'noreply@example.com',
        RESEND_API_KEY: 're_key',
      }),
    ).not.toThrow();
  });

  it('ignores credentials belonging to a provider that is not selected', () => {
    expect(() => parseEnv({ ...valid, REDIS_URL: 'redis://localhost:6379' })).not.toThrow();
  });
});

describe('object storage', () => {
  it('requires every S3 credential, since every environment runs on S3', () => {
    for (const name of ['S3_BUCKET', 'S3_REGION', 'S3_ACCESS_KEY_ID', 'S3_SECRET_ACCESS_KEY']) {
      expect(() => parseEnv({ ...valid, [name]: ' ' })).toThrow(new RegExp(name));
    }
  });

  it('leaves the endpoint optional, so AWS needs no value for it', () => {
    expect(parseEnv(valid).S3_ENDPOINT).toBeUndefined();
    expect(parseEnv({ ...valid, S3_ENDPOINT: 'http://localhost:9000' }).S3_ENDPOINT).toBe(
      'http://localhost:9000',
    );
  });
});

describe('sign-in methods', () => {
  it('defaults to password, email codes, passkeys and two-factor, with optional verification', () => {
    const env = parseEnv(valid);

    expect(env.AUTH_METHODS).toEqual(['password', 'email-code', 'passkey', 'two-factor']);
    expect(env.AUTH_EMAIL_VERIFICATION).toBe('optional');
  });

  it('parses a comma-separated list and drops repeats', () => {
    expect(parseEnv({ ...valid, AUTH_METHODS: ' magic-link, email-code,magic-link ' })).toEqual(
      expect.objectContaining({ AUTH_METHODS: ['magic-link', 'email-code'] }),
    );
  });

  it('rejects a method it does not know', () => {
    expect(() => parseEnv({ ...valid, AUTH_METHODS: 'password,sms' })).toThrow(/AUTH_METHODS/);
  });

  it('needs a method people can sign up with', () => {
    expect(() => parseEnv({ ...valid, AUTH_METHODS: 'passkey' })).toThrow(/sign up with/);
  });

  it('refuses two-factor without password, the only sign-in it guards', () => {
    expect(() => parseEnv({ ...valid, AUTH_METHODS: 'email-code,two-factor' })).toThrow(
      /needs password/,
    );
  });

  it('refuses a passkey domain that none of the web origins sit under', () => {
    expect(() =>
      parseEnv({
        ...valid,
        TRUSTED_ORIGINS: 'https://app.example.com',
        AUTH_PASSKEY_RP_ID: 'example.org',
      }),
    ).toThrow(/AUTH_PASSKEY_RP_ID/);
    expect(
      parseEnv({
        ...valid,
        TRUSTED_ORIGINS: 'https://app.example.com',
        AUTH_PASSKEY_RP_ID: 'example.com',
      }).AUTH_PASSKEY_RP_ID,
    ).toBe('example.com');
  });

  it('refuses the log mailer in production when signing in depends on email', () => {
    const production = { ...valid, NODE_ENV: 'production' };

    expect(() => parseEnv({ ...production, AUTH_METHODS: 'magic-link' })).toThrow(/EMAIL_PROVIDER/);
    expect(() => parseEnv({ ...production, AUTH_EMAIL_VERIFICATION: 'required' })).toThrow(
      /EMAIL_PROVIDER/,
    );
    expect(parseEnv(production).EMAIL_PROVIDER).toBe('log');
  });

  it('turns a social provider on with both of its keys, and refuses one alone', () => {
    const google = { AUTH_GOOGLE_CLIENT_ID: 'id', AUTH_GOOGLE_CLIENT_SECRET: 'secret' };

    expect(socialProvidersCredentials(parseEnv(valid))).toEqual({});
    expect(socialProvidersCredentials(parseEnv({ ...valid, ...google }))).toEqual({
      google: { clientId: 'id', clientSecret: 'secret' },
    });
    expect(() => parseEnv({ ...valid, AUTH_GITHUB_CLIENT_ID: 'id' })).toThrow(
      /AUTH_GITHUB_CLIENT_SECRET must be set together/,
    );
  });

  it('takes the Apple key on one line, and refuses a part of the set or another kind of key', () => {
    const pem = (namedCurve: string) =>
      generateKeyPairSync('ec', { namedCurve })
        .privateKey.export({ type: 'pkcs8', format: 'pem' })
        .toString()
        .trim();
    const key = pem('P-256');
    const apple = {
      AUTH_APPLE_CLIENT_ID: 'com.example.web',
      AUTH_APPLE_TEAM_ID: 'TEAM',
      AUTH_APPLE_KEY_ID: 'KEY',
      AUTH_APPLE_PRIVATE_KEY: key.replaceAll('\n', '\\n'),
    };

    expect(socialProvidersCredentials(parseEnv({ ...valid, ...apple }))).toEqual({
      apple: { clientId: 'com.example.web', teamId: 'TEAM', keyId: 'KEY', privateKey: key },
    });
    expect(() => parseEnv({ ...valid, ...apple, AUTH_APPLE_TEAM_ID: '' })).toThrow(
      /AUTH_APPLE_PRIVATE_KEY must be set together/,
    );
    for (const wrong of ['AuthKey_KEY.p8', pem('P-384')]) {
      expect(() => parseEnv({ ...valid, ...apple, AUTH_APPLE_PRIVATE_KEY: wrong })).toThrow(
        /whole content of the \.p8 file/,
      );
    }
  });
});

describe('.env.example', () => {
  it('documents every variable the schema reads', () => {
    const example = readFileSync(new URL('../../.env.example', import.meta.url), 'utf8');
    const documented = new Set(
      example
        .split('\n')
        .map((line) => /^([A-Z0-9_]+)=/.exec(line.trim())?.[1])
        .filter((name): name is string => name !== undefined),
    );

    expect(Object.keys(envSchema.shape).filter((name) => !documented.has(name))).toEqual([]);
  });
});
