export const AUTH_BASE_PATH = '/api/auth';
export const AUTH_APP_NAME = 'monostack-kit';

// Better Auth validates proxy entries as IP/CIDR only; expand NodeAdapter keywords.
export const PROXY_KEYWORDS: Record<string, readonly string[]> = {
  loopback: ['127.0.0.1/8', '::1/128'],
  linklocal: ['169.254.0.0/16', 'fe80::/10'],
  uniquelocal: ['10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16', 'fc00::/7'],
};
