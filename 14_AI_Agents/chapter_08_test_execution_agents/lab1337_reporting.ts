/**
 * Lab 1337: AI-Enhanced Test Reporting
 *
 * CONCEPT:
 * AI-enhanced reporting goes beyond raw data to provide insights,
 * summaries, and actionable recommendations. An AI agent can
 * generate human-readable reports with intelligent analysis.
 *
 * BULLET POINTS:
 * - Multi-format: HTML, JSON, Markdown, Slack
 * - AI summaries: Natural language insights
 * - Trend analysis: Historical comparisons
 * - Recommendations: Actionable next steps
 * - Visualizations: Charts and graphs
 *
 * EXAMPLES:
 * - Generate executive summary for stakeholders
 * - Create detailed technical reports
 * - Send Slack notifications with insights
 */

// ============================================
// 1. Report Types
// ============================================

interface TestRunData {
  runId: string;
  timestamp: Date;
  environment: string;
  duration: number;
  results: TestResultData[];
}

interface TestResultData {
  testId: string;
  name: string;
  suite: string;
  status: 'passed' | 'failed' | 'skipped';
  duration: number;
  error?: string;
}

interface ReportConfig {
  format: 'html' | 'json' | 'markdown' | 'slack';
  includeDetails: boolean;
  includeInsights: boolean;
  includeTrends: boolean;
}

// ============================================
// 2. Report Generator
// ============================================

class ReportGenerator {
  // Generate report in specified format
  generate(data: TestRunData, config: ReportConfig): string {
    switch (config.format) {
      case 'html':
        return this.generateHTML(data, config);
      case 'json':
        return this.generateJSON(data, config);
      case 'markdown':
        return this.generateMarkdown(data, config);
      case 'slack':
        return this.generateSlack(data, config);
      default:
        throw new Error(`Unknown format: ${config.format}`);
    }
  }

  private generateHTML(data: TestRunData, config: ReportConfig): string {
    const summary = this.calculateSummary(data);
    const insights = config.includeInsights ? this.generateInsights(data) : [];

    return `
<!DOCTYPE html>
<html>
<head>
  <title>Test Report - ${data.runId}</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 20px; }
    .summary { display: flex; gap: 20px; margin-bottom: 20px; }
    .stat { padding: 15px; border-radius: 8px; text-align: center; }
    .passed { background: #d4edda; color: #155724; }
    .failed { background: #f8d7da; color: #721c24; }
    .skipped { background: #fff3cd; color: #856404; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 10px; border: 1px solid #ddd; text-align: left; }
    th { background: #f5f5f5; }
    .insight { padding: 10px; background: #e7f3ff; border-left: 4px solid #0066cc; margin: 10px 0; }
  </style>
</head>
<body>
  <h1>Test Report</h1>
  <p>Run ID: ${data.runId} | ${data.timestamp.toISOString()}</p>

  <div class="summary">
    <div class="stat passed"><h2>${summary.passed}</h2>Passed</div>
    <div class="stat failed"><h2>${summary.failed}</h2>Failed</div>
    <div class="stat skipped"><h2>${summary.skipped}</h2>Skipped</div>
  </div>

  <p><strong>Pass Rate:</strong> ${summary.passRate.toFixed(1)}% | <strong>Duration:</strong> ${(data.duration / 1000).toFixed(1)}s</p>

  ${insights.length > 0 ? `
  <h2>🔍 Insights</h2>
  ${insights.map(i => `<div class="insight">${i}</div>`).join('')}
  ` : ''}

  ${config.includeDetails ? `
  <h2>Test Results</h2>
  <table>
    <tr><th>Test</th><th>Suite</th><th>Status</th><th>Duration</th></tr>
    ${data.results.map(r => `
    <tr>
      <td>${r.name}</td>
      <td>${r.suite}</td>
      <td class="${r.status}">${r.status.toUpperCase()}</td>
      <td>${r.duration}ms</td>
    </tr>
    `).join('')}
  </table>
  ` : ''}
</body>
</html>`;
  }

  private generateJSON(data: TestRunData, config: ReportConfig): string {
    const summary = this.calculateSummary(data);
    const report: any = {
      runId: data.runId,
      timestamp: data.timestamp.toISOString(),
      environment: data.environment,
      summary,
    };

    if (config.includeInsights) {
      report.insights = this.generateInsights(data);
    }

    if (config.includeDetails) {
      report.results = data.results;
    }

    return JSON.stringify(report, null, 2);
  }

  private generateMarkdown(data: TestRunData, config: ReportConfig): string {
    const summary = this.calculateSummary(data);
    const insights = config.includeInsights ? this.generateInsights(data) : [];

    let md = `# Test Report\n\n`;
    md += `**Run ID:** ${data.runId}  \n`;
    md += `**Date:** ${data.timestamp.toISOString()}  \n`;
    md += `**Environment:** ${data.environment}\n\n`;

    md += `## Summary\n\n`;
    md += `| Metric | Value |\n`;
    md += `|--------|-------|\n`;
    md += `| Total | ${summary.total} |\n`;
    md += `| ✅ Passed | ${summary.passed} |\n`;
    md += `| ❌ Failed | ${summary.failed} |\n`;
    md += `| ⏭️ Skipped | ${summary.skipped} |\n`;
    md += `| Pass Rate | ${summary.passRate.toFixed(1)}% |\n`;
    md += `| Duration | ${(data.duration / 1000).toFixed(1)}s |\n\n`;

    if (insights.length > 0) {
      md += `## 🔍 Insights\n\n`;
      insights.forEach(i => {
        md += `> ${i}\n\n`;
      });
    }

    if (config.includeDetails) {
      md += `## Test Results\n\n`;
      md += `| Test | Suite | Status | Duration |\n`;
      md += `|------|-------|--------|----------|\n`;
      data.results.forEach(r => {
        const icon = r.status === 'passed' ? '✅' : r.status === 'failed' ? '❌' : '⏭️';
        md += `| ${r.name} | ${r.suite} | ${icon} ${r.status} | ${r.duration}ms |\n`;
      });
    }

    return md;
  }

  private generateSlack(data: TestRunData, config: ReportConfig): string {
    const summary = this.calculateSummary(data);
    const insights = config.includeInsights ? this.generateInsights(data) : [];

    const emoji = summary.failed === 0 ? '✅' : summary.passRate >= 80 ? '⚠️' : '❌';

    const blocks = [
      {
        type: 'header',
        text: { type: 'plain_text', text: `${emoji} Test Run Complete` },
      },
      {
        type: 'section',
        fields: [
          { type: 'mrkdwn', text: `*Passed:* ${summary.passed}` },
          { type: 'mrkdwn', text: `*Failed:* ${summary.failed}` },
          { type: 'mrkdwn', text: `*Pass Rate:* ${summary.passRate.toFixed(1)}%` },
          { type: 'mrkdwn', text: `*Duration:* ${(data.duration / 1000).toFixed(1)}s` },
        ],
      },
    ];

    if (insights.length > 0) {
      blocks.push({
        type: 'section',
        text: { type: 'mrkdwn', text: `*Insights:*\n${insights.map(i => `• ${i}`).join('\n')}` },
      } as any);
    }

    return JSON.stringify({ blocks });
  }

  private calculateSummary(data: TestRunData) {
    const total = data.results.length;
    const passed = data.results.filter(r => r.status === 'passed').length;
    const failed = data.results.filter(r => r.status === 'failed').length;
    const skipped = data.results.filter(r => r.status === 'skipped').length;

    return {
      total,
      passed,
      failed,
      skipped,
      passRate: total > 0 ? (passed / total) * 100 : 0,
    };
  }

  private generateInsights(data: TestRunData): string[] {
    const insights: string[] = [];
    const summary = this.calculateSummary(data);

    // Pass rate insight
    if (summary.passRate === 100) {
      insights.push('🎉 All tests passed! Great job!');
    } else if (summary.passRate >= 90) {
      insights.push(`High pass rate (${summary.passRate.toFixed(1)}%). Minor issues to address.`);
    } else if (summary.passRate < 70) {
      insights.push(`⚠️ Low pass rate (${summary.passRate.toFixed(1)}%). Immediate attention needed.`);
    }

    // Failure analysis
    const failures = data.results.filter(r => r.status === 'failed');
    if (failures.length > 0) {
      const suites = [...new Set(failures.map(f => f.suite))];
      if (suites.length === 1) {
        insights.push(`All failures in "${suites[0]}" suite. Consider focused investigation.`);
      }

      // Check for timeout patterns
      const timeouts = failures.filter(f => f.error?.includes('timeout'));
      if (timeouts.length > 0) {
        insights.push(`${timeouts.length} timeout failures detected. Check application performance.`);
      }
    }

    // Duration insight
    const avgDuration = data.results.reduce((sum, r) => sum + r.duration, 0) / data.results.length;
    const slowTests = data.results.filter(r => r.duration > avgDuration * 2);
    if (slowTests.length > 0) {
      insights.push(`${slowTests.length} tests are significantly slower than average.`);
    }

    return insights;
  }
}

// ============================================
// 3. Example Usage
// ============================================

function exampleReporting() {
  const testData: TestRunData = {
    runId: 'run-20240115-001',
    timestamp: new Date(),
    environment: 'staging',
    duration: 45000,
    results: [
      { testId: 't1', name: 'login success', suite: 'auth', status: 'passed', duration: 1200 },
      { testId: 't2', name: 'login failure', suite: 'auth', status: 'passed', duration: 800 },
      { testId: 't3', name: 'signup', suite: 'auth', status: 'failed', duration: 2500, error: 'Element not found' },
      { testId: 't4', name: 'add to cart', suite: 'cart', status: 'passed', duration: 1500 },
      { testId: 't5', name: 'checkout', suite: 'cart', status: 'failed', duration: 30000, error: 'Timeout waiting' },
      { testId: 't6', name: 'search', suite: 'search', status: 'passed', duration: 900 },
    ],
  };

  const generator = new ReportGenerator();

  console.log('='.repeat(50));
  console.log('📊 REPORT GENERATION DEMO');
  console.log('='.repeat(50));

  // Generate Markdown report
  const mdReport = generator.generate(testData, {
    format: 'markdown',
    includeDetails: true,
    includeInsights: true,
    includeTrends: false,
  });

  console.log('\n📝 Markdown Report:\n');
  console.log(mdReport);
}

/**
 * EXERCISE:
 * 1. Add trend charts with historical data
 * 2. Implement AI-generated summaries
 * 3. Create email report delivery
 * 4. Add custom report templates
 * 5. Implement report scheduling
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you generate actionable insights?
 * A1: Analyze patterns in failures, compare with history,
 *     identify anomalies, and provide specific recommendations
 *     based on failure categories.
 *
 * Q2: How do you handle large test suites in reports?
 * A2: Use pagination, filtering, and aggregation. Show
 *     summary first with drill-down capability. Highlight
 *     failures and anomalies prominently.
 */

/**
 * LEARNING:
 * - Multi-format reports serve different audiences
 * - AI insights add value beyond raw data
 * - Visualizations improve comprehension
 * - Actionable recommendations drive improvement
 *
 * ONE LINER:
 * "Reporting: Transform data into decisions."
 */

export { ReportGenerator };
