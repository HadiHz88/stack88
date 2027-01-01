import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from 'node:crypto';

import {
  MAIL_CIPHER,
  MAIL_CIPHER_IV_BYTES,
  MAIL_CIPHER_KEY_BYTES,
  MAIL_CIPHER_TAG_BYTES,
  MAIL_TOPIC,
} from './mail.constants.js';

export function mailKey(secret: string): Buffer {
  return Buffer.from(hkdfSync('sha256', secret, '', MAIL_TOPIC, MAIL_CIPHER_KEY_BYTES));
}

export function sealMail(mail: string, key: Buffer): string {
  const iv = randomBytes(MAIL_CIPHER_IV_BYTES);
  const cipher = createCipheriv(MAIL_CIPHER, key, iv);
  const sealed = Buffer.concat([cipher.update(mail, 'utf8'), cipher.final()]);

  return Buffer.concat([iv, cipher.getAuthTag(), sealed]).toString('base64');
}

// Throws when the text was changed, or sealed with another key.
export function openMail(sealed: string, key: Buffer): string {
  const bytes = Buffer.from(sealed, 'base64');
  const textStart = MAIL_CIPHER_IV_BYTES + MAIL_CIPHER_TAG_BYTES;
  const decipher = createDecipheriv(MAIL_CIPHER, key, bytes.subarray(0, MAIL_CIPHER_IV_BYTES), {
    authTagLength: MAIL_CIPHER_TAG_BYTES,
  });
  decipher.setAuthTag(bytes.subarray(MAIL_CIPHER_IV_BYTES, textStart));

  return Buffer.concat([decipher.update(bytes.subarray(textStart)), decipher.final()]).toString(
    'utf8',
  );
}
