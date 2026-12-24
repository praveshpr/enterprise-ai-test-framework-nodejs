const { test, expect } = require('../../src/fixtures/baseTest');
const { allure } = require('allure-playwright');
const { ZapSecurityScanner } = require('../../src/security/zapScanner');

test.describe('Security Vulnerability Scanning (OWASP ZAP)', { tag: ['@teamSec', '@security'] }, () => {
  test('Scans target app and fails on High severity vulnerabilities', { tag: ['@smoke', '@security'] }, async () => {
    test.skip(process.env.SKIP_SECURITY_SCAN === 'true', 'Security scan disabled');
    const scanner = new ZapSecurityScanner();
    const alerts = await scanner.runBaselineScan(process.env.BASE_URL || 'https://demo.playwright.dev/todomvc');
    await allure.attachment('OWASP ZAP Alerts', JSON.stringify(alerts, null, 2), 'application/json');
    expect(alerts.filter((a) => a.risk === 'High').length).toBe(0);
  });
});
