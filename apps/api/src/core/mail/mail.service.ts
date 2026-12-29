import { Injectable } from '@nestjs/common';
import { I18nService } from '@nestjs/i18n';
import { createElement } from 'react';

import { MailComposer } from './mail-composer.service.js';
import { MailOutboxService } from './mail-outbox.service.js';
import { NOTICE_EXPIRES_IN_MINUTES, ONE_TIME_CODE_TEMPLATES } from './mail.constants.js';
import type {
  AccountNoticeMailInput,
  MagicLinkMailInput,
  OneTimeCodeMailInput,
  ResetPasswordMailInput,
} from './mail.types.js';
import CodeEmail from './templates/code.email.js';
import LinkEmail from './templates/link.email.js';
import NoticeEmail from './templates/notice.email.js';

@Injectable()
export class MailService extends MailComposer {
  constructor(outbox: MailOutboxService, i18n: I18nService) {
    super(outbox, i18n);
  }

  async sendResetPassword(input: ResetPasswordMailInput): Promise<void> {
    const locale = this.resolveLocale(input.locale);
    const layout = this.layout(locale);
    const greeting = input.name.trim()
      ? this.i18n.t('emails.resetPassword.greeting', { locale, args: { name: input.name } })
      : this.i18n.t('emails.layout.greeting', { locale });

    await this.send(
      input,
      locale,
      this.i18n.t('emails.resetPassword.subject', { locale, args: { appName: layout.appName } }),
      createElement(LinkEmail, {
        locale,
        url: input.url,
        layout,
        text: {
          greeting,
          body: this.i18n.t('emails.resetPassword.body', { locale }),
          action: this.i18n.t('emails.resetPassword.action', { locale }),
          linkFallback: this.i18n.t('emails.layout.linkFallback', { locale }),
          notice: this.i18n.t('emails.resetPassword.notice', { locale }),
        },
      }),
    );
  }

  async sendOneTimeCode(input: OneTimeCodeMailInput): Promise<void> {
    const template = ONE_TIME_CODE_TEMPLATES[input.purpose];
    const locale = this.resolveLocale(input.locale);
    const layout = this.layout(locale);

    await this.send(
      input,
      locale,
      this.i18n.t(`emails.oneTimeCode.${template}.subject`, {
        locale,
        args: { appName: layout.appName },
      }),
      createElement(CodeEmail, {
        locale,
        code: input.code,
        layout,
        text: {
          greeting: this.i18n.t('emails.layout.greeting', { locale }),
          body: this.i18n.t(`emails.oneTimeCode.${template}.body`, { locale }),
          expiry: this.i18n.t('emails.oneTimeCode.expiry', {
            locale,
            args: { minutes: input.expiresInMinutes },
          }),
        },
      }),
    );
  }

  async sendMagicLink(input: MagicLinkMailInput): Promise<void> {
    const locale = this.resolveLocale(input.locale);
    const layout = this.layout(locale);
    const args = { appName: layout.appName };

    await this.send(
      input,
      locale,
      this.i18n.t('emails.magicLink.subject', { locale, args }),
      createElement(LinkEmail, {
        locale,
        url: input.url,
        layout,
        text: {
          greeting: this.i18n.t('emails.layout.greeting', { locale }),
          body: this.i18n.t('emails.magicLink.body', { locale, args }),
          action: this.i18n.t('emails.magicLink.action', { locale }),
          linkFallback: this.i18n.t('emails.layout.linkFallback', { locale }),
          notice: this.i18n.t('emails.magicLink.expiry', {
            locale,
            args: { minutes: input.expiresInMinutes },
          }),
        },
      }),
    );
  }

  async sendAccountNotice(input: AccountNoticeMailInput): Promise<void> {
    const locale = this.resolveLocale(input.locale);
    const layout = this.layout(locale);
    const args = { appName: layout.appName };

    await this.send(
      { to: input.to, expiresInMinutes: NOTICE_EXPIRES_IN_MINUTES },
      locale,
      this.i18n.t(`emails.accountNotice.${input.notice}.subject`, { locale, args }),
      createElement(NoticeEmail, {
        locale,
        layout,
        text: {
          greeting: this.i18n.t('emails.layout.greeting', { locale }),
          body: this.i18n.t(`emails.accountNotice.${input.notice}.body`, { locale, args }),
          notice: this.i18n.t(`emails.accountNotice.${input.notice}.notice`, { locale }),
        },
      }),
    );
  }
}
