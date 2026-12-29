import { createPrivateKey } from 'node:crypto';

import type { AuthEnv, AuthEnvIssue, SocialProvidersCredentials } from './auth-env.types.js';

const HTTP_ORIGIN = /^https?:\/\//;

export function httpOrigins(trustedOrigins: readonly string[]): string[] {
  return trustedOrigins.filter((origin) => HTTP_ORIGIN.test(origin));
}

export function defaultPasskeyRpId(trustedOrigins: readonly string[], baseURL: string): string {
  return new URL(httpOrigins(trustedOrigins)[0] ?? baseURL).hostname;
}

// WebAuthn accepts an origin whose host is the relying party ID or one of its subdomains.
export function originMatchesRpId(origin: string, rpId: string): boolean {
  const { hostname } = new URL(origin);

  return hostname === rpId || hostname.endsWith(`.${rpId}`);
}

export function socialProvidersCredentials(env: AuthEnv): SocialProvidersCredentials {
  const {
    AUTH_GOOGLE_CLIENT_ID: googleId,
    AUTH_GOOGLE_CLIENT_SECRET: googleSecret,
    AUTH_APPLE_CLIENT_ID: appleId,
    AUTH_APPLE_TEAM_ID: teamId,
    AUTH_APPLE_KEY_ID: keyId,
    AUTH_APPLE_PRIVATE_KEY: privateKey,
    AUTH_GITHUB_CLIENT_ID: githubId,
    AUTH_GITHUB_CLIENT_SECRET: githubSecret,
  } = env;

  return {
    ...(googleId && googleSecret
      ? { google: { clientId: googleId, clientSecret: googleSecret } }
      : {}),
    ...(appleId && teamId && keyId && privateKey
      ? { apple: { clientId: appleId, teamId, keyId, privateKey } }
      : {}),
    ...(githubId && githubSecret
      ? { github: { clientId: githubId, clientSecret: githubSecret } }
      : {}),
  };
}

function methodIssues({ AUTH_METHODS: methods }: AuthEnv): AuthEnvIssue[] {
  const issues: AuthEnvIssue[] = [];

  if (!methods.some((method) => ['password', 'email-code', 'magic-link'].includes(method))) {
    issues.push({
      path: 'AUTH_METHODS',
      message: 'AUTH_METHODS needs password, email-code or magic-link to sign up with',
    });
  }

  if (methods.includes('two-factor') && !methods.includes('password')) {
    issues.push({
      path: 'AUTH_METHODS',
      message: 'two-factor only guards password sign-in, so AUTH_METHODS needs password too',
    });
  }

  return issues;
}

function mailerIssues(env: AuthEnv): AuthEnvIssue[] {
  const signInNeedsEmail =
    !env.AUTH_METHODS.includes('password') || env.AUTH_EMAIL_VERIFICATION === 'required';

  return env.NODE_ENV === 'production' && env.EMAIL_PROVIDER === 'log' && signInNeedsEmail
    ? [
        {
          path: 'EMAIL_PROVIDER',
          message:
            'EMAIL_PROVIDER "log" sends nothing, and these AUTH_METHODS need email to sign in',
        },
      ]
    : [];
}

function passkeyIssues(env: AuthEnv): AuthEnvIssue[] {
  if (!env.AUTH_METHODS.includes('passkey')) {
    return [];
  }

  const rpId =
    env.AUTH_PASSKEY_RP_ID ?? defaultPasskeyRpId(env.TRUSTED_ORIGINS, env.API_PUBLIC_URL);
  const covered = httpOrigins(env.TRUSTED_ORIGINS).some((origin) =>
    originMatchesRpId(origin, rpId),
  );

  return covered
    ? []
    : [
        {
          path: 'AUTH_PASSKEY_RP_ID',
          message: `AUTH_PASSKEY_RP_ID "${rpId}" matches none of the http(s) TRUSTED_ORIGINS`,
        },
      ];
}

function socialProviderIssues(env: AuthEnv): AuthEnvIssue[] {
  const groups = [
    ['AUTH_GOOGLE_CLIENT_ID', 'AUTH_GOOGLE_CLIENT_SECRET'],
    ['AUTH_APPLE_CLIENT_ID', 'AUTH_APPLE_TEAM_ID', 'AUTH_APPLE_KEY_ID', 'AUTH_APPLE_PRIVATE_KEY'],
    ['AUTH_GITHUB_CLIENT_ID', 'AUTH_GITHUB_CLIENT_SECRET'],
  ] as const;

  return groups.flatMap((names) => {
    const missing = names.filter((name) => env[name] === undefined);
    const [path] = missing;

    return path === undefined || missing.length === names.length
      ? []
      : [
          {
            path,
            message: `${names.slice(0, -1).join(', ')} and ${names.at(-1)} must be set together, or all left unset`,
          },
        ];
  });
}

function isP256PrivateKey(pem: string): boolean {
  try {
    return createPrivateKey(pem).asymmetricKeyDetails?.namedCurve === 'prime256v1';
  } catch {
    return false;
  }
}

function appleKeyIssues({ AUTH_APPLE_PRIVATE_KEY: key }: AuthEnv): AuthEnvIssue[] {
  return key === undefined || isP256PrivateKey(key)
    ? []
    : [
        {
          path: 'AUTH_APPLE_PRIVATE_KEY',
          message: 'AUTH_APPLE_PRIVATE_KEY must be the whole content of the .p8 file from Apple',
        },
      ];
}

export function authEnvIssues(env: AuthEnv): AuthEnvIssue[] {
  return [
    ...methodIssues(env),
    ...mailerIssues(env),
    ...passkeyIssues(env),
    ...socialProviderIssues(env),
    ...appleKeyIssues(env),
  ];
}
