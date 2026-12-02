import { StyleSheet } from 'react-native';

import { THEME_COLORS } from '@/shared/styles/theme.constants';

export const appStyles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: THEME_COLORS.CANVAS,
  },
});
