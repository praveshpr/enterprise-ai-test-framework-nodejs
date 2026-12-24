const { remote } = require('webdriverio');
const appiumConfig = require('../../appium.config');
const logger = require('../utils/logger');

class NativeMobileDriver {
  constructor(platform = 'android') {
    this.platform = platform.toLowerCase();
    this.driver = null;
  }

  async init() {
    const capabilities = this.platform === 'ios' ? appiumConfig.iosCapabilities : appiumConfig.androidCapabilities;
    logger.info(`Starting Appium Native Mobile Driver for ${this.platform}`);
    this.driver = await remote({
      protocol: 'http',
      hostname: appiumConfig.serverOptions.host,
      port: appiumConfig.serverOptions.port,
      path: '/',
      capabilities,
    });
    return this.driver;
  }

  async click(selector) {
    const el = await this.driver.$(selector);
    await el.waitForDisplayed({ timeout: 10000 });
    await el.click();
  }

  async fill(selector, text) {
    const el = await this.driver.$(selector);
    await el.waitForDisplayed({ timeout: 10000 });
    await el.setValue(text);
  }

  async swipe(startX, startY, endX, endY, duration = 800) {
    await this.driver.action('pointer')
      .move({ duration: 0, x: startX, y: startY })
      .down({ button: 0 })
      .move({ duration, x: endX, y: endY })
      .up({ button: 0 })
      .perform();
  }

  async quit() {
    if (this.driver) await this.driver.deleteSession();
  }
}

module.exports = { NativeMobileDriver };
