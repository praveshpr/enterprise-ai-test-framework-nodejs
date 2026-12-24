const llmService = require('./llmService');
const htmlCleaner = require('../utils/htmlCleaner');
const logger = require('../utils/logger');

class PageObjectGenerator {
  async generatePOM(page, pageName = 'GeneratedPage') {
    const cleanedDOM = htmlCleaner.cleanDOM(await page.content());
    const systemInstruction = `You are a Principal Test Automation Architect.
Analyze the provided HTML DOM and generate a clean, modular JavaScript Page Object Model class.`;
    const pomCode = await llmService.queryLocalLLM(`Page Name: ${pageName}\nDOM Snapshot:\n${cleanedDOM}`, systemInstruction);
    logger.info(`Generated Page Object Model code for ${pageName}`);
    return pomCode;
  }
}

module.exports = new PageObjectGenerator();
