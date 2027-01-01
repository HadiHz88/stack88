import { createTV, createTwMerge, cx, type VariantProps } from 'tailwind-variants/config';

// Without these, the merger reads `shadow-ledge` as a shadow colour and drops it next to
// `shadow-accent-strong`; keep in sync with @project-manager/tailwind-config/tokens.css.
const twMergeConfig = {
  extend: {
    theme: {
      font: ['display'],
      shadow: ['ledge-sm', 'ledge', 'raised', 'overlay'],
      'inset-shadow': ['well'],
      spacing: ['gutter', 'section'],
      container: ['prose', 'page'],
      ease: ['press'],
    },
  },
};

const customTwMerge = createTwMerge(twMergeConfig);

export const tv = createTV({ twMergeConfig });

type ClassInput = string | false | null | undefined;

export function cn(...inputs: readonly ClassInput[]): string {
  return customTwMerge(inputs.filter((value): value is string => typeof value === 'string'));
}

export { cx, type VariantProps };
