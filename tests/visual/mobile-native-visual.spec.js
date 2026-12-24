const { test } = require('@playwright/test');

test.describe('Mobile Native Visual Suite', { tag: ['@teamB', '@visual', '@mobile-native'] }, () => {
  test('Compares native screen snapshots', { tag: ['@regression'] }, async () => {
    test.skip(true, 'Requires active Appium session');
  });
});
