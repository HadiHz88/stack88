import { describe, expect, it } from 'vitest';

import { normalizeNumericCode } from './otp-field.utils.js';

describe('normalizeNumericCode', () => {
  it.each([
    ['123456', '123456'],
    ['123-456', '123456'],
    ['٠١٢٣٤٥٦٧٨٩', '0123456789'],
    ['۰۱۲۳۴۵۶۷۸۹', '0123456789'],
    ['Code: 12', '12'],
    ['', ''],
  ])('reads %j as %j', (typed, code) => {
    expect(normalizeNumericCode(typed)).toBe(code);
  });
});
