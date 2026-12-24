const { test } = require('../../src/fixtures/baseTest');

test.describe('Web Visual Regression', { tag: ['@teamA', '@visual', '@web'] }, () => {
  test('Verifies visual consistency against baseline', { tag: ['@regression'] }, async ({ page, visual }) => {
    await page.goto('https://demo.playwright.dev/todomvc/');
    await visual.assertPageSnapshot('todomvc-landing.png');
  });
});
