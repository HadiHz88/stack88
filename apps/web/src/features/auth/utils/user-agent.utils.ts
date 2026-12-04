import type { UserAgentSummary } from '$/features/auth/model/auth.types';
import {
  BROWSER_PATTERNS,
  MOBILE_PATTERN,
  OS_PATTERNS,
} from '$/features/auth/model/user-agent.constants';

export function summarizeUserAgent(userAgent: string | null | undefined): UserAgentSummary {
  const value = userAgent ?? '';

  return {
    browser: BROWSER_PATTERNS.find(({ pattern }) => pattern.test(value))?.name ?? null,
    os: OS_PATTERNS.find(({ pattern }) => pattern.test(value))?.name ?? null,
    isMobile: MOBILE_PATTERN.test(value),
  };
}
