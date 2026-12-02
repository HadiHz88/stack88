import { StyleSheet } from 'react-native';

import { THEME_COLORS } from '@/shared/styles/theme.constants';

export const localeSwitcherStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginBottom: 16,
  },
  button: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  active: {
    backgroundColor: THEME_COLORS.SURFACE_MUTED,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME_COLORS.INK,
  },
});
