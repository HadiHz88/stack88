import { describe, expect, it } from 'vitest';

import { mailKey, openMail, sealMail } from './mail-outbox.utils.js';

const key = mailKey('test-secret-with-at-least-32-characters-0000');
const MAIL = 'رمزك هو 042137';

describe('sealMail', () => {
  it('opens with the same secret', () => {
    expect(openMail(sealMail(MAIL, key), key)).toBe(MAIL);
  });

  it('never gives the same text twice, so equal mails cannot be told apart', () => {
    expect(sealMail(MAIL, key)).not.toBe(sealMail(MAIL, key));
  });

  it('refuses another secret and a changed text', () => {
    const sealed = sealMail(MAIL, key);
    const changed = Buffer.from(sealed, 'base64');
    changed.writeUInt8(changed.readUInt8(changed.length - 1) ^ 1, changed.length - 1);

    expect(() => openMail(sealed, mailKey('another-secret-with-32-characters-00000'))).toThrow(
      'unable to authenticate',
    );
    expect(() => openMail(changed.toString('base64'), key)).toThrow('unable to authenticate');
  });
});
