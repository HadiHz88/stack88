import { escapeXml } from '~/lib/iso/iso-math.utils';

// Lesson copy marks code with backticks, as the docs' markdown does.
export function inlineCode(text: string): string {
  return escapeXml(text).replaceAll(/`([^`]+)`/g, '<code>$1</code>');
}
