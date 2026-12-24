const { test, expect } = require('../../src/fixtures/baseTest');

test.describe('Mobile Web Emulation Suite', { tag: ['@teamB', '@mobile-web'] }, () => {
  test('Verifies touch navigation on mobile viewports', { tag: ['@smoke'] }, async ({ page }) => {
    await page.goto('https://demo.playwright.dev/todomvc/');
    await page.getByPlaceholder('What needs to be done?').fill('Mobile Task');
    await page.keyboard.press('Enter');
    await expect(page.getByText('Mobile Task')).toBeVisible();
  });
});
