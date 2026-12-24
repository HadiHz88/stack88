import { describe, expect, it } from 'vitest';

import { changeEmailSchema, requestEmailChangeSchema } from './identity.schema.js';

describe('changeEmailSchema', () => {
  it('lowercases the address, as sign-in compares it', () => {
    expect(changeEmailSchema.parse({ newEmail: 'Ada@Example.com', code: ' 042137 ' })).toEqual({
      newEmail: 'ada@example.com',
      code: '042137',
    });
  });

  it('takes a six-digit code only', () => {
    expect(() => changeEmailSchema.parse({ newEmail: 'ada@example.com', code: '4213' })).toThrow();
  });
});

describe('requestEmailChangeSchema', () => {
  it('requires a proof, whatever it holds', () => {
    expect(() => requestEmailChangeSchema.parse({ newEmail: 'ada@example.com' })).toThrow();
    expect(
      requestEmailChangeSchema.parse({ newEmail: 'ada@example.com', proof: {} }).proof,
    ).toEqual({});
  });
});
