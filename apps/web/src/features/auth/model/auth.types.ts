import type { ParseKeys } from 'i18next';

export type AuthValidationKey = Extract<ParseKeys<'auth'>, `validation.${string}`>;

export type AuthMessageKey = Extract<
  ParseKeys<'auth'>,
  `validation.${string}` | `errors.${string}`
>;

export type AuthErrorPayload = {
  code?: string | undefined;
  message?: string | undefined;
  status?: number | undefined;
  statusText?: string | undefined;
};

export type RedirectTarget = {
  pathname: string;
  search: Record<string, string>;
};

export type SignInInput = {
  email: string;
  password: string;
};

export type SignUpInput = {
  name: string;
  email: string;
  password: string;
};

export type ResetPasswordInput = {
  token: string;
  newPassword: string;
};

export type UpdateProfileInput = {
  name: string;
};

export type ChangePasswordInput = {
  currentPassword: string;
  newPassword: string;
};

export type ActiveSession = {
  id: string;
  token: string;
  createdAt: Date;
  userAgent?: string | null;
  ipAddress?: string | null;
};

export type AdminUserRole = 'admin' | 'user';

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  role?: string | null;
  banned?: boolean | null;
  createdAt: Date;
};
