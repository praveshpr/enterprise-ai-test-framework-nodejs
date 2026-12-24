const { test } = require('@playwright/test');
const { NativeMobileDriver } = require('../../src/mobile/appiumDriver');

test.describe('Native Mobile (Appium)', { tag: ['@teamB', '@mobile-native'] }, () => {
  test('Perform native app login and gesture', { tag: ['@smoke'] }, async () => {
    test.skip(process.env.SKIP_NATIVE_MOBILE === 'true', 'Skipped when native mobile is disabled');
    const driver = new NativeMobileDriver('android');
    await driver.init();
    await driver.fill('~username-input', 'testuser@example.com');
    await driver.fill('~password-input', 'Password123');
    await driver.click('~login-button');
    await driver.swipe(500, 1500, 500, 300);
    await driver.quit();
  });
});
