---
title: 'Email'
description: 'How an email goes from a method call to an inbox, and how to change one, preview it and add your own.'
section: 'Features'
order: 2
lesson: email
---

The API can send sign-in codes, magic links, password resets and account notices from the first run. The emails are
[React Email](https://react.email) components, their words come from the same translation catalogs
as the rest of the project, and each one waits in the database until a provider has taken it.

## The files

Everything about email in the API sits in one folder, apart from the words:

```tree
apps/api/src/core/mail/
  templates/
    code.email.tsx          a one-time code
    link.email.tsx          a button and its link
    notice.email.tsx        a change to the account
  mail-layout.tsx           the frame around every email
  mail.styles.ts            the inline styles
  mail.constants.ts         the colours and fonts
  mail.types.ts             what each method and template takes
  mail.service.ts           one method per email: translates, renders, queues
  mail-composer.service.ts  the language, the frame's text and the hand-over to the outbox
  mail-outbox.service.ts    saves the email, then sends it
  mail.options.ts           picks the provider
packages/i18n/locales/
  en/
    emails.json             the subject and text of every email
```

French and Arabic have their own `emails.json` beside the English one.

## The emails you start with

| Email              | `MailService` method | Template           | The code or link lasts |
| ------------------ | -------------------- | ------------------ | ---------------------- |
| Sign-in code       | `sendOneTimeCode`    | `code.email.tsx`   | 10 minutes             |
| Email confirmation | `sendOneTimeCode`    | `code.email.tsx`   | 10 minutes             |
| Magic link         | `sendMagicLink`      | `link.email.tsx`   | 10 minutes             |
| Password reset     | `sendResetPassword`  | `link.email.tsx`   | 60 minutes             |
| Email change       | `sendOneTimeCode`    | `code.email.tsx`   | 10 minutes             |
| Identity check     | `sendOneTimeCode`    | `code.email.tsx`   | 10 minutes             |
| Email changed      | `sendAccountNotice`  | `notice.email.tsx` | no code or link        |
| Account deleted    | `sendAccountNotice`  | `notice.email.tsx` | no code or link        |

Which sign-in emails go out depends on the methods in `AUTH_METHODS`. Magic links are off until
you add them there.

## See an email while you develop

Two tools cover development, and neither sends an email on its own.

**The API's log** shows the emails the running app writes. `EMAIL_PROVIDER` is `log` by default, so
signing up in the web app prints the subject, the address and the text of the email, with its code
or link, in the terminal running `pnpm dev`.

**The preview server** shows the templates themselves, and reloads as you edit them:

```sh
pnpm --filter @my-app/api email:preview
```

It opens React Email's interface on `http://localhost:3030`, with one entry per file in
`templates/`. Each template carries its own sample data in `PreviewProps`, so the preview needs
neither the API nor the database. The Compatibility tab at the bottom lists what some mail clients do
not support. The Send button and the Spam tab pass the email to react.email; the rest stays on your
machine. If it cannot find `@my-app/i18n`, run `pnpm build` once.

To see an email in Arabic, set `locale: 'ar'` in the template's `PreviewProps` while you work. The
layout turns right to left, though the sample text stays English.

## Change how emails look

| To change                         | Edit                                                        |
| --------------------------------- | ----------------------------------------------------------- |
| the wording                       | `emails.json`, in every locale                              |
| the name at the top of each email | `appName` in `common.json`, in every locale                 |
| the colours and fonts             | `MAIL_COLORS` and `MAIL_FONT_FAMILY` in `mail.constants.ts` |
| spacing, buttons and text sizes   | `mail.styles.ts`                                            |
| the header and footer             | `mail-layout.tsx`                                           |
| the content of one kind of email  | its file in `templates/`                                    |

A template is a React component built from React Email's elements, which render to HTML that mail
clients understand:

```tsx title="apps/api/src/core/mail/templates/code.email.tsx"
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
```

Two habits from the web app do not carry over:

- **Colours are hex.** Mail clients read neither `oklch` nor CSS variables, so `MAIL_COLORS` repeats
  the theme's light colours by hand. Change your theme, and change them too.
- **Images need a public `https` address.** An inbox cannot load a file from your repository.

## Add an email

This adds a welcome email with a button that opens the app.

### 1. Write the words

Add the copy to `emails.json` in English, French and Arabic. A test fails when a locale misses a
key.

```json title="packages/i18n/locales/en/emails.json"
"welcome": {
  "subject": "Welcome to {appName}",
  "greeting": "Hi {name},",
  "body": "Your {appName} account is ready.",
  "action": "Open the app"
}
```

### 2. Describe what it takes

One type is for the code that sends the email, the other for the template:

```ts title="apps/api/src/core/mail/mail.types.ts"
export type WelcomeMailInput = {
  to: string;
  name: string;
  url: string;
  locale?: string;
};

export type WelcomeEmailProps = {
  locale: Locale;
  url: string;
  layout: MailLayoutText;
  text: { greeting: string; body: string; action: string };
};
```

### 3. Build the template

The file name ends in `.email.tsx`. The preview server needs the default export and the
`PreviewProps`. The template receives text that is already translated and never looks a string up
itself.

```tsx title="apps/api/src/core/mail/templates/welcome.email.tsx"
import enCommon from '@my-app/i18n/locales/en/common.json' with { type: 'json' };
import enEmails from '@my-app/i18n/locales/en/emails.json' with { type: 'json' };
import { Button, Section, Text } from 'react-email';

import { MailLayout } from '../mail-layout.js';
import { MAIL_STYLES } from '../mail.styles.js';
import type { WelcomeEmailProps } from '../mail.types.js';

export default function WelcomeEmail({ locale, url, layout, text }: WelcomeEmailProps) {
  return (
    <MailLayout locale={locale} preview={text.body} text={layout}>
      <Text style={MAIL_STYLES.text}>{text.greeting}</Text>
      <Text style={MAIL_STYLES.text}>{text.body}</Text>
      <Section style={MAIL_STYLES.action}>
        <Button href={url} style={MAIL_STYLES.button}>
          {text.action}
        </Button>
      </Section>
    </MailLayout>
  );
}

WelcomeEmail.PreviewProps = {
  locale: 'en',
  url: 'http://localhost:5174',
  layout: {
    appName: enCommon.appName,
    footer: enEmails.layout.footer.replace('{appName}', enCommon.appName),
  },
  text: {
    greeting: enEmails.welcome.greeting.replace('{name}', 'Ada'),
    body: enEmails.welcome.body.replace('{appName}', enCommon.appName),
    action: enEmails.welcome.action,
  },
} satisfies WelcomeEmailProps;
```

It now appears in the preview server.

### 4. Add the method that sends it

Every email needs a time after which it is no longer worth sending. A code uses its own expiry; for
a welcome, a day is reasonable. Add the limit to `mail.constants.ts`:

```ts title="apps/api/src/core/mail/mail.constants.ts"
export const WELCOME_SENT_WITHIN_MINUTES = 24 * 60;
```

Then add the method, importing the constant, the input type and the template:

```ts title="apps/api/src/core/mail/mail.service.ts"
async sendWelcome({ to, name, url, locale: language }: WelcomeMailInput): Promise<void> {
  const locale = this.resolveLocale(language);
  const layout = this.layout(locale);
  const args = { appName: layout.appName };

  await this.send(
    { to, expiresInMinutes: WELCOME_SENT_WITHIN_MINUTES },
    locale,
    this.i18n.t('emails.welcome.subject', { locale, args }),
    createElement(WelcomeEmail, {
      locale,
      url,
      layout,
      text: {
        greeting: this.i18n.t('emails.welcome.greeting', { locale, args: { name } }),
        body: this.i18n.t('emails.welcome.body', { locale, args }),
        action: this.i18n.t('emails.welcome.action', { locale }),
      },
    }),
  );
}
```

### 5. Call it

`MailService` is available to every module, so a service takes it in its constructor:

```ts
constructor(private readonly mail: MailService) {}
```

```ts
await this.mail.sendWelcome({ to: user.email, name: user.name, url, locale });
```

`locale` is the request's `Accept-Language` header, or a plain locale such as `fr`. Without it the
email is in English.

Always send through `MailService`. Calling Nest's own `Mailer` skips the outbox, and an email that
fails there is lost.

## Send real email

[Resend](https://resend.com) is the provider that comes wired in. Verify your domain with them,
create an API key, and set three variables in `apps/api/.env` or on your host:

```sh
EMAIL_PROVIDER=resend
EMAIL_FROM=hello@example.com
RESEND_API_KEY=re_...
```

`EMAIL_FROM` is a bare address on the domain you verified, without a display name. The API refuses
to start when `resend` is chosen and either of the other two is missing. In production it also
refuses to start on `log` when people could not sign in without email: when passwords are off, or
when `AUTH_EMAIL_VERIFICATION` is `required`.

### Another provider

`@nestjs/mail` also ships `SmtpTransport`, `PostmarkTransport`, `SendGridTransport` and
`SesTransport`. Switching to one takes four small edits, with SMTP as the example:

1. In `config/env.schema.ts`, add `smtp` to the `EMAIL_PROVIDER` list and a variable for its
   address, such as `SMTP_URL`, required when `smtp` is chosen.
2. Add the variable to `apps/api/.env.example`. A test compares the two.
3. Expose it in `config/configs/email.config.ts`.
4. Return the transport from `createMailModuleOptions` in `mail.options.ts`:

```ts title="apps/api/src/core/mail/mail.options.ts"
if (config.provider === 'smtp') {
  return {
    from: config.from ?? DEFAULT_MAIL_FROM,
    transport: new SmtpTransport({ url: config.smtp.url }),
  };
}
```

Templates, translations and the outbox stay as they are. One thing does change: only Resend
recognizes a repeated email by its key, so with the others a retry can occasionally deliver the
same email twice.

## What happens when sending fails

`MailService` does not call the provider. It saves the finished email to an outbox in Postgres, and
a relay inside the API sends it from there.

- **The provider is down.** The relay tries again after about a second, then waits longer each time,
  up to five minutes, for as many as 20 attempts. The email survives a restart in between.
- **The API stops while sending.** Another instance, or the same one once it is back, takes the
  email over about 30 seconds later.
- **The code or link expired while it waited.** The email is not sent, since it would be useless.
- **The provider refuses the email for good**, for an invalid address for example. The relay stops
  at once.

An email the relay gives up on moves to the table `nest_outbox.dead_letters` with the reason, and is
deleted after 30 days. Nest's `OutboxDeadLetters` service lists them and puts them back in the queue.

Saved emails are encrypted with a key derived from `BETTER_AUTH_SECRET`, because they hold working
codes and links. If you change that secret, emails still waiting cannot be opened and are not sent.

The outbox keeps its tables in their own schema. In production `db:migrate:prod` creates it, so the
database user needs the `CREATE` privilege on the database.

## Which language an email uses

The web and mobile apps send the language the person picked as `Accept-Language`, and the email
follows it. An unsupported language falls back to English. Arabic emails are laid out right to left.
[Internationalization](/docs/internationalization/) covers the catalogs.
