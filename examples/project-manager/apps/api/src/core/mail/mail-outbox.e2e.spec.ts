import { getDrizzleToken } from '@nestjs/drizzle';
import { Mailer, MailError, type MailSendOptions } from '@nestjs/mail';
import { Outbox, OutboxDeadLetters, OutboxRelay } from '@nestjs/outbox';
import { SchedulerRegistry } from '@nestjs/schedule';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { emailConfig, type EmailConfig } from '../../config/configs/email.config.js';
import type { DrizzleDb } from '../../database/database.types.js';
import { createInMemoryTestApp } from '../../test/test-app.factory.js';
import type { TestApp } from '../../test/test-app.types.js';
import { DEAD_LETTERS_KEPT_FOR_MS, PURGE_DEAD_LETTERS_JOB } from '../outbox/outbox.constants.js';
import { mailKey, sealMail } from './mail-outbox.utils.js';
import { MAIL_TOPIC } from './mail.constants.js';
import { MailService } from './mail.service.js';

const EMAIL = 'ada@example.com';
const CODE = '042137';
const MINUTE_MS = 60_000;

describe('Mail outbox (e2e)', () => {
  let api: TestApp;

  beforeAll(async () => {
    api = await createInMemoryTestApp();
    return api.close;
  });

  beforeEach(async () => {
    await api.app.get(OutboxDeadLetters).purge({ all: true });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const queueCode = () =>
    api.app.get(MailService).sendOneTimeCode({
      to: EMAIL,
      code: CODE,
      purpose: 'sign-in',
      expiresInMinutes: 10,
    });
  const later = (ms: number) => {
    vi.useFakeTimers({ toFake: ['Date'], now: Date.now() + ms });
  };
  const spyOnSend = () => vi.spyOn(api.app.get(Mailer), 'send');
  const deadLetters = () => api.app.get(OutboxDeadLetters).list();
  const pending = async () => (await api.app.get(OutboxRelay).stats()).pending;

  it('keeps a mail that failed and sends it again under the same key', async () => {
    const send = spyOnSend().mockRejectedValueOnce(
      new MailError('no answer', { permanent: false }),
    );
    await queueCode();

    await api.settle();
    expect(await pending()).toBe(1);

    later(MINUTE_MS);
    await api.settle();
    expect(await pending()).toBe(0);

    const keys = (send.mock.calls.flat() as MailSendOptions[]).map((mail) => mail.idempotencyKey);
    expect(keys).toEqual([expect.any(String), keys[0]]);
  });

  it('never sends a code that expired while it waited', async () => {
    const send = spyOnSend();
    await queueCode();

    later(11 * MINUTE_MS);
    await api.settle();

    expect(send).not.toHaveBeenCalled();
    expect(await deadLetters()).toMatchObject([{ reason: 'rejected', attempts: 1 }]);
  });

  it('gives up at once on a mail the provider will never take', async () => {
    spyOnSend().mockRejectedValueOnce(new MailError('invalid recipient', { permanent: true }));
    await queueCode();

    await api.settle();

    expect(await pending()).toBe(0);
    expect(await deadLetters()).toMatchObject([{ reason: 'rejected', attempts: 1 }]);
  });

  it('stores neither the address nor the code in the clear', async () => {
    spyOnSend().mockRejectedValueOnce(new MailError('refused', { permanent: true }));
    await queueCode();
    await api.settle();

    const [stored] = await deadLetters();
    const payload = String(stored?.payload);
    const decoded = Buffer.from(payload, 'base64').toString('utf8');

    expect(payload.length).toBeGreaterThan(0);
    for (const secret of [EMAIL, CODE]) {
      expect(JSON.stringify(stored)).not.toContain(secret);
      expect(decoded).not.toContain(secret);
    }
  });

  it.each([
    ['sealed with another secret', () => 'another-secret-with-32-characters-00000', 'sealed with'],
    [
      'queued with other fields',
      () => api.app.get<EmailConfig>(emailConfig.KEY).outboxSecret,
      'cannot read',
    ],
  ])('says why it dropped a mail %s', async (_, secret, reason) => {
    const payload = sealMail('{"to":"ada@example.com"}', mailKey(secret()));
    await api.app.get<DrizzleDb>(getDrizzleToken()).transaction(async (tx) => {
      await api.app.get(Outbox).add(tx, { topic: MAIL_TOPIC, payload });
    });

    await api.settle();

    expect(await deadLetters()).toMatchObject([
      { reason: 'rejected', lastError: expect.stringContaining(reason) as string },
    ]);
  });

  it('forgets a mail that failed a month ago', async () => {
    const purge = () =>
      api.app.get(SchedulerRegistry).getCronJob(PURGE_DEAD_LETTERS_JOB).fireOnTick();
    spyOnSend().mockRejectedValueOnce(new MailError('refused', { permanent: true }));
    await queueCode();
    await api.settle();

    await purge();
    expect(await deadLetters()).toHaveLength(1);

    later(DEAD_LETTERS_KEPT_FOR_MS + MINUTE_MS);
    await purge();
    expect(await deadLetters()).toEqual([]);
  });
});
