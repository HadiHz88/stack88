import { extendTailwindMerge } from 'tailwind-merge';
import { createTV, cx, type VariantProps } from 'tailwind-variants';

const twMergeConfig = {};

const customTwMerge = extendTailwindMerge(twMergeConfig);

export const tv = createTV({ twMergeConfig });

type ClassInput = string | false | null | undefined;

export function cn(...inputs: readonly ClassInput[]): string {
  return customTwMerge(inputs.filter((value): value is string => typeof value === 'string'));
}

export { cx, type VariantProps };
