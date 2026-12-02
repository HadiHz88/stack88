import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { SUPPORTED_LOCALES } from '@monostack-kit/i18n';
import type { User } from '@monostack-kit/schemas';

import { getLocale, setLocale } from '../../../lib/i18n';
import { authClient } from '../../auth/api/auth-client';
import { getMe } from '../api/users.api';

export function ProfileScreen() {
  const { t } = useTranslation(['auth', 'common']);
  const locale = getLocale();
  const [profile, setProfile] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    setIsLoading(true);
    setError(null);

    getMe(controller.signal)
      .then((user) => {
        setProfile(user);
      })
      .catch((reason: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          reason instanceof Error ? reason.message : t('profile.loadError', { ns: 'common' }),
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [t]);

  async function handleSignOut() {
    setIsSigningOut(true);
    await authClient.signOut();
    setIsSigningOut(false);
  }

  return (
    <View style={styles.container}>
      <View style={styles.localeRow}>
        {SUPPORTED_LOCALES.map((code) => (
          <Pressable
            key={code}
            onPress={() => void setLocale(code)}
            style={[styles.localeButton, code === locale && styles.localeActive]}
          >
            <Text style={styles.localeText}>{code.toUpperCase()}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.badge}>{t('signedIn.badge').toUpperCase()}</Text>

      {isLoading ? (
        <ActivityIndicator />
      ) : error ? (
        <Text style={styles.error}>{error}</Text>
      ) : profile ? (
        <View style={styles.card}>
          <Text style={styles.name}>{t('signedIn.greeting', { name: profile.name })}</Text>
          <Text style={styles.meta}>{profile.email}</Text>
          {profile.role ? (
            <Text style={styles.meta}>
              {t('profile.role', { ns: 'common', role: profile.role })}
            </Text>
          ) : null}
        </View>
      ) : null}

      <Pressable
        disabled={isSigningOut}
        onPress={() => void handleSignOut()}
        style={styles.signOutButton}
      >
        <Text style={styles.signOutText}>
          {isSigningOut ? t('signedIn.signingOut') : t('signedIn.signOut')}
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
    gap: 16,
    backgroundColor: '#fafafa',
  },
  localeRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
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
  badge: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: '#52525b',
  },
  card: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e4e4e7',
    borderRadius: 10,
    padding: 16,
    gap: 6,
  },
  name: {
    fontSize: 20,
    fontWeight: '600',
    color: '#18181b',
  },
  meta: {
    fontSize: 14,
    color: '#71717a',
  },
  error: {
    color: '#dc2626',
    fontSize: 14,
  },
  signOutButton: {
    borderWidth: 1,
    borderColor: '#d4d4d8',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  signOutText: {
    color: '#18181b',
    fontWeight: '600',
    fontSize: 14,
  },
});
