import * as catalog from '$paraglide/messages.js';

import type { Locale, Messages } from './i18n.types';

const cache = new Map<Locale, Messages>();

// Build-time only: this wraps a barrel of every locale, so importing it into
// client code ships the whole catalogue. The locale is a parameter because
// Paraglide's `setLocale()` is process-global, and Astro renders concurrently.
export function getMessages(locale: Locale): Messages {
  const cached = cache.get(locale);
  if (cached) {
    return cached;
  }

  // Null prototype: otherwise the `key in target` guard below would resolve
  // Object's `toString`/`constructor` instead of reporting a catalogue miss.
  const bound = new Proxy(Object.create(null) as Messages, {
    get(target, key, receiver) {
      // Probed by test runners and the language itself, not message lookups.
      if (typeof key !== 'string' || key in target || key === 'then') {
        return Reflect.get(target, key, receiver);
      }

      const message = (catalog as Record<string, unknown>)[key];

      if (typeof message !== 'function') {
        throw new Error(
          `[i18n] Unknown message "${key}". Add it to src/i18n/translations/<locale>/*.json.`,
        );
      }

      return (inputs?: Record<string, unknown>) =>
        (message as (i: unknown, o: { locale: Locale }) => string)(inputs ?? {}, { locale });
    },
  });

  cache.set(locale, bound);
  return bound;
}
