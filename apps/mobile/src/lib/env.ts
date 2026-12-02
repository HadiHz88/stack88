import { parseMobileEnv } from './env.schema';

const rawApiUrl: unknown = process.env['EXPO_PUBLIC_API_URL'];

export const env = parseMobileEnv({
  EXPO_PUBLIC_API_URL: rawApiUrl,
});
