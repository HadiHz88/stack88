import { StyleSheet } from 'react-native';

import { THEME_COLORS } from '@/shared/styles/theme.constants';

export const profileScreenStyles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    gap: 16,
    backgroundColor: THEME_COLORS.CANVAS,
  },
  badge: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: THEME_COLORS.MUTED_STRONG,
  },
  card: {
    backgroundColor: THEME_COLORS.SURFACE,
    borderWidth: 1,
    borderColor: THEME_COLORS.SURFACE_MUTED,
    borderRadius: 10,
    padding: 16,
    gap: 6,
  },
  name: {
    fontSize: 20,
    fontWeight: '600',
    color: THEME_COLORS.INK,
  },
  meta: {
    fontSize: 14,
    color: THEME_COLORS.MUTED,
  },
  error: {
    color: THEME_COLORS.DANGER,
    fontSize: 14,
  },
  signOutButton: {
    borderWidth: 1,
    borderColor: THEME_COLORS.BORDER,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: THEME_COLORS.SURFACE,
  },
  signOutText: {
    color: THEME_COLORS.INK,
    fontWeight: '600',
    fontSize: 14,
  },
});
