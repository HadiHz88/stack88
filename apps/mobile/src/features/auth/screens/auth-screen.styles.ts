import { StyleSheet } from 'react-native';

import { THEME_COLORS } from '@/shared/styles/theme.constants';

export const authScreenStyles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    gap: 12,
    backgroundColor: THEME_COLORS.CANVAS,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: THEME_COLORS.INK,
  },
  subtitle: {
    fontSize: 14,
    color: THEME_COLORS.MUTED,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: THEME_COLORS.BORDER,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: THEME_COLORS.SURFACE,
  },
  error: {
    color: THEME_COLORS.DANGER,
    fontSize: 13,
  },
  primaryButton: {
    backgroundColor: THEME_COLORS.INK,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  primaryButtonText: {
    color: THEME_COLORS.SURFACE,
    fontWeight: '600',
    fontSize: 14,
  },
  switchLink: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  switchText: {
    color: THEME_COLORS.MUTED_STRONG,
    fontSize: 13,
  },
});
