import type { ParseKeys } from 'i18next';

export type AuthMode = 'sign-in' | 'sign-up';

export type AuthValidationKey = Extract<ParseKeys<'auth'>, `validation.${string}`>;

type AuthMessageKey = Extract<ParseKeys<'auth'>, `validation.${string}` | `mobileApp.${string}`>;

export type AuthSubmitResult = { messageKey?: AuthMessageKey; message?: string };
