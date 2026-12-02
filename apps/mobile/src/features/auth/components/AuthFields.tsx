import { useTranslation } from 'react-i18next';
import { TextInput } from 'react-native';

import type { AuthMode } from '@/features/auth/model/auth.types';
import { authScreenStyles } from '@/features/auth/screens/auth-screen.styles';

type Props = {
  mode: AuthMode;
  name: string;
  email: string;
  password: string;
  onNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
};

export function AuthFields({
  mode,
  name,
  email,
  password,
  onNameChange,
  onEmailChange,
  onPasswordChange,
}: Props) {
  const { t } = useTranslation('auth');

  return (
    <>
      {mode === 'sign-up' ? (
        <TextInput
          accessibilityLabel={t('fields.name')}
          autoCapitalize="words"
          onChangeText={onNameChange}
          placeholder={t('fields.name')}
          style={authScreenStyles.input}
          value={name}
        />
      ) : null}

      <TextInput
        accessibilityLabel={t('fields.email')}
        autoCapitalize="none"
        keyboardType="email-address"
        onChangeText={onEmailChange}
        placeholder={t('fields.email')}
        style={authScreenStyles.input}
        value={email}
      />

      <TextInput
        accessibilityLabel={t('fields.password')}
        onChangeText={onPasswordChange}
        placeholder={t('fields.password')}
        secureTextEntry
        style={authScreenStyles.input}
        value={password}
      />
    </>
  );
}
