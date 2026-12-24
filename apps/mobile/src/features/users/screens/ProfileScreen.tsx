import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { useProfile } from '@/features/users/hooks/useProfile';
import { useSignOut } from '@/features/users/hooks/useSignOut';
import { LocaleSwitcher } from '@/shared/components/LocaleSwitcher';

import { profileScreenStyles } from './profile-screen.styles';

export function ProfileScreen() {
  const { t } = useTranslation(['auth', 'common']);
  const { profile, error, isLoading } = useProfile(t('profile.loadError', { ns: 'common' }));
  const { signOut, isSigningOut } = useSignOut();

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
        onPress={() => void signOut()}
        style={profileScreenStyles.signOutButton}
      >
        <Text style={profileScreenStyles.signOutText}>
          {isSigningOut ? t('signedIn.signingOut') : t('signedIn.signOut')}
        </Text>
      </Pressable>
    </View>
  );
}
