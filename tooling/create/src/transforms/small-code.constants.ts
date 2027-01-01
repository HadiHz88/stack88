import type { SnippetEdits } from './transforms.types.js';

const REQUIRE_PASSWORD_EDITS = [
  [/import \{ requireAuthMethod \} from .*\n/, ''],
  [/ *beforeLoad: .*requireAuthMethod.*\n/, ''],
] as const;

// These run after the desktop shell's own cuts, so a snippet has to match with and without it.
export const SMALL_CODE_EDITS: SnippetEdits = {
  'apps/api/.env.example': [['\nAUTH_METHODS=\n', '\nAUTH_METHODS=password\n']],
  'apps/web/.oxlintrc.json': [[/,\s*"overrides": \[[\s\S]*\](?=\s*\}\s*$)/, '']],
  'apps/web/src/features/auth/api/auth-client.ts': [
    [/import \{ passkeyClient \} .*\n/, ''],
    [/\s*magicLinkClient,\s*twoFactorClient,/, ''],
    [/ *magicLinkClient\(\),\n *twoFactorClient\(\),\n *passkeyClient\(\),\n/, ''],
  ],
  'apps/web/src/features/auth/components/SecuritySettings.tsx': [
    [/import \{ PasskeysCard \} .*\n/, ''],
    [
      /import \{ PasswordSettings \} .*\n/,
      "import { ChangePasswordForm } from '$/features/auth/components/ChangePasswordForm';\n",
    ],
    [/import \{ TwoFactorCard \} .*\n/, ''],
    [/import \{ useSecuritySettings \} .*\n/, ''],
    [/ *const vm = useSecuritySettings\(\);\n/, ''],
    [
      /\{vm\.showPassword[\s\S]*?\) : null\}\n(?=\s*<SettingsSection\s+description=\{t\('account\.sessions)/,
      `<SettingsSection
        description={t('account.password.description')}
        title={t('account.password.title')}
      >
        <ChangePasswordForm />
      </SettingsSection>
`,
    ],
  ],
  'apps/web/src/features/auth/components/SignInForm.spec.tsx': [
    [/ {2}it\('moves on to the second step [\s\S]*?\n {2}\}\);\n\n/, ''],
  ],
  'apps/web/src/features/auth/hooks/useCompleteSignIn.ts': [
    [/import \{ requiresTwoFactor \} .*\n/, ''],
    ['(response?: unknown)', '()'],
    [/ *if \(requiresTwoFactor[\s\S]*?\n {4}\}\n\n/, ''],
  ],
  'apps/web/src/features/auth/hooks/useSignIn.ts': [
    ['(data) => completeSignIn(data)', 'completeSignIn'],
  ],
  'apps/web/src/features/auth/hooks/useEmailVerificationBanner.ts': [
    ['{ useQueryClient }', '{ useQueryClient, useSuspenseQuery }'],
    [/import \{ useAuthMethods \} .*\n/, ''],
    [
      /(?<=model\/auth\.constants';\n)/,
      "import { authConfigQueryOptions } from '$/features/auth/queries/auth.queries';\n",
    ],
    [
      'const { confirmsEmail } = useAuthMethods();',
      'const { data: authConfig } = useSuspenseQuery(authConfigQueryOptions);',
    ],
    ['confirmsEmail &&', "authConfig.emailVerification !== 'off' &&"],
  ],
  'apps/web/src/features/auth/queries/auth.queries.ts': [
    ['{ ActiveSession, LinkedAccount, UserPasskey }', '{ ActiveSession }'],
    [/\nexport const accountsQueryOptions[\s\S]*$/, ''],
  ],
  'apps/web/src/features/auth/utils/auth-errors.utils.ts': [
    [/ *SOCIAL_CANCELLED_ERRORS,\n *SOCIAL_ERROR_KEYS,\n/, ''],
    [/function isSocialErrorCode[\s\S]*?\n\}\n\n/, ''],
    [/export function requiresTwoFactor[\s\S]*?\n\}\n\n/, ''],
    [/\/\/ For the `\?error=`[\s\S]*?\n\}\n\n/, ''],
  ],
  'apps/web/src/features/auth/utils/auth-errors.utils.spec.ts': [
    [/import \{ TOTP_UNAVAILABLE_CODE \} .*\n/, ''],
    [', socialErrorKey }', ' }'],
    [/describe\('socialErrorKey'[\s\S]*?\n\}\);\n\n/, ''],
    [/ *expect\([^\n]*TOTP_UNAVAILABLE_CODE[\s\S]*?\n {6}\);\n/, ''],
  ],
  'apps/web/src/lib/router.utils.spec.ts': [
    [/ *expect\(authPagePaths\)[^\n]*sign-in\/link.*\n/, ''],
  ],
  'apps/web/src/routes/_auth.tsx': [
    ['{ authConfigQueryOptions, sessionQueryOptions }', '{ sessionQueryOptions }'],
    [/import \{ RESET_PASSWORD_PATH \} .*\n/, ''],
    [/, location \}/, ' }'],
    [/ *\/\/ Someone who joined with a social provider .*\n/, ''],
    [' && location.pathname !== RESET_PASSWORD_PATH', ''],
    [/\n *return \{ authConfig: .*\n/, ''],
  ],
  'apps/web/src/routes/_auth/forgot-password.tsx': REQUIRE_PASSWORD_EDITS,
  'apps/web/src/routes/_auth/reset-password.tsx': REQUIRE_PASSWORD_EDITS,
  'apps/web/src/routes/_auth/sign-in.tsx': [
    ['{ Callout, linkVariants }', '{ linkVariants }'],
    [
      /import \{ SignInMethods \} .*\n/,
      "import { SignInForm } from '$/features/auth/components/SignInForm';\n",
    ],
    [/import \{ signInErrorSearchSchema \} .*\n/, ''],
    [/import \{ socialErrorKey \} .*\n/, ''],
    [/import \{ continueToTwoFactor \} .*\n/, ''],
    [/ *validateSearch: signInErrorSearchSchema,\n *beforeLoad: .*\n/, ''],
    ['{ redirect, error }', '{ redirect }'],
    [/ *const errorKey = .*\n/, ''],
    [/<div className="flex flex-col gap-4">[\s\S]*?<\/div>/, '<SignInForm redirect={redirect} />'],
  ],
  'apps/web/src/routes/_auth/sign-up.tsx': [
    [
      /import \{ SignUpMethods \} .*\nimport \{ useAuthMethods \} .*\n/,
      "import { SignUpForm } from '$/features/auth/components/SignUpForm';\n",
    ],
    [/ *const \{ password \} = useAuthMethods\(\);\n/, ''],
    [
      /password \? (t\('signUp\.subtitle'\)) : t\('signUp\.passwordlessSubtitle'\)/,
      "t('signUp.subtitle')",
    ],
    ['<SignUpMethods', '<SignUpForm'],
  ],
  'apps/web/src/routes/_app/settings.tsx': [
    [
      /import \{\s*accountsQueryOptions,\s*passkeysQueryOptions,\s*sessionsQueryOptions,?\s*\}/,
      'import { sessionsQueryOptions }',
    ],
    [/ *prefetchQueryQuietly\(context\.queryClient, accountsQueryOptions\),\n/, ''],
    [/ *context\.authConfig\.methods\.includes\('passkey'\)[\s\S]*?: undefined,\n/, ''],
  ],
  'apps/web/src/shared/components/layout/HeaderNav.tsx': [
    [/\{ Badge, NavBar \}/, '{ NavBar }'],
    [/\s*\bPaletteIcon,/, ''],
    [/import \{ env \} .*\n/, ''],
    [/\s*\{env\.isDev \? \([\s\S]*?\) : null\}/, ''],
  ],
};
