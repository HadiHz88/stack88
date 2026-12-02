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
  ) {}

  async sendVerificationEmail(input: AuthActionMailInput): Promise<void> {
    const appName = this.i18n.t('common.appName', { locale: input.locale });
    const subject = this.i18n.t('emails.verifyEmail.subject', {
      locale: input.locale,
      args: { appName },
    });
    const greeting = this.i18n.t('emails.welcome.greeting', {
      locale: input.locale,
      args: { name: input.name },
    });
    const body = this.i18n.t('emails.verifyEmail.body', { locale: input.locale });
    const action = this.i18n.t('emails.verifyEmail.action', { locale: input.locale });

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
    const appName = this.i18n.t('common.appName', { locale: input.locale });
    const subject = this.i18n.t('emails.resetPassword.subject', {
      locale: input.locale,
      args: { appName },
    });
    const greeting = this.i18n.t('emails.welcome.greeting', {
      locale: input.locale,
      args: { name: input.name },
    });
    const body = this.i18n.t('emails.resetPassword.body', { locale: input.locale });
    const action = this.i18n.t('emails.resetPassword.action', { locale: input.locale });

    await this.mailer.send({
      to: input.to,
      subject,
      html: html`<p>${greeting}</p>
        <p>${body}</p>
        <p><a href="${input.url}">${action}</a></p>`,
      text: `${greeting}\n\n${body}\n\n${action}: ${input.url}`,
    });
  }
}
