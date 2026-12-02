import { ActivityIndicator, StyleSheet, View } from 'react-native';

import './src/lib/i18n';

import { authClient } from './src/features/auth/api/auth-client';
import { AuthScreen } from './src/features/auth/screens/AuthScreen';
import { ProfileScreen } from './src/features/users/screens/ProfileScreen';

export default function App() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  return session?.user ? <ProfileScreen /> : <AuthScreen />;
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fafafa',
  },
});
