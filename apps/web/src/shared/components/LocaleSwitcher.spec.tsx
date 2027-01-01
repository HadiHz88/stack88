import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, it } from 'vitest';

import { SUPPORTED_LOCALES } from '@stack88/i18n';

import { i18n, setLocale } from '$/lib/i18n/i18n';

import { LocaleSwitcher } from './LocaleSwitcher';

afterEach(async () => {
  await setLocale('en');
});

describe('LocaleSwitcher', () => {
  it('switches to each language and back to en with updated active state', async () => {
    const user = userEvent.setup();

    render(
      <I18nextProvider i18n={i18n}>
        <LocaleSwitcher />
      </I18nextProvider>,
    );

    for (const code of [...SUPPORTED_LOCALES, 'en']) {
      await user.click(screen.getByRole('button', { name: code }));

      expect(screen.getAllByRole('button', { pressed: true })).toEqual([
        screen.getByRole('button', { name: code }),
      ]);
    }
  });
});
