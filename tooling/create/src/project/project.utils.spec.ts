import { describe, expect, it } from 'vitest';

import {
  droppedApps,
  normalizeScope,
  parseApps,
  validateName,
  validateScope,
} from './project.utils.js';

describe('parseApps', () => {
  it('keeps the canonical order and drops duplicates', () => {
    expect(parseApps(' showcase, api ,api')).toEqual(['api', 'showcase']);
  });
});

describe('droppedApps', () => {
  it('is everything not kept', () => {
    expect(droppedApps(['web'])).toEqual(['api', 'mobile', 'showcase', 'infra']);
  });
});

describe('names and scopes', () => {
  it.each(['acme', 'acme-app', 'app2'])('accepts the name %s', (name) => {
    expect(validateName(name)).toBeUndefined();
  });

  it.each(['Acme', 'acme_app', '-acme', ''])('rejects the name %j', (name) => {
    expect(validateName(name)).toBeDefined();
  });

  it('adds the @ to a bare scope', () => {
    expect(normalizeScope('acme')).toBe('@acme');
    expect(validateScope('acme')).toBeUndefined();
  });

  it.each(['@Acme', '@acme/x', '@acme.co', '@'])('rejects the scope %j', (scope) => {
    expect(validateScope(scope)).toBeDefined();
  });
});
