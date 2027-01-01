import type { ParseKeys } from 'i18next';

import type { SocialProvider } from '@project-manager/schemas';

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
  requestId?: string | undefined;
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
  socialProviders: SocialProvider[];
  primary: SignInPrimaryMethod | null;
};

export type SignInCallbacks = {
  callbackURL: string;
  newUserCallbackURL: string;
  errorCallbackURL: string;
};

export type TwoFactorMethod = 'totp' | 'backup';

export type TwoFactorEnableStep = 'password' | 'scan' | 'backupCodes';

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

export type LinkedAccount = {
  id: string;
  providerId: string;
};

export type QrCodeMatrix = {
  path: string;
  size: number;
};

export type ResetPasswordInput = {
  token: string;
  newPassword: string;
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

export type UserAgentSummary = {
  browser: string | null;
  os: string | null;
  isMobile: boolean;
};

export type CodeInputBinding = {
  name: string;
  value: string;
  onChange: (value: unknown) => void;
  onBlur: () => void;
  ref: (element: HTMLInputElement | null) => void;
};
