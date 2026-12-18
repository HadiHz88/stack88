import { describe, expect, it } from 'vitest';

import { webPageUrl } from './web-url.utils';

describe('webPageUrl', () => {
  it('stays on the current origin when no web URL is configured', () => {
    expect(webPageUrl('/reset-password', undefined, 'https://app.example.com')).toBe(
      'https://app.example.com/reset-password',
    );
  });

  it('sends the desktop app to the configured web origin', () => {
    expect(webPageUrl('/reset-password', 'https://app.example.com', 'tauri://localhost')).toBe(
      'https://app.example.com/reset-password',
    );
  });
});
