const { expect } = require('@playwright/test');
const logger = require('./logger');

class VisualTestingHelper {
  constructor(page) { this.page = page; }

  async assertPageSnapshot(snapshotName, maxDiffPixelRatio = 0.05) {
    logger.info(`Asserting page visual snapshot: ${snapshotName}`);
    await expect(this.page).toHaveScreenshot(snapshotName, { maxDiffPixelRatio, fullPage: true });
  }

  async assertElementSnapshot(selector, snapshotName, maxDiffPixelRatio = 0.02) {
    const el = typeof selector === 'string' ? this.page.locator(selector) : selector;
    await expect(el).toHaveScreenshot(snapshotName, { maxDiffPixelRatio });
  }
}

module.exports = { VisualTestingHelper };
