import type { CSSProperties } from 'react';

import { MAIL_COLORS, MAIL_FONT_FAMILY, MAIL_MONO_FONT_FAMILY } from './mail.constants.js';

const muted = {
  color: MAIL_COLORS.muted,
  fontSize: '14px',
  lineHeight: '20px',
  margin: 0,
} satisfies CSSProperties;

export const MAIL_STYLES = {
  body: {
    backgroundColor: MAIL_COLORS.canvas,
    fontFamily: MAIL_FONT_FAMILY,
    margin: 0,
    padding: '32px 0',
  },
  container: { maxWidth: '560px', padding: '0 16px' },
  brand: {
    color: MAIL_COLORS.accent,
    fontSize: '20px',
    fontWeight: 700,
    lineHeight: '28px',
    margin: '0 0 16px',
  },
  card: {
    backgroundColor: MAIL_COLORS.surface,
    border: `1px solid ${MAIL_COLORS.line}`,
    borderRadius: '12px',
    padding: '32px',
  },
  text: { color: MAIL_COLORS.ink, fontSize: '16px', lineHeight: '24px', margin: '0 0 16px' },
  action: { margin: '8px 0 24px' },
  button: {
    backgroundColor: MAIL_COLORS.accent,
    borderRadius: '8px',
    color: MAIL_COLORS.accentInk,
    fontSize: '16px',
    fontWeight: 600,
    lineHeight: '24px',
    padding: '12px 24px',
    textDecoration: 'none',
  },
  code: {
    color: MAIL_COLORS.ink,
    fontFamily: MAIL_MONO_FONT_FAMILY,
    fontSize: '32px',
    fontWeight: 600,
    letterSpacing: '8px',
    lineHeight: '40px',
    margin: '8px 0 24px',
    textAlign: 'center',
  },
  link: { color: MAIL_COLORS.accent, wordBreak: 'break-all' },
  rule: { borderColor: MAIL_COLORS.line, margin: '24px 0' },
  muted,
  footer: { ...muted, margin: '24px 0 0' },
} satisfies Record<string, CSSProperties>;
