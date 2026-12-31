import type { TFunction } from 'i18next';

import { ApiError } from '@project-manager/contracts/client';
import type { IdentityProof } from '@project-manager/schemas';

import {
  IDENTITY_ERROR_FIELDS,
  IDENTITY_VALIDATION_KEYS,
} from '$/features/users/model/identity.constants';
import type {
  IdentityFormField,
  IdentityFormValues,
  IdentityValidationKey,
} from '$/features/users/model/identity.types';

const VALIDATION_KEYS: ReadonlySet<string> = new Set<IdentityValidationKey>(
  Object.values(IDENTITY_VALIDATION_KEYS),
);

const ERROR_FIELDS: Readonly<Partial<Record<string, IdentityFormField>>> = IDENTITY_ERROR_FIELDS;

function isIdentityValidationKey(message: string): message is IdentityValidationKey {
  return VALIDATION_KEYS.has(message);
}

// The API refuses an empty field, so only the ones this account was asked for are sent.
export function toIdentityProof({
  password,
  code,
  twoFactorCode,
}: IdentityFormValues): IdentityProof {
  return {
    ...(password === '' ? {} : { password }),
    ...(code === '' ? {} : { code }),
    ...(twoFactorCode === '' ? {} : { twoFactorCode }),
  };
}

export function identityErrorField(error: unknown): IdentityFormField | undefined {
  return error instanceof ApiError && error.errorCode !== undefined
    ? ERROR_FIELDS[error.errorCode]
    : undefined;
}

// A message that is not one of the form's own keys came from the API, already translated.
export function identityFieldErrorMessage(
  t: TFunction<'users'>,
  message: string | undefined,
): string | undefined {
  return message !== undefined && isIdentityValidationKey(message) ? t(message) : message;
}
