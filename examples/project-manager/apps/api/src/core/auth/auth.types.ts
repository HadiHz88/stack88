import type { createAuth } from '../../lib/better-auth/better-auth.factory.js';

export type Auth = ReturnType<typeof createAuth>;

// Owned here rather than inferred from better-auth, so domains depend on this shape alone;
// auth.types.spec.ts fails typecheck when better-auth's session stops fitting it.
export type SessionUser = {
  id: string;
  email: string;
  name: string;
  emailVerified: boolean;
  image?: string | null;
  role?: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type AuthSession = {
  user: SessionUser;
  session: {
    id: string;
    userId: string;
    expiresAt: Date;
  };
};

export type AuthOpenApiFragment = {
  paths: Record<string, unknown>;
  schemas: Record<string, unknown>;
  sessionCookieName: string;
};

export type EmailChangeCodeOptions = {
  isTaken: boolean;
  locale: string | undefined;
};
