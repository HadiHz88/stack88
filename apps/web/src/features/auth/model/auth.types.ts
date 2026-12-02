import type { ParseKeys } from 'i18next';

export type AuthValidationKey = Extract<ParseKeys<'auth'>, `validation.${string}`>;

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
