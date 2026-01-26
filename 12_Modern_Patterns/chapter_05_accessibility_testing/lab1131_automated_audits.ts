/**
 * Lab 1131: Automated Accessibility Audits
 *
 * CONCEPT:
 * Integrate accessibility audits into your CI/CD pipeline to catch
 * issues early. Combine multiple tools, set thresholds, and generate
 * reports for continuous accessibility monitoring.
 *
 * BULLET POINTS:
 * - CI/CD integration
 * - Multiple audit tools
 * - Threshold configuration
 * - Report generation
 * - Trend tracking
 *
 * EXAMPLES:
 * - Audit runner
 * - CI configuration
 * - Report aggregation
 */

// ============================================
// 1. Audit Tools
// ============================================

interface AuditTool {
  name: string;
  type: 'library' | 'service' | 'browser';
  coverage: string;
  integration: string;
}

const AUDIT_TOOLS: AuditTool[] = [
  { name: 'axe-core', type: 'library', coverage: '~57% of WCAG', integration: '@axe-core/playwright' },
  { name: 'Lighthouse', type: 'browser', coverage: 'PWA + a11y', integration: 'lighthouse-ci' },
  { name: 'Pa11y', type: 'library', coverage: 'WCAG 2.1', integration: 'pa11y-ci' },
  { name: 'WAVE', type: 'service', coverage: 'WCAG + best practices', integration: 'API' },
  { name: 'HTML_CodeSniffer', type: 'library', coverage: 'WCAG 2.1', integration: 'npm package' },
];

// ============================================
// 2. Audit Configuration
// ============================================

interface AuditConfig {
  urls: string[];
  tools: string[];
  thresholds: {
    violations: number;
    criticalViolations: number;
    score?: number;
  };
  exclude: string[];
  tags: string[];
}

const DEFAULT_AUDIT_CONFIG: AuditConfig = {
  urls: [],
  tools: ['axe-core'],
  thresholds: {
    violations: 0,
    criticalViolations: 0,
    score: 90,
  },
  exclude: ['#third-party', 'iframe'],
  tags: ['wcag2a', 'wcag2aa', 'wcag21aa'],
};

// ============================================
// 3. Audit Runner
// ============================================

interface AuditResult {
  url: string;
  tool: string;
  timestamp: string;
  violations: number;
  criticalViolations: number;
  score?: number;
  details: { id: string; impact: string; count: number }[];
}

interface AuditSummary {
  totalUrls: number;
  totalViolations: number;
  criticalViolations: number;
  passedThreshold: boolean;
  results: AuditResult[];
}

class AccessibilityAuditRunner {
  private config: AuditConfig;
  private results: AuditResult[] = [];

  constructor(config: Partial<AuditConfig> = {}) {
    this.config = { ...DEFAULT_AUDIT_CONFIG, ...config };
  }

  // Run audit on single URL
  async auditUrl(url: string): Promise<AuditResult> {
    console.log(`Auditing ${url}...`);

    // In real implementation, use axe-core:
    // const results = await new AxeBuilder({ page }).analyze();

    // Simulated result
    const result: AuditResult = {
      url,
      tool: 'axe-core',
      timestamp: new Date().toISOString(),
      violations: Math.floor(Math.random() * 5),
      criticalViolations: Math.floor(Math.random() * 2),
      score: 85 + Math.floor(Math.random() * 15),
      details: [
        { id: 'color-contrast', impact: 'serious', count: 2 },
        { id: 'image-alt', impact: 'critical', count: 1 },
      ],
    };

    this.results.push(result);
    return result;
  }

  // Run audit on all configured URLs
  async auditAll(): Promise<AuditSummary> {
    this.results = [];

    for (const url of this.config.urls) {
      await this.auditUrl(url);
    }

    return this.getSummary();
  }

  // Get summary
  getSummary(): AuditSummary {
    const totalViolations = this.results.reduce((sum, r) => sum + r.violations, 0);
    const criticalViolations = this.results.reduce((sum, r) => sum + r.criticalViolations, 0);

    return {
      totalUrls: this.results.length,
      totalViolations,
      criticalViolations,
      passedThreshold:
        totalViolations <= this.config.thresholds.violations &&
        criticalViolations <= this.config.thresholds.criticalViolations,
      results: this.results,
    };
  }

  // Generate report
  generateReport(): string {
    const summary = this.getSummary();
    const lines: string[] = [];

    lines.push('# Accessibility Audit Report\n');
    lines.push(`**Date:** ${new Date().toISOString()}`);
    lines.push(`**URLs Audited:** ${summary.totalUrls}`);
    lines.push(`**Total Violations:** ${summary.totalViolations}`);
    lines.push(`**Critical Violations:** ${summary.criticalViolations}`);
    lines.push(`**Passed Threshold:** ${summary.passedThreshold ? '✅ Yes' : '❌ No'}\n`);

    lines.push('## Results by URL\n');
    summary.results.forEach(r => {
      lines.push(`### ${r.url}`);
      lines.push(`- Violations: ${r.violations}`);
      lines.push(`- Critical: ${r.criticalViolations}`);
      if (r.score) lines.push(`- Score: ${r.score}`);
      lines.push('');
    });

    return lines.join('\n');
  }
}

// ============================================
// 4. CI/CD Configuration
// ============================================

const GITHUB_ACTIONS_A11Y = `
name: Accessibility Audit
on: [push, pull_request]

jobs:
  a11y:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Setup Node
        uses: actions/setup-node@v3
        with:
          node-version: 18

      - run: npm ci
      - run: npm run build
      - run: npm run start &

      - name: Run accessibility tests
        run: npx playwright test --project=a11y

      - name: Upload report
        uses: actions/upload-artifact@v3
        if: always()
        with:
          name: a11y-report
          path: a11y-report/
`;

const PA11Y_CI_CONFIG = `
{
  "defaults": {
    "timeout": 30000,
    "wait": 1000,
    "standard": "WCAG2AA",
    "ignore": [
      "WCAG2AA.Principle1.Guideline1_4.1_4_3.G18.Fail"
    ]
  },
  "urls": [
    "http://localhost:3000/",
    "http://localhost:3000/about",
    "http://localhost:3000/contact"
  ]
}
`;

// ============================================
// 5. Example Usage
// ============================================

function exampleAutomatedAudits(): void {
  console.log('='.repeat(60));
  console.log('🤖 AUTOMATED ACCESSIBILITY AUDITS');
  console.log('='.repeat(60));

  // 1. Audit tools
  console.log('\n1️⃣ Audit Tools:\n');
  AUDIT_TOOLS.forEach(t => {
    console.log(`   ${t.name} (${t.type}): ${t.coverage}`);
  });

  // 2. Configuration
  console.log('\n2️⃣ Configuration:\n');
  console.log(`   Thresholds:`);
  console.log(`     - Max violations: ${DEFAULT_AUDIT_CONFIG.thresholds.violations}`);
  console.log(`     - Max critical: ${DEFAULT_AUDIT_CONFIG.thresholds.criticalViolations}`);
  console.log(`     - Min score: ${DEFAULT_AUDIT_CONFIG.thresholds.score}`);

  // 3. Runner usage
  console.log('\n3️⃣ Runner Usage:\n');
  const runner = new AccessibilityAuditRunner({
    urls: ['https://example.com', 'https://example.com/about'],
  });
  console.log('   const runner = new AccessibilityAuditRunner({ urls });');
  console.log('   const summary = await runner.auditAll();');
  console.log('   console.log(runner.generateReport());');

  // 4. CI integration
  console.log('\n4️⃣ CI Integration:\n');
  console.log('   - GitHub Actions workflow');
  console.log('   - Pa11y CI configuration');
  console.log('   - Lighthouse CI');
  console.log('   - Block PR on failures');

  // 5. Best practices
  console.log('\n5️⃣ Best Practices:\n');
  console.log('   - Run on every PR');
  console.log('   - Set zero tolerance for critical issues');
  console.log('   - Track trends over time');
  console.log('   - Combine multiple tools');
}

// Run example
exampleAutomatedAudits();

/**
 * EXERCISE:
 * 1. Set up CI/CD accessibility testing
 * 2. Configure thresholds
 * 3. Generate reports
 * 4. Track trends
 * 5. Block PRs on failures
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: Should I block PRs on accessibility failures?
 * A1: Yes, for critical issues. Set thresholds:
 *     zero critical violations, low tolerance
 *     for serious issues. This prevents regression.
 *
 * Q2: How often should I run accessibility audits?
 * A2: On every PR and nightly on production.
 *     PR checks catch new issues, nightly
 *     catches issues from content changes.
 */

/**
 * LEARNING:
 * - Automate accessibility testing
 * - Set appropriate thresholds
 * - Block PRs on critical issues
 * - Track trends over time
 *
 * ONE LINER:
 * "Automated audits catch issues before users do - run them on every PR."
 */

export { AccessibilityAuditRunner, AUDIT_TOOLS, DEFAULT_AUDIT_CONFIG };
