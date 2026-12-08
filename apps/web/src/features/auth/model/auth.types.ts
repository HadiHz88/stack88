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

export type PasswordlessSignUpInput = Omit<SignUpInput, 'password'>;

export type SignInPrimaryMethod = 'password' | 'email-code' | 'magic-link';

export type AuthMethodFlags = {
  password: boolean;
  emailCode: boolean;
  magicLink: boolean;
  passkey: boolean;
  twoFactor: boolean;
  confirmsEmail: boolean;
  primary: SignInPrimaryMethod | null;
};

export type MagicLinkCallbacks = {
  callbackURL: string;
  newUserCallbackURL: string;
  errorCallbackURL: string;
};

export type TwoFactorMethod = 'totp' | 'otp' | 'backup';

export type TwoFactorInput = {
  code: string;
  trustDevice: boolean;
};

export type TwoFactorSetup = {
  totpURI: string;
  backupCodes: string[];
};

export type UserPasskey = {
  id: string;
  name?: string | null;
  createdAt: Date;
};

export type QrCodeMatrix = {
  path: string;
  size: number;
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

export type AdminConfirmation = {
  kind: 'ban' | 'makeAdmin' | 'removeAdmin';
  user: AdminUser;
};

export type AdminBulkKind = 'role' | 'ban';

export type AdminBulkRequest = {
  kind: AdminBulkKind;
  users: readonly AdminUser[];
};

export type AdminBulkResult = {
  updated: number;
  failed: number;
};

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role?: string | null;
  banned?: boolean | null;
  createdAt: Date;
};

export type AdminUsersPage = {
  users: AdminUser[];
  total: number;
};

export type UserAgentSummary = {
  browser: string | null;
  os: string | null;
  isMobile: boolean;
};
