import type { SnippetEdits } from './transforms.types.js';

export const SMALL_DOCS_EDITS: SnippetEdits = {
  'apps/web/README.md': [
    [
      /better-auth for sessions \([^)]*\)/,
      'better-auth for sessions (email and password; the API has more ways to sign in, listed in its README)',
    ],
    ['(password, two-step, passkeys, sessions)', '(password, sessions)'],
    ['the first method on, then the others (`SignInMethods`)', 'email and password'],
    [/ *_auth\/sign-in_\.code\.tsx[\s\S]*?_auth\/sign-in_\.two-factor\.tsx .*\n/, ''],
    ['`/sign-up` — password, or name and email when passwords are off', '`/sign-up`'],
    [/ *_dev\.tsx .*\n *_dev\/ui\.tsx .*\n/, ''],
    [
      /5\. The API decides which methods exist[\s\S]*?\n(?=7\. )/,
      `5. People sign in with an email and a password. \`_app.tsx\` loads \`GET /v1/auth/config\` in
   \`beforeLoad\`: a signed-in account with an unconfirmed email sees \`EmailVerificationBanner\` unless
   \`AUTH_EMAIL_VERIFICATION=off\`. Keep \`password\` as the API's only \`AUTH_METHODS\` until this app has
   a screen for another one.
6. A sign-in refused with \`EMAIL_NOT_VERIFIED\` continues at \`/verify-email\`. Every path ends in
   \`useCompleteSignIn\`, which clears the previous identity's cache, primes the session and follows
   \`redirect\`.
`,
    ],
    [/## Dev routes\n[\s\S]*?\n(?=## )/, ''],
    [
      / \(Admin only for\s+admins, and a Design link to `\/ui` while `vite dev` runs\)/,
      ' (Admin only for admins)',
    ],
    [/ Dev routes \(`\/ui`\) sit outside[\s\S]*?signed-out pages\./, ''],
    ['password, 2FA, passkeys, and any plugin you add', 'password, and any plugin you add'],
  ],
  'packages/ui/README.md': [[/ Every primitive is\nrendered at `\/ui` [^\n]*/, '']],
  'packages/tailwind-config/README.md': [[/ Browse it\nrendered at `\/ui` .*/, '']],
  'packages/table/README.md': [[' (the `/ui` catalogue does this)', '']],
};
