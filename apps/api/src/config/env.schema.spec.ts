import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { envSchema, parseEnv } from './env.schema.js';

const valid = {
  DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/monostack_kit',
  BETTER_AUTH_SECRET: 'a'.repeat(32),
  BETTER_AUTH_URL: 'http://localhost:3000',
  WEB_URL: 'http://localhost:5174',
};

const s3 = {
  S3_BUCKET: 'monostack-kit',
  S3_REGION: 'eu-west-3',
  S3_ACCESS_KEY_ID: 'key-id',
  S3_SECRET_ACCESS_KEY: 'secret',
};

describe('parseEnv', () => {
  it('applies the documented defaults', () => {
    const env = parseEnv(valid);

    expect(env.NODE_ENV).toBe('development');
    expect(env.PORT).toBe(3000);
  });

  it('normalizes WEB_URL to a bare origin', () => {
    expect(parseEnv({ ...valid, WEB_URL: 'https://app.example.com/dashboard/' }).WEB_URL).toBe(
      'https://app.example.com',
    );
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
    expect(env.STORAGE_PROVIDER).toBe('local');
    expect(env.STORAGE_LOCAL_DIR).toBe('.storage');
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

  it('requires the S3 credentials once that provider is chosen', () => {
    expect(() => parseEnv({ ...valid, STORAGE_PROVIDER: 's3' })).toThrow(/S3_BUCKET/);

    expect(() => parseEnv({ ...valid, STORAGE_PROVIDER: 's3', ...s3 })).not.toThrow();
  });

  it('leaves the S3 endpoint optional, so AWS needs no value for it', () => {
    expect(parseEnv({ ...valid, STORAGE_PROVIDER: 's3', ...s3 }).S3_ENDPOINT).toBeUndefined();
  });

  it('ignores credentials belonging to a provider that is not selected', () => {
    expect(() => parseEnv({ ...valid, S3_BUCKET: 'leftover' })).not.toThrow();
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
