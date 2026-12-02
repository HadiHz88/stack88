import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { AuthFields } from '@/features/auth/components/AuthFields';
import { useAuthForm } from '@/features/auth/hooks/useAuthForm';
import { LocaleSwitcher } from '@/shared/components/LocaleSwitcher';
import { THEME_COLORS } from '@/shared/styles/theme.constants';

import { authScreenStyles } from './auth-screen.styles';

export function AuthScreen() {
  const { t } = useTranslation(['auth', 'common']);
  const form = useAuthForm();

  return (
    <View style={authScreenStyles.container}>
      <LocaleSwitcher />

      <Text style={authScreenStyles.title}>
        {form.mode === 'sign-in' ? t('signIn.title') : t('signUp.title')}
      </Text>
      <Text style={authScreenStyles.subtitle}>
        {form.mode === 'sign-in' ? t('signIn.subtitle') : t('signUp.subtitle')}
      </Text>

      <AuthFields
        email={form.email}
        mode={form.mode}
        name={form.name}
        onEmailChange={form.setEmail}
        onNameChange={form.setName}
        onPasswordChange={form.setPassword}
        password={form.password}
      />

      {form.errorMessage ? <Text style={authScreenStyles.error}>{form.errorMessage}</Text> : null}

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: form.isSubmitting }}
        disabled={form.isSubmitting}
        onPress={() => void form.submit()}
        style={authScreenStyles.primaryButton}
      >
        {form.isSubmitting ? (
          <ActivityIndicator color={THEME_COLORS.SURFACE} />
        ) : (
          <Text style={authScreenStyles.primaryButtonText}>
            {form.mode === 'sign-in' ? t('signIn.submit') : t('signUp.submit')}
          </Text>
        )}
      </Pressable>

      <Pressable
        accessibilityRole="button"
        onPress={form.toggleMode}
        style={authScreenStyles.switchLink}
      >
        <Text style={authScreenStyles.switchText}>
          {form.mode === 'sign-in'
            ? `${t('signIn.noAccount')} ${t('signIn.createOne')}`
            : `${t('signUp.hasAccount')} ${t('signUp.signIn')}`}
        </Text>
      </Pressable>
    </View>
  );
}
