import { Injectable } from '@nestjs/common';
import { I18nService } from '@nestjs/i18n';
import { html, Mailer } from '@nestjs/mail';

import { DEFAULT_LOCALE, localeDirection, matchLocale } from '@stack88/i18n';

import { parseAcceptLanguage } from '../i18n/accept-language.utils.js';
import { ONE_TIME_CODE_TEMPLATES } from './mail.constants.js';
import type {
  MagicLinkMailInput,
  OneTimeCodeMailInput,
  ResetPasswordMailInput,
} from './mail.types.js';

@Injectable()
export class MailService {
  constructor(
    private readonly mailer: Mailer,
    private readonly i18n: I18nService,
  ) {}

  async sendResetPassword(input: ResetPasswordMailInput): Promise<void> {
    const locale = this.resolveLocale(input.locale);
    const appName = this.i18n.t('common.appName', { locale });
    const subject = this.i18n.t('emails.resetPassword.subject', { locale, args: { appName } });
    const greeting = this.i18n.t('emails.welcome.greeting', { locale, args: { name: input.name } });
    const body = this.i18n.t('emails.resetPassword.body', { locale });
    const action = this.i18n.t('emails.resetPassword.action', { locale });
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

  async sendOneTimeCode(input: OneTimeCodeMailInput): Promise<void> {
    const template = ONE_TIME_CODE_TEMPLATES[input.purpose];
    const locale = this.resolveLocale(input.locale);
    const appName = this.i18n.t('common.appName', { locale });
    const subject = this.i18n.t(`emails.oneTimeCode.${template}.subject`, {
      locale,
      args: { appName },
    });
    const greeting = this.i18n.t('emails.oneTimeCode.greeting', { locale });
    const body = this.i18n.t(`emails.oneTimeCode.${template}.body`, { locale });
    const expiry = this.i18n.t('emails.oneTimeCode.expiry', {
      locale,
      args: { minutes: input.expiresInMinutes },
    });
    const language = matchLocale(locale) ?? DEFAULT_LOCALE;

    await this.mailer.send({
      to: input.to,
      subject,
      html: html`<div dir="${localeDirection(language)}" lang="${language}">
        <p>${greeting}</p>
        <p>${body}</p>
        <p
          dir="ltr"
          style="font-family: ui-monospace, Menlo, monospace; font-size: 28px; font-weight: 600; letter-spacing: 6px;"
        >
          ${input.code}
        </p>
        <p>${expiry}</p>
      </div>`,
      text: `${greeting}\n\n${body}\n\n${input.code}\n\n${expiry}`,
    });
  }

  async sendMagicLink(input: MagicLinkMailInput): Promise<void> {
    const locale = this.resolveLocale(input.locale);
    const appName = this.i18n.t('common.appName', { locale });
    const subject = this.i18n.t('emails.magicLink.subject', { locale, args: { appName } });
    const greeting = this.i18n.t('emails.oneTimeCode.greeting', { locale });
    const body = this.i18n.t('emails.magicLink.body', { locale, args: { appName } });
    const action = this.i18n.t('emails.magicLink.action', { locale });
    const expiry = this.i18n.t('emails.magicLink.expiry', {
      locale,
      args: { minutes: input.expiresInMinutes },
    });
    const language = matchLocale(locale) ?? DEFAULT_LOCALE;

    await this.mailer.send({
      to: input.to,
      subject,
      html: html`<div dir="${localeDirection(language)}" lang="${language}">
        <p>${greeting}</p>
        <p>${body}</p>
        <p><a href="${input.url}">${action}</a></p>
        <p>${expiry}</p>
      </div>`,
      text: `${greeting}\n\n${body}\n\n${action}: ${input.url}\n\n${expiry}`,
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
