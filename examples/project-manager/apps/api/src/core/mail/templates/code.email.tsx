import { Hr, Text } from 'react-email';

import enCommon from '@project-manager/i18n/locales/en/common.json' with { type: 'json' };
import enEmails from '@project-manager/i18n/locales/en/emails.json' with { type: 'json' };

import { MailLayout } from '../mail-layout.js';
import { MAIL_STYLES } from '../mail.styles.js';
import type { CodeEmailProps } from '../mail.types.js';

export default function CodeEmail({ locale, code, layout, text }: CodeEmailProps) {
  return (
    <MailLayout locale={locale} preview={text.body} text={layout}>
      <Text style={MAIL_STYLES.text}>{text.greeting}</Text>
      <Text style={MAIL_STYLES.text}>{text.body}</Text>
      <Text style={MAIL_STYLES.code}>{code}</Text>
      <Hr style={MAIL_STYLES.rule} />
      <Text style={MAIL_STYLES.muted}>{text.expiry}</Text>
    </MailLayout>
  );
}

CodeEmail.PreviewProps = {
  locale: 'en',
  code: '042137',
  layout: {
    appName: enCommon.appName,
    footer: enEmails.layout.footer.replace('{appName}', enCommon.appName),
  },
  text: {
    greeting: enEmails.layout.greeting,
    body: enEmails.oneTimeCode.signIn.body,
    expiry: enEmails.oneTimeCode.expiry.replace('{minutes}', '5'),
  },
} satisfies CodeEmailProps;
