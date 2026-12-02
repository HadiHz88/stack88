import { Pressable, Text, View } from 'react-native';

import { SUPPORTED_LOCALES } from '@monostack-kit/i18n';

import { getLocale, setLocale } from '@/lib/i18n/i18n';

import { localeSwitcherStyles } from './locale-switcher.styles';

export function LocaleSwitcher() {
  const locale = getLocale();

  return (
    <View style={localeSwitcherStyles.row}>
      {SUPPORTED_LOCALES.map((code) => {
        const selected = code === locale;

        return (
          <Pressable
            accessibilityLabel={code.toUpperCase()}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            key={code}
            onPress={() => void setLocale(code)}
            style={[localeSwitcherStyles.button, selected && localeSwitcherStyles.active]}
          >
            <Text style={localeSwitcherStyles.label}>{code.toUpperCase()}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
