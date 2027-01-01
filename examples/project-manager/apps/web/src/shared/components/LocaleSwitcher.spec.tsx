import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, it } from 'vitest';

import { i18n, setLocale } from '$/lib/i18n/i18n';

import { LocaleSwitcher } from './LocaleSwitcher';

afterEach(async () => {
  await setLocale('en');
});

describe('LocaleSwitcher', () => {
  it('switches from en to fr and back to en with updated active state', async () => {
    const user = userEvent.setup();

    render(
      <I18nextProvider i18n={i18n}>
        <LocaleSwitcher />
      </I18nextProvider>,
    );

    const enButton = screen.getByRole('button', { name: 'en' });
    const frButton = screen.getByRole('button', { name: 'fr' });

    expect(enButton).toHaveAttribute('aria-pressed', 'true');
    expect(frButton).toHaveAttribute('aria-pressed', 'false');

    await user.click(frButton);
    expect(frButton).toHaveAttribute('aria-pressed', 'true');
    expect(enButton).toHaveAttribute('aria-pressed', 'false');

    await user.click(enButton);
    expect(enButton).toHaveAttribute('aria-pressed', 'true');
    expect(frButton).toHaveAttribute('aria-pressed', 'false');
  });
});
