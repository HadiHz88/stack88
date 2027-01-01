import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';

const PHOTO = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
);

// One journey rather than three tests: in production the API allows three sign-ups per address in
// ten seconds, which separate tests would use up in a single run.
test('a visitor signs up, stays signed in and uploads a photo', async ({ page }) => {
  const blocked: string[] = [];
  page.on('console', (message) => {
    if (message.text().includes('Content Security Policy')) {
      blocked.push(message.text());
    }
  });

  await test.step('sign up', async () => {
    await page.goto('/sign-up');
    await page.getByLabel('Name').fill('Ada Lovelace');
    await page.getByLabel('Email').fill(`ada-${randomUUID()}@example.com`);
    await page.getByLabel('Password', { exact: true }).fill('super-secure-password');
    await page.getByRole('button', { name: 'Create account' }).click();

    await expect(page.getByText('Ada Lovelace').first()).toBeVisible();
    await expect(page).toHaveURL('/');
  });

  await test.step('stay signed in after a refresh', async () => {
    await page.reload();

    await expect(page.getByRole('button', { name: 'Account menu' })).toBeVisible();
    await expect(page).toHaveURL('/');
  });

  await test.step('upload a photo', async () => {
    await page.goto('/settings');
    await page
      .getByLabel('Profile photo')
      .setInputFiles({ name: 'ada.png', mimeType: 'image/png', buffer: PHOTO });

    await expect(page.getByText('Profile photo updated.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Change photo' })).toBeVisible();
    await page.reload();
    await expect(page.locator('main img')).toHaveJSProperty('naturalWidth', 1);
  });

  expect(blocked).toEqual([]);
});
