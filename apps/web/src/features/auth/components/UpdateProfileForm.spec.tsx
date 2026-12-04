import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { UpdateProfileInput } from '$/features/auth/model/auth.types';
import { i18n } from '$/lib/i18n/i18n';

import { UpdateProfileForm } from './UpdateProfileForm';

const updateProfileMock = vi.fn<(input: UpdateProfileInput) => void>();
let hookState: { isPending: boolean; isSuccess: boolean; errorMessage: string | null } = {
  isPending: false,
  isSuccess: false,
  errorMessage: null,
};

vi.mock('$/features/auth/hooks/useUpdateProfile', () => ({
  useUpdateProfile: () => ({
    updateProfile: updateProfileMock,
    isPending: hookState.isPending,
    isSuccess: hookState.isSuccess,
    errorMessage: hookState.errorMessage,
  }),
}));

function renderForm() {
  return render(
    <I18nextProvider i18n={i18n}>
      <UpdateProfileForm email="ada@example.com" initialName="Ada" />
    </I18nextProvider>,
  );
}

beforeEach(() => {
  updateProfileMock.mockReset();
  hookState = { isPending: false, isSuccess: false, errorMessage: null };
});

describe('UpdateProfileForm', () => {
  it('validates the name field and blocks submit when too short', async () => {
    const user = userEvent.setup();
    renderForm();

    const nameInput = screen.getByLabelText('Name');
    await user.clear(nameInput);
    await user.type(nameInput, 'A');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByText('Enter your name.')).toBeInTheDocument();
    expect(updateProfileMock).not.toHaveBeenCalled();
  });

  it('submits the trimmed name to useUpdateProfile', async () => {
    const user = userEvent.setup();
    renderForm();

    const nameInput = screen.getByLabelText('Name');
    await user.clear(nameInput);
    await user.type(nameInput, '  Ada Lovelace  ');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(updateProfileMock).toHaveBeenCalledWith({ name: 'Ada Lovelace' });
  });

  it('shows a success callout after saving', () => {
    hookState = { isPending: false, isSuccess: true, errorMessage: null };
    renderForm();

    expect(screen.getByText('Profile updated.')).toBeInTheDocument();
  });
});
