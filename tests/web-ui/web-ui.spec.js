const { test, expect } = require('../../src/fixtures/baseTest');

test.describe('Web UI & AI Self-Healing Suite', { tag: ['@teamA', '@ui', '@web'] }, () => {
  test('Adds task on TodoMVC', { tag: ['@smoke'] }, async ({ page }) => {
    await page.goto('https://demo.playwright.dev/todomvc/');
    await page.getByPlaceholder('What needs to be done?').fill('Verify Framework');
    await page.keyboard.press('Enter');
    await expect(page.getByText('Verify Framework')).toBeVisible();
  });
});
