import { Injectable } from '@nestjs/common';
import { I18nService } from '@nestjs/i18n';
import { html, Mailer } from '@nestjs/mail';

import { DEFAULT_LOCALE, localeDirection, matchLocale } from '@monostack-kit/i18n';

import { parseAcceptLanguage } from '../i18n/accept-language.utils.js';
import type { AuthActionMailInput, AuthActionTemplateKey } from './mail.types.js';

@Injectable()
export class MailService {
  constructor(
    private readonly mailer: Mailer,
    private readonly i18n: I18nService,
  ) {}

  sendVerificationEmail(input: AuthActionMailInput): Promise<void> {
    return this.sendAuthActionEmail('verifyEmail', input);
  }

  sendResetPassword(input: AuthActionMailInput): Promise<void> {
    return this.sendAuthActionEmail('resetPassword', input);
  }

  private async sendAuthActionEmail(
    template: AuthActionTemplateKey,
    input: AuthActionMailInput,
  ): Promise<void> {
    const locale = this.resolveLocale(input.locale);
    const appName = this.i18n.t('common.appName', { locale });
    const subject = this.i18n.t(`emails.${template}.subject`, {
      locale,
      args: { appName },
    });
    const greeting = this.i18n.t('emails.welcome.greeting', {
      locale,
      args: { name: input.name },
    });
    const body = this.i18n.t(`emails.${template}.body`, { locale });
    const action = this.i18n.t(`emails.${template}.action`, { locale });
    const language = matchLocale(locale) ?? DEFAULT_LOCALE;

    await this.mailer.send({
      to: input.to,
      subject,
      html: html`<div dir="${localeDirection(language)}" lang="${language}">
        <p>${greeting}</p>
        <p>${body}</p>
        <p><a href="${input.url}">${action}</a></p>
      </div>`,
      text: `${greeting}\n\n${body}\n\n${action}: ${input.url}`,
    });
  }

  private resolveLocale(acceptLanguage?: string): string | undefined {
    for (const tag of parseAcceptLanguage(acceptLanguage)) {
      const matched = this.i18n.matchLocale(tag);
      if (matched) {
        return matched;
      }
    }

    return undefined;
  }
}
