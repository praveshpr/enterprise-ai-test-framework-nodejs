const logger = require('../utils/logger');
const fs = require('fs');
const path = require('path');

class ZapSecurityScanner {
  constructor() {
    this.zapUrl = process.env.ZAP_BASE_URL || 'http://127.0.0.1:8080';
    this.apiKey = process.env.ZAP_API_KEY || '';
    this.reportDir = path.join('reports', 'security');
  }

  async _callZap(endpoint, params = {}) {
    const url = new URL(`${this.zapUrl}${endpoint}`);
    if (this.apiKey) url.searchParams.set('apikey', this.apiKey);
    Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
    const res = await fetch(url.toString());
    if (!res.ok) throw new Error(`ZAP API Error: ${res.status} ${res.statusText}`);
    return res.json();
  }

  async runBaselineScan(targetUrl) {
    logger.info(`[Security/ZAP] Starting Spider scan on: ${targetUrl}`);
    const spider = await this._callZap('/JSON/spider/action/scan/', { url: targetUrl });
    while (true) {
      const status = await this._callZap('/JSON/spider/view/status/', { scanId: spider.scan });
      if (parseInt(status.status, 10) >= 100) break;
      await new Promise((r) => setTimeout(r, 2000));
    }

    logger.info(`[Security/ZAP] Starting Active scan on: ${targetUrl}`);
    const active = await this._callZap('/JSON/ascan/action/scan/', { url: targetUrl });
    while (true) {
      const status = await this._callZap('/JSON/ascan/view/status/', { scanId: active.scan });
      if (parseInt(status.status, 10) >= 100) break;
      await new Promise((r) => setTimeout(r, 3000));
    }

    const alertsRes = await this._callZap('/JSON/core/view/alerts/', { baseurl: targetUrl });
    const alerts = alertsRes.alerts || [];
    fs.mkdirSync(this.reportDir, { recursive: true });
    fs.writeFileSync(path.join(this.reportDir, 'zap-security-report.json'), JSON.stringify({ targetUrl, totalAlerts: alerts.length, alerts }, null, 2));
    return alerts;
  }
}

module.exports = { ZapSecurityScanner };
