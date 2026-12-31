import { AcceptLanguageLocaleResolver, type I18nService } from '@nestjs/i18n';
import type { ReactElement } from 'react';
import { render, toPlainText } from 'react-email';

import { DEFAULT_LOCALE, matchLocale, type Locale } from '@project-manager/i18n';

import type { MailOutboxService } from './mail-outbox.service.js';
import { MINUTE_MS } from './mail.constants.js';
import type { MailLayoutText } from './mail.types.js';

export abstract class MailComposer {
  private readonly acceptLanguage = new AcceptLanguageLocaleResolver();

  protected constructor(
    private readonly outbox: MailOutboxService,
    protected readonly i18n: I18nService,
  ) {}

  protected layout(locale: Locale): MailLayoutText {
    const appName = this.i18n.t('common.appName', { locale });

    return {
      appName,
      footer: this.i18n.t('emails.layout.footer', { locale, args: { appName } }),
    };
  }

  protected async send(
    { to, expiresInMinutes }: { to: string; expiresInMinutes: number },
    locale: Locale,
    subject: string,
    email: ReactElement,
  ): Promise<void> {
    const expiresAt = new Date(Date.now() + expiresInMinutes * MINUTE_MS).toISOString();
    const html = await render(email);

    await this.outbox.queue({ to, locale, subject, html, text: toPlainText(html), expiresAt });
  }

  protected resolveLocale(acceptLanguage?: string): Locale {
    const tags =
      this.acceptLanguage.resolve({ headers: { 'accept-language': acceptLanguage }, query: {} }) ??
      [];

    for (const tag of tags) {
      const locale = matchLocale(tag);
      if (locale) {
        return locale;
      }
    }

    return DEFAULT_LOCALE;
  }
}
