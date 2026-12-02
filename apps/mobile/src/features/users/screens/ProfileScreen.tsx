import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { useProfile } from '@/features/users/hooks/useProfile';
import { authClient } from '@/lib/auth-client';
import { LocaleSwitcher } from '@/shared/components/LocaleSwitcher';

import { profileScreenStyles } from './profile-screen.styles';

export function ProfileScreen() {
  const { t } = useTranslation(['auth', 'common']);
  const { profile, error, isLoading } = useProfile(t('profile.loadError', { ns: 'common' }));
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleSignOut(): Promise<void> {
    setIsSigningOut(true);

    try {
      await authClient.signOut();
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <View style={profileScreenStyles.container}>
      <LocaleSwitcher />

      <Text style={profileScreenStyles.badge}>{t('signedIn.badge').toUpperCase()}</Text>

      {isLoading ? <ActivityIndicator /> : null}
      {!isLoading && error ? <Text style={profileScreenStyles.error}>{error}</Text> : null}
      {!isLoading && !error && profile ? (
        <View style={profileScreenStyles.card}>
          <Text style={profileScreenStyles.name}>
            {t('signedIn.greeting', { name: profile.name })}
          </Text>
          <Text style={profileScreenStyles.meta}>{profile.email}</Text>
          {profile.role ? (
            <Text style={profileScreenStyles.meta}>
              {t('profile.role', { ns: 'common', role: profile.role })}
            </Text>
          ) : null}
        </View>
      ) : null}

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: isSigningOut }}
        disabled={isSigningOut}
        onPress={() => void handleSignOut()}
        style={profileScreenStyles.signOutButton}
      >
        <Text style={profileScreenStyles.signOutText}>
          {isSigningOut ? t('signedIn.signingOut') : t('signedIn.signOut')}
        </Text>
      </Pressable>
    </View>
  );
}
