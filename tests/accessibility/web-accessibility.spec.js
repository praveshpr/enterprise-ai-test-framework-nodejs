const { test } = require('../../src/fixtures/baseTest');

test.describe('Web Accessibility Compliance', { tag: ['@teamA', '@a11y', '@web'] }, () => {
  test('Enforces WCAG 2.1 AA on landing page', { tag: ['@smoke'] }, async ({ page, ally }) => {
    await page.goto('https://demo.playwright.dev/todomvc/');
    await ally.checkAccessibility();
  });
});
