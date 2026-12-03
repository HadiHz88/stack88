import { twMerge } from 'tailwind-merge';

type ClassInput = string | false | null | undefined;

export function cn(...inputs: readonly ClassInput[]): string {
  return twMerge(inputs.filter((value): value is string => typeof value === 'string'));
}
