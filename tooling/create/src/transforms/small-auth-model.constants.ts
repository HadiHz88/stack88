import type { SnippetEdits } from './transforms.types.js';

export const SMALL_AUTH_MODEL_EDITS: SnippetEdits = {
  'apps/web/src/features/auth/model/auth.constants.ts': [
    [/import type \{ SocialProvider \} .*\n\n/, ''],
    ['{ AuthMessageKey, SignInPrimaryMethod }', '{ AuthMessageKey }'],
    [/import \{ TOTP_UNAVAILABLE_CODE \} .*\n/, ''],
    [/export const AUTH_PASSKEY_NAME_MAX_LENGTH .*\n/, ''],
    [/export const AUTH_QR_QUIET_ZONE .*\n/, ''],
    [/export const SIGN_IN_PRIMARY_METHODS[\s\S]*?(?=export const RESET_PASSWORD_PATH)/, ''],
    [/export const SOCIAL_ERROR_PATH[\s\S]*?(?=export const AUTH_HOME_REDIRECT)/, ''],
    [/ *PASSKEYS: .*\n *ACCOUNTS: .*\n/, ''],
    [/ *'validation\.codeRequired',\n/, ''],
    [/ *INVALID_BACKUP_CODE: .*\n/g, ''],
    [/ *INVALID_TWO_FACTOR_COOKIE[\s\S]*?\[TOTP_UNAVAILABLE_CODE\]: .*\n/, ''],
    [/\/\/ The browser reports these [\s\S]*?\nexport const PASSKEY_CANCELLED_CODES .*\n\n/, ''],
    [/export const PASSWORD_CONFIRM_ERROR_FIELDS[\s\S]*?\} as const;\n\n/, ''],
  ],
  'apps/web/src/features/auth/model/auth.schema.ts': [
    [/ *AUTH_PASSKEY_NAME_MAX_LENGTH,\n/, ''],
    [/export const passwordlessSignUpFormSchema .*\n\n/, ''],
    [/export const emailFormSchema[\s\S]*?\n\}\);\n\n/, ''],
    [/\/\/ Backup codes are not six digits[\s\S]*?(?=export const authRedirectSearchSchema)/, ''],
    [/export const signInErrorSearchSchema[\s\S]*?\n\}\);\n\n/, ''],
  ],
  'apps/web/src/features/auth/model/auth.types.ts': [
    [/import type \{ SocialProvider \} .*\n\n/, ''],
    [/export type PasswordlessSignUpInput [\s\S]*?(?=export type ResetPasswordInput)/, ''],
  ],
};
