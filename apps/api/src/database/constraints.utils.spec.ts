import { describe, expect, it } from 'vitest';

import { violatedConstraint } from './constraints.utils.js';

describe('violatedConstraint', () => {
  it('finds the constraint on the driver error Drizzle wraps', () => {
    const driverError = Object.assign(new Error('duplicate key'), {
      constraint: 'users_email_key',
    });

    expect(violatedConstraint(driverError)).toBe('users_email_key');
    expect(violatedConstraint(new Error('Failed query', { cause: driverError }))).toBe(
      'users_email_key',
    );
  });

  it('finds none on any other error', () => {
    expect(violatedConstraint(new Error('connection lost'))).toBeUndefined();
    expect(violatedConstraint('users_email_key')).toBeUndefined();
  });
});
