const AUTH = 'apps/web/src/features/auth';

export const SMALL_REPORT_LINE =
  'extra ways to sign in and the component catalogue from apps/web (a full start keeps them)';

const EXTRA_SIGN_IN_COMPONENTS = [
  'AddPasskeyDialog',
  'BackupCodeField',
  'BackupCodesDialog',
  'BackupCodesList',
  'EmailCodeSignInForm',
  'EmailCodeVerifyForm',
  'EmailCodeVerifyForm.spec',
  'EmailStepForm',
  'MagicLinkSent',
  'MagicLinkSignInForm',
  'PasskeyRow',
  'PasskeysCard',
  'PasswordConfirmForm',
  'PasswordSettings',
  'PasswordSettings.spec',
  'PasswordlessSignUpForm',
  'SetPasswordCard',
  'SignInAlternatives',
  'SignInMethods',
  'SignInMethods.spec',
  'SignUpMethods',
  'SocialSignInButtons',
  'TotpQrCode',
  'TwoFactorCard',
  'TwoFactorChallengeForm',
  'TwoFactorChallengeForm.spec',
  'TwoFactorDisableDialog',
  'TwoFactorEnableDialog',
] as const;

const EXTRA_SIGN_IN_HOOKS = [
  'useAuthMethods',
  'useBackupCodesRegenerate',
  'useCopyCodes',
  'useEmailCodeSignIn',
  'useHasPassword',
  'useMagicLinkSignIn',
  'usePasskeyAdd',
  'usePasskeyDelete',
  'usePasskeySignIn',
  'usePasskeys',
  'usePasswordConfirm',
  'usePasswordlessSignUp',
  'useSecuritySettings',
  'useSendSignInCode',
  'useSetPassword',
  'useSocialSignIn',
  'useTwoFactorChallenge',
  'useTwoFactorDisable',
  'useTwoFactorEnable',
  'useTwoFactorSettings',
] as const;

const EXTRA_SIGN_IN_UTILS = [
  'auth-config.utils',
  'auth-config.utils.spec',
  'auth-route.utils',
  'auth-route.utils.spec',
  'passkey.utils',
  'qr-code.utils',
  'qr-code.utils.spec',
  'sign-in-callbacks.utils',
  'sign-in-callbacks.utils.spec',
  'two-factor.utils',
  'two-factor.utils.spec',
] as const;

export const SMALL_PATHS = [
  ...EXTRA_SIGN_IN_COMPONENTS.map((name) => `${AUTH}/components/${name}.tsx`),
  ...EXTRA_SIGN_IN_HOOKS.map((name) => `${AUTH}/hooks/${name}.ts`),
  ...EXTRA_SIGN_IN_UTILS.map((name) => `${AUTH}/utils/${name}.ts`),
  `${AUTH}/model/two-factor.constants.ts`,
  'apps/web/src/routes/_auth/sign-in_.code.tsx',
  'apps/web/src/routes/_auth/sign-in_.link.tsx',
  'apps/web/src/routes/_auth/sign-in_.two-factor.tsx',
  'apps/web/src/features/ui-catalog',
  'apps/web/src/routes/_dev',
  'apps/web/src/routes/_dev.tsx',
  'apps/web/src/shared/components/layout/DevHeader.tsx',
] as const;

export const SMALL_ROUTES = [
  'AuthSignInCode',
  'AuthSignInLink',
  'AuthSignInTwoFactor',
  'Dev',
] as const;

export const SMALL_WEB_DEPENDENCIES = ['@better-auth/passkey', 'uqr'] as const;
