class SlackPieChartReporter {
  constructor() {
    this.stats = { passed: 0, failed: 0, skipped: 0, flaky: 0 };
    this.startTime = Date.now();
  }

  onTestEnd(test, result) {
    if (result.status === 'passed') this.stats.passed++;
    else if (result.status === 'failed' || result.status === 'timedOut') this.stats.failed++;
    else if (result.status === 'skipped') this.stats.skipped++;
    else if (result.status === 'interrupted') this.stats.flaky++;
  }

  async onEnd() {
    const webhookUrl = process.env.SLACK_WEBHOOK_URL;
    if (!webhookUrl) return;
    const total = this.stats.passed + this.stats.failed + this.stats.skipped + this.stats.flaky;
    const durationSec = ((Date.now() - this.startTime) / 1000).toFixed(1);
    const passRate = total > 0 ? ((this.stats.passed / total) * 100).toFixed(1) : '0.0';
    const chartConfig = {
      type: 'pie',
      data: {
        labels: [`Passed (${this.stats.passed})`, `Failed (${this.stats.failed})`, `Skipped (${this.stats.skipped})`, `Flaky (${this.stats.flaky})`],
        datasets: [{ data: [this.stats.passed, this.stats.failed, this.stats.skipped, this.stats.flaky], backgroundColor: ['#2ecc71', '#e74c3c', '#f1c40f', '#9b59b6'] }],
      },
      options: { title: { display: true, text: `Test Execution (${passRate}% Pass Rate)` }, legend: { position: 'bottom' } },
    };
    const chartUrl = `https://quickchart.io/chart?w=500&h=300&c=${encodeURIComponent(JSON.stringify(chartConfig))}`;
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: `Automated Test Run Completed — ${passRate}% Passed`,
        blocks: [
          { type: 'header', text: { type: 'plain_text', text: 'Playwright, Mobilewright & Security Summary' } },
          {
            type: 'section',
            fields: [
              { type: 'mrkdwn', text: `*Total:*\n${total}` },
              { type: 'mrkdwn', text: `*Pass Rate:*\n${passRate}%` },
              { type: 'mrkdwn', text: `*Passed:*\n${this.stats.passed}` },
              { type: 'mrkdwn', text: `*Failed:*\n${this.stats.failed}` },
              { type: 'mrkdwn', text: `*Skipped:*\n${this.stats.skipped}` },
              { type: 'mrkdwn', text: `*Duration:*\n${durationSec}s` },
            ],
          },
          { type: 'image', image_url: chartUrl, alt_text: 'Test Execution Pie Chart' },
        ],
      }),
    });
  }
}

module.exports = SlackPieChartReporter;
