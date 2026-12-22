import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { BreadcrumbItem } from './BreadcrumbItem.js';
import { Breadcrumbs } from './Breadcrumbs.js';

describe('Breadcrumbs', () => {
  it('lists the trail in order and marks the last page as current, not as a link', () => {
    render(
      <Breadcrumbs label="Breadcrumb">
        <BreadcrumbItem>
          <a href="/">Home</a>
        </BreadcrumbItem>
        <BreadcrumbItem>
          <a href="/posts">Posts</a>
        </BreadcrumbItem>
        <BreadcrumbItem current>New post</BreadcrumbItem>
      </Breadcrumbs>,
    );

    const trail = within(screen.getByRole('navigation', { name: 'Breadcrumb' }));

    expect(trail.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Home',
      'Posts',
      'New post',
    ]);
    expect(trail.getByText('New post')).toHaveAttribute('aria-current', 'page');
    expect(trail.queryByRole('link', { name: 'New post' })).not.toBeInTheDocument();
  });
});
