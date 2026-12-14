import { describe, expect, it } from 'vitest';

import { updateProfileSchema, userSchema } from './user.schema.js';

const validUser = {
  id: '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13',
  email: 'ada@example.com',
  name: 'Ada Lovelace',
  image: 'https://example.com/ada.png',
  createdAt: '2026-08-25T10:00:00.000Z',
  updatedAt: '2026-08-25T10:00:00.000Z',
};

describe('userSchema', () => {
  it('accepts a well-formed user', () => {
    expect(userSchema.parse(validUser)).toEqual(validUser);
  });

  it('accepts a missing or null image', () => {
    expect(userSchema.parse({ ...validUser, image: null }).image).toBeNull();
    expect(userSchema.parse({ ...validUser, image: undefined }).image).toBeUndefined();
  });

  it('rejects a malformed email', () => {
    expect(() => userSchema.parse({ ...validUser, email: 'not-an-email' })).toThrow();
  });

  it('rejects an empty name', () => {
    expect(() => userSchema.parse({ ...validUser, name: '' })).toThrow();
  });

  it('rejects a non-uuid id', () => {
    expect(() => userSchema.parse({ ...validUser, id: 'user_1' })).toThrow();
  });

  it('rejects a non-ISO timestamp', () => {
    expect(() => userSchema.parse({ ...validUser, updatedAt: '2026-08-25' })).toThrow();
  });
});

describe('updateProfileSchema', () => {
  it('trims the name and rejects a blank one', () => {
    expect(updateProfileSchema.parse({ name: '  Ada  ' })).toEqual({ name: 'Ada' });
    expect(() => updateProfileSchema.parse({ name: '   ' })).toThrow();
  });
});
