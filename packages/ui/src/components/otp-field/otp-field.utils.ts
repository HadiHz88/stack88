import { ARABIC_DIGITS, DIGIT_BLOCK_SIZE } from './otp-field.constants.js';

function toLatinDigit(digit: string): string {
  return String(digit.charCodeAt(0) % DIGIT_BLOCK_SIZE);
}

export function normalizeNumericCode(value: string): string {
  return value.replaceAll(ARABIC_DIGITS, toLatinDigit).replaceAll(/\D/g, '');
}

export function hasModifier(event: Pick<KeyboardEvent, 'ctrlKey' | 'metaKey'>): boolean {
  return event.ctrlKey || event.metaKey;
}
