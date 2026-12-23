import type { ParseKeys } from 'i18next';

export type AuthMode = 'sign-in' | 'sign-up';

export type AuthValidationKey = Extract<ParseKeys<'auth'>, `validation.${string}`>;

export type AuthMessageKey = Extract<
  ParseKeys<['auth', 'common']>,
  `validation.${string}` | `mobileApp.${string}` | `errors.${string}` | `common:errors.${string}`
>;

export type AuthSubmitResult = { messageKey?: AuthMessageKey };
