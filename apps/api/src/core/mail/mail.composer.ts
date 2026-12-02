import { Injectable } from '@nestjs/common';
import { I18nService } from '@nestjs/i18n';
import { html, Mailer } from '@nestjs/mail';

import '../i18n/i18n.catalogs.js';

export type AuthActionMailInput = {
  to: string;
  name: string;
  url: string;
  locale?: string;
};

@Injectable()
export class MailComposer {
  constructor(
    private readonly mailer: Mailer,
    private readonly i18n: I18nService,
  ) { }

  async sendVerificationEmail(input: AuthActionMailInput): Promise<void> {
    const locale = this.resolveLocale(input.locale);
    const appName = this.i18n.t('common.appName', { locale });
    const subject = this.i18n.t('emails.verifyEmail.subject', {
      locale,
      args: { appName },
    });
    const greeting = this.i18n.t('emails.welcome.greeting', {
      locale,
      args: { name: input.name },
    });
    const body = this.i18n.t('emails.verifyEmail.body', { locale });
    const action = this.i18n.t('emails.verifyEmail.action', { locale });

    await this.mailer.send({
      to: input.to,
      subject,
      html: html`<p>${greeting}</p>
        <p>${body}</p>
        <p><a href="${input.url}">${action}</a></p>`,
      text: `${greeting}\n\n${body}\n\n${action}: ${input.url}`,
    });
  }

  async sendResetPassword(input: AuthActionMailInput): Promise<void> {
    const locale = this.resolveLocale(input.locale);
    const appName = this.i18n.t('common.appName', { locale });
    const subject = this.i18n.t('emails.resetPassword.subject', {
      locale,
      args: { appName },
    });
    const greeting = this.i18n.t('emails.welcome.greeting', {
      locale,
      args: { name: input.name },
    });
    const body = this.i18n.t('emails.resetPassword.body', { locale });
    const action = this.i18n.t('emails.resetPassword.action', { locale });

    await this.mailer.send({
      to: input.to,
      subject,
      html: html`<p>${greeting}</p>
        <p>${body}</p>
        <p><a href="${input.url}">${action}</a></p>`,
      text: `${greeting}\n\n${body}\n\n${action}: ${input.url}`,
    });
  }

  private resolveLocale(acceptLanguage?: string): string | undefined {
    if (!acceptLanguage) return undefined;

    const candidates = acceptLanguage
      .split(',')
      .map((part) => {
        const [rawTag, ...params] = part.trim().split(';');
        const tag = rawTag?.trim() ?? '';
        const qParam = params.find((param) => param.trim().startsWith('q='));
        const q = qParam ? Number(qParam.trim().slice(2)) : 1;
        return { tag, q: Number.isFinite(q) ? q : 0 };
      })
      .filter(({ tag, q }) => tag.length > 0 && tag !== '*' && q > 0)
      .toSorted((a, b) => b.q - a.q);

    for (const { tag } of candidates) {
      const matched = this.i18n.matchLocale(tag);
      if (matched) return matched;
    }

    return undefined;
  }
}
