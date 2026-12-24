const { AxeBuilder } = require('@axe-core/playwright');
const { allure } = require('allure-playwright');
const logger = require('./logger');

class AccessibilityHelper {
  constructor(page) { this.page = page; }

  async checkAccessibility(options = { tags: ['wcag2a', 'wcag21aa'] }) {
    logger.info('Executing Axe WCAG accessibility scan...');
    const results = await new AxeBuilder({ page: this.page }).withTags(options.tags).analyze();
    if (results.violations.length > 0) {
      logger.warn(`Accessibility violations detected: ${results.violations.length}`);
      await allure.attachment('Accessibility Violations', JSON.stringify(results.violations, null, 2), 'application/json');
    }
    return results;
  }
}

module.exports = { AccessibilityHelper };
