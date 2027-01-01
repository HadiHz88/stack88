import { PATH_PARAM_PATTERN } from './endpoint.constants.js';

export function resolvePath(
  path: string,
  params?: Record<string, string | number>,
  query?: Record<string, string | number | boolean | undefined>,
): string {
  const withParams = path.replaceAll(PATH_PARAM_PATTERN, (_match, key: string) => {
    const value = params?.[key];
    if (value === undefined) {
      throw new Error(`Missing path parameter "${key}" for "${path}"`);
    }
    return encodeURIComponent(String(value));
  });

  if (!query) {
    return withParams;
  }

  const entries = Object.entries(query)
    .filter((entry): entry is [string, string | number | boolean] => entry[1] !== undefined)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);

  return entries.length > 0 ? `${withParams}?${entries.join('&')}` : withParams;
}
