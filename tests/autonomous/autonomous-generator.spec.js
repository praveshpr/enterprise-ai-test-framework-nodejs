const { test, expect } = require('../../src/fixtures/baseTest');

test.describe('Autonomous Prompt-to-Test Suite', { tag: ['@teamA', '@ai', '@autonomous'] }, () => {
  test('Generates and executes test from prompt', { tag: ['@regression'] }, async ({ page, testGen }) => {
    await page.goto('https://demo.playwright.dev/todomvc/');
    testGen.registerElement('mainInput', 'placeholder="What needs to be done?"');
    const spec = await testGen.generateFromPrompt(page, 'Add a todo item "Buy groceries" using placeholder="What needs to be done?"');
    expect(spec).not.toBeNull();
    await testGen.executeTest(page, spec, expect);
  });
});
