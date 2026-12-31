import type { OneTimeCodePurpose, OneTimeCodeTemplateKey } from './mail.types.js';

export const DEFAULT_MAIL_FROM = 'noreply@localhost';
export const RESEND_TIMEOUT = '10s';

export const MINUTE_MS = 60_000;

// Nothing in a notice expires, so it only stops being sent once it is old news.
export const NOTICE_EXPIRES_IN_MINUTES = 3 * 24 * 60;

export const MAIL_TOPIC = 'mail.send';
export const MAIL_CIPHER = 'aes-256-gcm';
export const MAIL_CIPHER_KEY_BYTES = 32;
export const MAIL_CIPHER_IV_BYTES = 12;
export const MAIL_CIPHER_TAG_BYTES = 16;

export const ONE_TIME_CODE_TEMPLATES = {
  'sign-in': 'signIn',
  'email-verification': 'emailVerification',
  'forget-password': 'forgetPassword',
  'change-email': 'changeEmail',
  'confirm-identity': 'confirmIdentity',
} as const satisfies Record<OneTimeCodePurpose, OneTimeCodeTemplateKey>;

// The light role tokens of @project-manager/tailwind-config in hex: mail clients read neither oklch nor
// CSS variables.
export const MAIL_COLORS = {
  canvas: '#fafafa',
  surface: '#ffffff',
  ink: '#0a0a0a',
  muted: '#525252',
  line: '#e5e5e5',
  accent: '#7933e0',
  accentInk: '#ffffff',
} as const;

export const MAIL_FONT_FAMILY =
  "'Instrument Sans', 'Noto Sans Arabic', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif";
export const MAIL_MONO_FONT_FAMILY = "ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace";
