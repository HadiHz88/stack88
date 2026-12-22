import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { NavBar } from './NavBar.js';

const lefts = new Map<string, number>();

function renderNav(active: string | null) {
  return (
    <NavBar data-testid="nav" label="Main">
      {['Home', 'Posts', 'Settings'].map((name) => (
        <a aria-current={name === active ? 'page' : undefined} href={`#${name}`} key={name}>
          {name}
        </a>
      ))}
    </NavBar>
  );
}

function indicator(): HTMLElement {
  const [first] = screen.getByTestId('nav').children;

  if (!(first instanceof HTMLElement)) {
    throw new TypeError('The indicator is the first child of the bar.');
  }

  return first;
}

async function flushObservers(): Promise<void> {
  await act(async () => {
    await Promise.resolve();
  });
}

beforeEach(() => {
  lefts.set('Home', 0).set('Posts', 80).set('Settings', 160);
  vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function offsetLeft(
    this: HTMLElement,
  ) {
    return lefts.get(this.textContent) ?? 0;
  });
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(72);
});

afterEach(() => {
  vi.restoreAllMocks();
  document.documentElement.removeAttribute('dir');
});

describe('NavBar', () => {
  it('names the landmark and hides the indicator from assistive technology', () => {
    render(renderNav('Home'));

    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
    expect(indicator()).toHaveAttribute('aria-hidden', 'true');
  });

  it('starts under the current page without sliding there', () => {
    render(renderNav('Posts'));

    expect(indicator()).toBeVisible();
    expect(indicator()).toHaveStyle({ translate: '80px 0px', width: '72px' });
    expect(indicator()).not.toHaveAttribute('data-sliding');
  });

  it('slides to the next current page', async () => {
    const { rerender } = render(renderNav('Home'));

    rerender(renderNav('Settings'));
    await flushObservers();

    expect(indicator()).toHaveStyle({ translate: '160px 0px' });
    expect(indicator()).toHaveAttribute('data-sliding');
  });

  it('hides when no page is current, and comes back in place', async () => {
    const { rerender } = render(renderNav('Home'));

    rerender(renderNav(null));
    await flushObservers();
    expect(indicator()).not.toBeVisible();

    rerender(renderNav('Posts'));
    await flushObservers();
    expect(indicator()).toBeVisible();
    expect(indicator()).not.toHaveAttribute('data-sliding');
  });

  it('jumps instead of sliding when the direction flips', async () => {
    render(renderNav('Home'));

    lefts.set('Home', 160);
    document.documentElement.dir = 'rtl';
    await flushObservers();

    expect(indicator()).toHaveStyle({ translate: '160px 0px' });
    expect(indicator()).not.toHaveAttribute('data-sliding');
  });
});
