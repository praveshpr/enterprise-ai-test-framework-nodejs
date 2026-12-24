const fs = require('fs');
const path = require('path');

class ModuleReportGenerator {
  constructor() { this.modules = {}; }

  onTestEnd(test, result) {
    const relPath = path.relative(process.cwd(), test.location.file);
    const parts = relPath.split(path.sep);
    const moduleName = parts[0] === 'tests' && parts[1] ? parts[1] : 'general';
    if (!this.modules[moduleName]) {
      this.modules[moduleName] = { module: moduleName, passed: 0, failed: 0, skipped: 0, tests: [] };
    }
    if (result.status === 'passed') this.modules[moduleName].passed++;
    else if (result.status === 'skipped') this.modules[moduleName].skipped++;
    else this.modules[moduleName].failed++;
    this.modules[moduleName].tests.push({
      title: test.title,
      status: result.status,
      durationMs: result.duration,
      tags: test.tags || [],
    });
  }

  onEnd() {
    const rootDir = path.join(process.cwd(), 'reports');
    fs.mkdirSync(rootDir, { recursive: true });
    for (const [mod, data] of Object.entries(this.modules)) {
      const modDir = path.join(rootDir, mod);
      fs.mkdirSync(modDir, { recursive: true });
      fs.writeFileSync(path.join(modDir, 'report.json'), JSON.stringify(data, null, 2));
      const html = `<!DOCTYPE html><html><head><title>${mod.toUpperCase()} Report</title></head>
<body style="font-family:sans-serif;padding:20px;">
<h1>Module Report: ${mod}</h1>
<p><b>Passed:</b> ${data.passed} | <b>Failed:</b> ${data.failed} | <b>Skipped:</b> ${data.skipped}</p>
<table border="1" cellpadding="6" cellspacing="0"><tr><th>Test</th><th>Status</th><th>Duration (ms)</th></tr>
${data.tests.map((t) => `<tr><td>${t.title}</td><td>${t.status}</td><td>${t.durationMs}</td></tr>`).join('')}
</table></body></html>`;
      fs.writeFileSync(path.join(modDir, 'index.html'), html);
    }
    fs.writeFileSync(
      path.join(rootDir, 'combined-summary.json'),
      JSON.stringify({ generatedAt: new Date().toISOString(), modules: this.modules }, null, 2)
    );
  }
}

module.exports = ModuleReportGenerator;
