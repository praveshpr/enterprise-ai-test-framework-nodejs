const llmService = require('./llmService');
const htmlCleaner = require('../utils/htmlCleaner');
const logger = require('../utils/logger');

class SelfHealingEngine {
  constructor(page) {
    this.page = page;
  }

  resolveLocator(selector) {
    if (typeof selector === 'object' && selector.role) {
      return this.page.getByRole(selector.role, selector.options || {});
    }
    if (typeof selector === 'string') {
      if (selector.startsWith('testId=')) return this.page.getByTestId(selector.replace('testId=', ''));
      if (selector.startsWith('label=')) return this.page.getByLabel(selector.replace('label=', ''));
      if (selector.startsWith('placeholder=')) return this.page.getByPlaceholder(selector.replace('placeholder=', ''));
      if (selector.startsWith('text=')) return this.page.getByText(selector.replace('text=', ''));
      return this.page.locator(selector);
    }
    return selector;
  }

  async smartClick(selector) {
    try {
      await this.resolveLocator(selector).click({ timeout: 5000 });
    } catch {
      logger.warn(`Click failed for "${JSON.stringify(selector)}". Initiating AI self-healing...`);
      const healed = await this.healLocator(selector);
      await this.resolveLocator(healed).click();
    }
  }

  async smartFill(selector, text) {
    try {
      await this.resolveLocator(selector).fill(text, { timeout: 5000 });
    } catch {
      logger.warn(`Fill failed for "${JSON.stringify(selector)}". Initiating AI self-healing...`);
      const healed = await this.healLocator(selector);
      await this.resolveLocator(healed).fill(text);
    }
  }

  async healLocator(failedSelector) {
    const cleanedDOM = htmlCleaner.cleanDOM(await this.page.content());
    const systemPrompt = `You are an expert QA Automation AI specializing in Playwright.
Analyze the DOM snapshot and provide a single robust Playwright locator.
Return ONLY valid JSON matching: {"healedSelector": "your_locator_str_or_object"}`;
    const responseText = await llmService.queryLocalLLM(
      `Failed Selector: ${JSON.stringify(failedSelector)}\n\nDOM Snapshot:\n${cleanedDOM}`,
      systemPrompt
    );
    try {
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      return JSON.parse(jsonMatch[0]).healedSelector;
    } catch {
      logger.error('Failed to parse healed locator from LLM response. Falling back to original.');
      return failedSelector;
    }
  }
}

module.exports = { SelfHealingEngine };
