import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Callout } from './Callout.js';

describe('Callout', () => {
  it('sets role="alert" automatically for danger variant', () => {
    render(<Callout variant="danger">Invalid credentials</Callout>);

    expect(screen.getByRole('alert')).toHaveTextContent('Invalid credentials');
  });

  it('does not set role="alert" for info variant by default', () => {
    render(<Callout variant="info">Check your inbox</Callout>);

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByText('Check your inbox')).toBeInTheDocument();
  });
});
