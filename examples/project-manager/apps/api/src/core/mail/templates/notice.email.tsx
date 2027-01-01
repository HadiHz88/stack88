import { Hr, Text } from 'react-email';

import enCommon from '@project-manager/i18n/locales/en/common.json' with { type: 'json' };
import enEmails from '@project-manager/i18n/locales/en/emails.json' with { type: 'json' };

import { MailLayout } from '../mail-layout.js';
import { MAIL_STYLES } from '../mail.styles.js';
import type { NoticeEmailProps } from '../mail.types.js';

export default function NoticeEmail({ locale, layout, text }: NoticeEmailProps) {
  return (
    <MailLayout locale={locale} preview={text.body} text={layout}>
      <Text style={MAIL_STYLES.text}>{text.greeting}</Text>
      <Text style={MAIL_STYLES.text}>{text.body}</Text>
      <Hr style={MAIL_STYLES.rule} />
      <Text style={MAIL_STYLES.muted}>{text.notice}</Text>
    </MailLayout>
  );
}

NoticeEmail.PreviewProps = {
  locale: 'en',
  layout: {
    appName: enCommon.appName,
    footer: enEmails.layout.footer.replace('{appName}', enCommon.appName),
  },
  text: {
    greeting: enEmails.layout.greeting,
    body: enEmails.accountNotice.emailChanged.body.replace('{appName}', enCommon.appName),
    notice: enEmails.accountNotice.emailChanged.notice,
  },
} satisfies NoticeEmailProps;
