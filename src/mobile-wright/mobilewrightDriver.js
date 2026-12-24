const logger = require('../utils/logger');

class MobilewrightDriver {
  constructor(platform = 'android') {
    this.platform = platform.toLowerCase();
    this.session = null;
  }

  async init(deviceOptions = {}) {
    logger.info(`[Mobilewright] Initializing ${this.platform} session...`);
    const mobilewright = require('mobilewright');
    this.session = await mobilewright.launch({
      platform: this.platform,
      app: process.env.ANDROID_APP_PATH || process.env.IOS_APP_PATH,
      ...deviceOptions,
    });
    return this.session;
  }

  async click(selector) { await this.session.locator(selector).click(); }
  async fill(selector, text) { await this.session.locator(selector).fill(text); }
  async quit() { if (this.session) await this.session.close(); }
}

module.exports = { MobilewrightDriver };
