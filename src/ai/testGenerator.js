const llmService = require('./llmService');
const logger = require('../utils/logger');

class TestGenerator {
  constructor() {
    this.matchMode = 'normalized';
    this.customRuleFn = null;
    this.elementRegistry = new Map();
    this.methodRegistry = new Set();
  }

  setMatchMode(mode) { this.matchMode = mode; }
  setCustomDeduplicationRule(fn) { this.customRuleFn = fn; this.matchMode = 'custom'; }
  registerElement(key, selector) {
    this.elementRegistry.set(key, selector);
    logger.info(`[Deduplicator] Registered element "${key}": "${JSON.stringify(selector)}"`);
  }
  clearRegistry() { this.elementRegistry.clear(); this.methodRegistry.clear(); }
  normalizeString(str) {
    if (typeof str !== 'string') return JSON.stringify(str);
    return str.replace(/['"]/g, '').replace(/\s+/g, '').trim().toLowerCase();
  }

  deduplicateElementsAndMethods(spec) {
    const deduplicatedElements = {};
    const selectorToKeyMap = new Map();
    if (spec.elements) {
      for (const [key, selector] of Object.entries(spec.elements)) {
        const normSelector = this.normalizeString(selector);
        let existingKey = null;
        for (const [regKey, regSel] of this.elementRegistry.entries()) {
          if (this.matchMode === 'exact' ? regSel === selector : this.normalizeString(regSel) === normSelector) {
            existingKey = regKey;
            break;
          }
        }
        if (existingKey) {
          selectorToKeyMap.set(key, existingKey);
        } else {
          deduplicatedElements[key] = selector;
          this.elementRegistry.set(key, selector);
          selectorToKeyMap.set(key, key);
        }
      }
    }
    const deduplicatedSteps = [];
    if (spec.steps) {
      for (const step of spec.steps) {
        const targetElement = step.element ? selectorToKeyMap.get(step.element) || step.element : null;
        const stepKey = `${step.action}_${targetElement || ''}_${step.value || ''}`;
        if (!this.methodRegistry.has(stepKey)) {
          this.methodRegistry.add(stepKey);
          deduplicatedSteps.push({ ...step, element: targetElement });
        }
      }
    }
    return { title: spec.title || 'Autonomous Generated Test', elements: deduplicatedElements, steps: deduplicatedSteps };
  }

  async generateFromPrompt(page, prompt) {
    const systemInstruction = `Convert plain text user prompts into structured test JSON.
Return ONLY valid JSON: { "title": "...", "elements": { "key": "selector" }, "steps": [ { "action": "goto|click|fill|press|assert", "element": "key", "value": "...", "condition": "..." } ] }`;
    const rawResponse = await llmService.queryLocalLLM(prompt, systemInstruction);
    try {
      const jsonMatch = rawResponse.match(/\{[\s\S]*\}/);
      return this.deduplicateElementsAndMethods(JSON.parse(jsonMatch[0]));
    } catch (e) {
      logger.error(`Failed to parse structured JSON: ${e.message}`);
      return null;
    }
  }

  resolveLocator(page, selector) {
    if (typeof selector === 'object' && selector.role) return page.getByRole(selector.role, selector.options || {});
    if (typeof selector === 'string') {
      if (selector.startsWith('testId=')) return page.getByTestId(selector.replace('testId=', ''));
      if (selector.startsWith('label=')) return page.getByLabel(selector.replace('label=', ''));
      if (selector.startsWith('placeholder=')) return page.getByPlaceholder(selector.replace('placeholder=', ''));
      if (selector.startsWith('text=')) return page.getByText(selector.replace('text=', ''));
      return page.locator(selector);
    }
    return selector;
  }

  async executeTest(page, spec, expect) {
    for (const step of spec.steps) {
      const loc = step.element && spec.elements[step.element] ? this.resolveLocator(page, spec.elements[step.element]) : null;
      switch (step.action) {
        case 'goto': await page.goto(step.value); break;
        case 'click': await loc.click(); break;
        case 'fill': await loc.fill(step.value); break;
        case 'press': await page.keyboard.press(step.value); break;
        case 'assert':
          if (step.condition === 'toBeVisible') await expect(loc).toBeVisible();
          else if (step.condition === 'toHaveText') await expect(loc).toHaveText(step.value);
          else if (step.condition === 'toContainText') await expect(loc).toContainText(step.value);
          break;
      }
    }
  }
}

module.exports = new TestGenerator();
