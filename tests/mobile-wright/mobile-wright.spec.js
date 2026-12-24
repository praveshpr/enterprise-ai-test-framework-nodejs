const { test } = require('@playwright/test');
const { MobilewrightDriver } = require('../../src/mobile-wright/mobilewrightDriver');

test.describe('Mobilewright Native Mobile Suite', { tag: ['@teamB', '@mobilewright'] }, () => {
  test('Launches mobile app with Mobilewright', { tag: ['@smoke'] }, async () => {
    test.skip(process.env.SKIP_NATIVE_MOBILE === 'true', 'Skipped when native mobile is disabled');
    const driver = new MobilewrightDriver(process.env.MOBILE_PLATFORM || 'android');
    await driver.init();
    await driver.quit();
  });
});
