import { resolve } from 'node:path';

export const WEB_ORIGIN = 'http://localhost:5174';
export const DESKTOP_ORIGIN = 'tauri://localhost';
export const MOBILE_ORIGIN = 'project-manager://';
export const UNTRUSTED_ORIGIN = 'https://untrusted.example';

export const WEB_JSON_HEADERS = {
  'content-type': 'application/json',
  origin: WEB_ORIGIN,
} as const;

// The first 16 bytes of a PNG: enough for content-type checks, which never decode the image.
export const PNG_HEX = '89504e470d0a1a0a0000000d49484452';

export const SESSION_COOKIE_PATTERN = /better-auth\.session_token=[^;]/;

export const IN_MEMORY_BUCKET_URL = 'http://localhost:9000/project-manager';
export const IN_MEMORY_SIGNING_KEY = 'test-bucket-signing-key-000000000';

export const MIGRATIONS_FOLDER = resolve(import.meta.dirname, '../../drizzle');

export const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export const BASE32_BITS = 5;

// The authenticator-app defaults better-auth uses, with SHA-1.
export const TOTP = {
  PERIOD_MS: 30_000,
  DIGITS: 6,
  CODE_LIMIT: 1_000_000,
  COUNTER_BYTES: 8,
  OFFSET_MASK: 0xf,
  POSITIVE_INT_MASK: 0x7fffffff,
} as const;
