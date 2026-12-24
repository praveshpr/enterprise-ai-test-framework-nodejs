const { test: base, expect } = require('@playwright/test');
const { allure } = require('allure-playwright');
const { SelfHealingEngine } = require('../ai/selfHealingEngine');
const { AccessibilityHelper } = require('../utils/accessibility');
const { VisualTestingHelper } = require('../utils/visualTesting');
const { APIClient } = require('../api/apiClient');
const { MobilewrightDriver } = require('../mobile-wright/mobilewrightDriver');
const testGen = require('../ai/testGenerator');

const test = base.extend({
  autoAllureTags: [
    async ({}, use, testInfo) => {
      if (testInfo.tags) {
        testInfo.tags.forEach((tag) => {
          allure.tag(tag);
          if (tag.startsWith('@team')) allure.owner(tag.replace('@', ''));
        });
      }
      await use();
    },
    { auto: true },
  ],
  aiPage: async ({ page }, use) => { await use(new SelfHealingEngine(page)); },
  ally: async ({ page }, use) => { await use(new AccessibilityHelper(page)); },
  visual: async ({ page }, use) => { await use(new VisualTestingHelper(page)); },
  api: async ({ request }, use) => { await use(new APIClient(request)); },
  mobilewright: async ({}, use) => {
    const driver = new MobilewrightDriver(process.env.MOBILE_PLATFORM || 'android');
    await driver.init();
    await use(driver);
    await driver.quit();
  },
  testGen: async ({}, use) => { await use(testGen); },
});

module.exports = { test, expect };
