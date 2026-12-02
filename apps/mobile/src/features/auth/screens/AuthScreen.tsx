import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { z } from 'zod';

import { useI18n } from '../../../lib/i18n';
import { authClient } from '../api/auth-client';

const signInSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

const signUpSchema = z.object({
  name: z.string().trim().min(2),
  email: z.email(),
  password: z.string().min(8),
});

export function AuthScreen() {
  const { locale, locales, setLocale, t } = useI18n();
  const [mode, setMode] = useState<'sign-in' | 'sign-up'>('sign-in');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit() {
    setErrorMessage(null);

    if (mode === 'sign-in') {
      const parsed = signInSchema.safeParse({ email, password });
      if (!parsed.success) {
        setErrorMessage(t('auth.validation.email'));
        return;
      }

      setIsSubmitting(true);
      const { error } = await authClient.signIn.email(parsed.data);
      setIsSubmitting(false);
      if (error) setErrorMessage(error.message ?? t('common.errors.unexpected'));
      return;
    }

    const parsed = signUpSchema.safeParse({ name, email, password });
    if (!parsed.success) {
      setErrorMessage(t('auth.validation.passwordMin'));
      return;
    }

    setIsSubmitting(true);
    const { error } = await authClient.signUp.email(parsed.data);
    setIsSubmitting(false);
    if (error) setErrorMessage(error.message ?? t('common.errors.unexpected'));
  }

  return (
    <View style={styles.container}>
      <View style={styles.localeRow}>
        {locales.map((code) => (
          <Pressable
            key={code}
            onPress={() => setLocale(code)}
            style={[styles.localeButton, code === locale && styles.localeActive]}
          >
            <Text style={styles.localeText}>{code.toUpperCase()}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.title}>
        {mode === 'sign-in' ? t('auth.signIn.title') : t('auth.signUp.title')}
      </Text>
      <Text style={styles.subtitle}>
        {mode === 'sign-in' ? t('auth.signIn.subtitle') : t('auth.signUp.subtitle')}
      </Text>

      {mode === 'sign-up' ? (
        <TextInput
          autoCapitalize="words"
          onChangeText={setName}
          placeholder={t('auth.fields.name')}
          style={styles.input}
          value={name}
        />
      ) : null}

      <TextInput
        autoCapitalize="none"
        keyboardType="email-address"
        onChangeText={setEmail}
        placeholder={t('auth.fields.email')}
        style={styles.input}
        value={email}
      />

      <TextInput
        onChangeText={setPassword}
        placeholder={t('auth.fields.password')}
        secureTextEntry
        style={styles.input}
        value={password}
      />

      {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}

      <Pressable
        disabled={isSubmitting}
        onPress={() => void handleSubmit()}
        style={styles.primaryButton}
      >
        {isSubmitting ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Text style={styles.primaryButtonText}>
            {mode === 'sign-in' ? t('auth.signIn.submit') : t('auth.signUp.submit')}
          </Text>
        )}
      </Pressable>

      <Pressable
        onPress={() => {
          setErrorMessage(null);
          setMode((current) => (current === 'sign-in' ? 'sign-up' : 'sign-in'));
        }}
        style={styles.switchLink}
      >
        <Text style={styles.switchText}>
          {mode === 'sign-in'
            ? `${t('auth.signIn.noAccount')} ${t('auth.signIn.createOne')}`
            : `${t('auth.signUp.hasAccount')} ${t('auth.signUp.signIn')}`}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    gap: 12,
    backgroundColor: '#fafafa',
  },
  localeRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginBottom: 16,
  },
  localeButton: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  localeActive: {
    backgroundColor: '#e4e4e7',
  },
  localeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#18181b',
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#18181b',
  },
  subtitle: {
    fontSize: 14,
    color: '#71717a',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d4d4d8',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#ffffff',
  },
  error: {
    color: '#dc2626',
    fontSize: 13,
  },
  primaryButton: {
    backgroundColor: '#18181b',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 14,
  },
  switchLink: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  switchText: {
    color: '#52525b',
    fontSize: 13,
  },
});
