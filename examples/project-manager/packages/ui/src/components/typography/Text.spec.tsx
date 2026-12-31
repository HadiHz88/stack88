import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Text } from './Text.js';
import { typography } from './typography.styles.js';

describe('Text', () => {
  it('picks semantic default elements by variant', () => {
    render(
      <>
        <Text variant="title">Welcome</Text>
        <Text variant="heading">Profile</Text>
        <Text variant="body">Details</Text>
        <Text variant="code">GET /v1/users/me</Text>
      </>,
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Welcome' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Profile' })).toBeInTheDocument();
    expect(screen.getByText('Details').tagName).toBe('P');
    expect(screen.getByText('GET /v1/users/me').tagName).toBe('CODE');
  });

  it('allows swapping the rendered element via render prop', () => {
    render(
      <Text render={(props) => <h2 {...props}>{props.children}</h2>} variant="eyebrow">
        Account
      </Text>,
    );

    expect(screen.getByRole('heading', { level: 2, name: 'Account' })).toBeInTheDocument();
  });

  it('gives the short roles the element they usually are', () => {
    render(
      <>
        <Text variant="headline">Getting started</Text>
        <Text variant="section">Install</Text>
        <Text variant="lede">One codebase</Text>
        <Text variant="small">Signed in today</Text>
        <Text variant="mono">pnpm dev</Text>
      </>,
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Getting started' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Install' })).toBeInTheDocument();
    expect(screen.getByText('One codebase').tagName).toBe('P');
    expect(screen.getByText('Signed in today').tagName).toBe('P');
    expect(screen.getByText('pnpm dev').tagName).toBe('CODE');
  });

  it('defaults lede, eyebrow and caption tones to muted in typography()', () => {
    expect(typography({ variant: 'lede' })).toContain('text-muted');
    expect(typography({ variant: 'caption' })).toContain('text-muted');
    expect(typography({ variant: 'eyebrow' })).toContain('text-muted');
    expect(typography({ variant: 'body' })).toContain('text-ink');
  });

  it('names exactly the roles the stylesheet defines', () => {
    const recipe = readFileSync(join(import.meta.dirname, 'typography.styles.ts'), 'utf8');
    const stylesheet = readFileSync(
      join(import.meta.dirname, '../../../../tailwind-config/typography.css'),
      'utf8',
    );
    const named = [...recipe.matchAll(/'(type-\w+)'/g)].map(([, name]) => name);
    const defined = [...stylesheet.matchAll(/@utility (type-\w+)/g)].map(([, name]) => name);

    expect(named).not.toHaveLength(0);
    expect(new Set(named)).toEqual(new Set(defined));
  });
});
