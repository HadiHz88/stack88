import { z } from 'zod';

import { DEFAULT_EMAIL_VERIFICATION, EMAIL_VERIFICATION_MODES } from '@stack88/schemas';

import { authMethodsSchema } from './auth-env.schema.js';

const optional = z
  .string()
  .optional()
  .transform((value) => (value !== undefined && value.trim() !== '' ? value.trim() : undefined));

const optionalBoolean = optional.pipe(
  z
    .enum(['true', 'false'])
    .optional()
    .transform((value) => (value === undefined ? undefined : value === 'true')),
);

const optionalUrl = optional.pipe(z.url().optional());

const optionalEmail = optional.pipe(z.email().optional());

const optionalRedisUrl = optional.pipe(
  z
    .url({ protocol: /^rediss?$/, error: 'REDIS_URL must be a redis:// or rediss:// URL' })
    .optional(),
);

const originEntrySchema = z.string().transform((entry, ctx) => {
  if (/^https?:\/\//.test(entry)) {
    const parsed = URL.parse(entry);
    if (!parsed) {
      ctx.addIssue({ code: 'custom', message: `Invalid origin URL: "${entry}"` });
      return z.NEVER;
    }
    return parsed.origin;
  }

  // Allow custom URL schemes for native mobile apps (e.g. `myapp://`).
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(entry)) {
    return entry;
  }

  ctx.addIssue({
    code: 'custom',
    message: `Origin "${entry}" must be an http(s) URL or a custom URL scheme`,
  });
  return z.NEVER;
});

const trustedOriginsSchema = z
  .string()
  .transform((value) =>
    value
      .split(',')
      .map((entry) => entry.trim())
      .filter((entry) => entry.length > 0),
  )
  .pipe(z.array(originEntrySchema).min(1, { error: 'At least one trusted origin is required' }));

const trustedProxiesSchema = optional.transform((value) =>
  value === undefined
    ? []
    : value
        .split(',')
        .map((entry) => entry.trim())
        .filter((entry) => entry.length > 0),
);

export const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(3000),
    DATABASE_URL: z.url({
      protocol: /^postgres(?:ql)?$/,
      error: 'DATABASE_URL must be a postgres:// or postgresql:// URL',
    }),
    BETTER_AUTH_SECRET: z.string().min(32),
    BETTER_AUTH_URL: z.url(),
    TRUSTED_ORIGINS: trustedOriginsSchema,
    TRUSTED_PROXIES: trustedProxiesSchema,
    API_DOCS: optionalBoolean,
    AUTH_METHODS: optional.pipe(authMethodsSchema),
    AUTH_EMAIL_VERIFICATION: optional.pipe(
      z.enum(EMAIL_VERIFICATION_MODES).default(DEFAULT_EMAIL_VERIFICATION),
    ),
    AUTH_PASSKEY_RP_ID: optional,
    OBSERVE_APP_KEY: optional,
    OBSERVE_APP_SECRET: optional,
    EMAIL_PROVIDER: z.enum(['log', 'resend']).default('log'),
    EMAIL_FROM: optionalEmail,
    RESEND_API_KEY: optional,
    STORAGE_PROVIDER: z.enum(['local', 's3']).default('local'),
    STORAGE_LOCAL_DIR: z.string().min(1).default('.storage'),
    S3_BUCKET: optional,
    S3_REGION: optional,
    S3_ACCESS_KEY_ID: optional,
    S3_SECRET_ACCESS_KEY: optional,
    S3_ENDPOINT: optionalUrl,
    CACHE_PROVIDER: z.enum(['memory', 'redis']).default('memory'),
    REDIS_URL: optionalRedisUrl,
  })
  .refine(
    (value) => (value.OBSERVE_APP_KEY === undefined) === (value.OBSERVE_APP_SECRET === undefined),
    {
      error: 'OBSERVE_APP_KEY and OBSERVE_APP_SECRET must be set together, or both left unset',
      path: ['OBSERVE_APP_KEY'],
    },
  )
  .superRefine((value, ctx) => {
    const requireAll = (names: readonly (keyof typeof value)[], because: string): void => {
      for (const name of names) {
        if (value[name] === undefined) {
          ctx.addIssue({
            code: 'custom',
            message: `${name} is required when ${because}`,
            path: [name],
          });
        }
      }
    };

    if (value.EMAIL_PROVIDER === 'resend') {
      requireAll(['EMAIL_FROM', 'RESEND_API_KEY'], 'EMAIL_PROVIDER is "resend"');
    }

    if (value.STORAGE_PROVIDER === 's3') {
      requireAll(
        ['S3_BUCKET', 'S3_REGION', 'S3_ACCESS_KEY_ID', 'S3_SECRET_ACCESS_KEY'],
        'STORAGE_PROVIDER is "s3"',
      );
    }

    if (value.CACHE_PROVIDER === 'redis') {
      requireAll(['REDIS_URL'], 'CACHE_PROVIDER is "redis"');
    }
  });

export type Env = Readonly<z.infer<typeof envSchema>>;
