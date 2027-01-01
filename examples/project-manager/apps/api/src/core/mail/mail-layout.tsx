import { Body, Container, Head, Html, Preview, Section, Text } from 'react-email';

import { localeDirection } from '@project-manager/i18n';

import { MAIL_STYLES } from './mail.styles.js';
import type { MailLayoutProps } from './mail.types.js';

export function MailLayout({ locale, preview, text, children }: MailLayoutProps) {
  const dir = localeDirection(locale);

  return (
    <Html lang={locale} dir={dir}>
      <Head />
      <Preview>{preview}</Preview>
      <Body style={MAIL_STYLES.body}>
        {/* Outlook and several webmails align by `text-align` alone and ignore `dir`. */}
        <Container
          dir={dir}
          style={{ ...MAIL_STYLES.container, textAlign: dir === 'rtl' ? 'right' : 'left' }}
        >
          <Text style={MAIL_STYLES.brand}>{text.appName}</Text>
          <Section style={MAIL_STYLES.card}>{children}</Section>
          <Text style={MAIL_STYLES.footer}>{text.footer}</Text>
        </Container>
      </Body>
    </Html>
  );
}
