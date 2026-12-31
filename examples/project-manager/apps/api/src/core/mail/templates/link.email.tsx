import { Button, Hr, Link, Section, Text } from 'react-email';

import enCommon from '@project-manager/i18n/locales/en/common.json' with { type: 'json' };
import enEmails from '@project-manager/i18n/locales/en/emails.json' with { type: 'json' };

import { MailLayout } from '../mail-layout.js';
import { MAIL_STYLES } from '../mail.styles.js';
import type { LinkEmailProps } from '../mail.types.js';

export default function LinkEmail({ locale, url, layout, text }: LinkEmailProps) {
  return (
    <MailLayout locale={locale} preview={text.body} text={layout}>
      <Text style={MAIL_STYLES.text}>{text.greeting}</Text>
      <Text style={MAIL_STYLES.text}>{text.body}</Text>
      <Section style={MAIL_STYLES.action}>
        <Button href={url} style={MAIL_STYLES.button}>
          {text.action}
        </Button>
      </Section>
      {/* The text part already prints the URL beside the button's label. */}
      <Text data-skip-in-text style={MAIL_STYLES.muted}>
        {text.linkFallback}
        <br />
        <Link href={url} dir="ltr" style={MAIL_STYLES.link}>
          {url}
        </Link>
      </Text>
      <Hr style={MAIL_STYLES.rule} />
      <Text style={MAIL_STYLES.muted}>{text.notice}</Text>
    </MailLayout>
  );
}

LinkEmail.PreviewProps = {
  locale: 'en',
  url: 'http://localhost:3000/api/auth/reset-password/preview-token?callbackURL=%2Freset-password',
  layout: {
    appName: enCommon.appName,
    footer: enEmails.layout.footer.replace('{appName}', enCommon.appName),
  },
  text: {
    greeting: enEmails.resetPassword.greeting.replace('{name}', 'Ada'),
    body: enEmails.resetPassword.body,
    action: enEmails.resetPassword.action,
    linkFallback: enEmails.layout.linkFallback,
    notice: enEmails.resetPassword.notice,
  },
} satisfies LinkEmailProps;
