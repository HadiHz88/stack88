import { ActivityIndicator, View } from 'react-native';

import '@/lib/i18n/i18n';

import { AuthScreen } from '@/features/auth/screens/AuthScreen';
import { ProfileScreen } from '@/features/users/screens/ProfileScreen';
import { authClient } from '@/lib/auth-client';

import { appStyles } from './app.styles';

export default function App() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return (
      <View style={appStyles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  return session?.user ? <ProfileScreen /> : <AuthScreen />;
}
