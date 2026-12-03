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

  it('defaults eyebrow and caption tones to muted in typography()', () => {
    expect(typography({ variant: 'caption' })).toContain('text-muted');
    expect(typography({ variant: 'eyebrow' })).toContain('text-muted');
    expect(typography({ variant: 'body' })).toContain('text-ink');
  });
});
