import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Card } from './Card.js';

describe('Card', () => {
  it('renders a titled section when title is provided', () => {
    render(<Card title="Profile">Details</Card>);

    expect(screen.getByRole('heading', { level: 2, name: 'Profile' })).toBeInTheDocument();
    expect(screen.getByText('Details')).toBeInTheDocument();
  });

  it('renders a plain container without a heading when title is omitted', () => {
    render(<Card>Body</Card>);

    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    expect(screen.getByText('Body')).toBeInTheDocument();
  });
});
