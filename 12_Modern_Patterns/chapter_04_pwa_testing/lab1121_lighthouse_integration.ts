/**
 * Lab 1121: Lighthouse Integration for PWA Testing
 *
 * CONCEPT:
 * Lighthouse is Google's automated tool for auditing web pages. Integrate
 * Lighthouse into your test suite to automatically verify PWA requirements,
 * performance, accessibility, and best practices.
 *
 * BULLET POINTS:
 * - Lighthouse categories
 * - Programmatic API
 * - CI integration
 * - Score thresholds
 * - Custom audits
 *
 * EXAMPLES:
 * - Lighthouse runner
 * - Score assertions
 * - CI configuration
 */

// ============================================
// 1. Lighthouse Categories
// ============================================

interface LighthouseCategory {
  id: string;
  title: string;
  description: string;
  weight: number;
}

const LIGHTHOUSE_CATEGORIES: LighthouseCategory[] = [
  {
    id: 'performance',
    title: 'Performance',
    description: 'How fast your page loads and becomes interactive',
    weight: 1,
  },
  {
    id: 'accessibility',
    title: 'Accessibility',
    description: 'How accessible your page is to all users',
    weight: 1,
  },
  {
    id: 'best-practices',
    title: 'Best Practices',
    description: 'Does your page follow web best practices',
    weight: 1,
  },
  {
    id: 'seo',
    title: 'SEO',
    description: 'Is your page optimized for search engines',
    weight: 1,
  },
  {
    id: 'pwa',
    title: 'PWA',
    description: 'Does your page meet PWA requirements',
    weight: 1,
  },
];

// ============================================
// 2. Lighthouse Configuration
// ============================================

interface LighthouseConfig {
  url: string;
  categories: string[];
  device: 'mobile' | 'desktop';
  throttling: boolean;
  thresholds: Record<string, number>;
}

const DEFAULT_CONFIG: LighthouseConfig = {
  url: '',
  categories: ['performance', 'accessibility', 'best-practices', 'seo', 'pwa'],
  device: 'mobile',
  throttling: true,
  thresholds: {
    performance: 90,
    accessibility: 90,
    'best-practices': 90,
    seo: 90,
    pwa: 90,
  },
};

// ============================================
// 3. Lighthouse Result Types
// ============================================

interface LighthouseAudit {
  id: string;
  title: string;
  score: number | null;
  scoreDisplayMode: 'binary' | 'numeric' | 'informative';
  description: string;
}

interface LighthouseCategoryResult {
  id: string;
  title: string;
  score: number;
  auditRefs: { id: string; weight: number }[];
}

interface LighthouseResult {
  url: string;
  fetchTime: string;
  categories: Record<string, LighthouseCategoryResult>;
  audits: Record<string, LighthouseAudit>;
}

// ============================================
// 4. Lighthouse Runner (Simulated)
// ============================================

class LighthouseRunner {
  private config: LighthouseConfig;

  constructor(config: Partial<LighthouseConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  // Run Lighthouse audit (simulated for demo)
  async run(url: string): Promise<LighthouseResult> {
    console.log(`Running Lighthouse audit on ${url}...`);

    // In real implementation, use lighthouse npm package:
    // const lighthouse = require('lighthouse');
    // const result = await lighthouse(url, options);

    // Simulated result
    return {
      url,
      fetchTime: new Date().toISOString(),
      categories: {
        performance: { id: 'performance', title: 'Performance', score: 0.85, auditRefs: [] },
        accessibility: { id: 'accessibility', title: 'Accessibility', score: 0.92, auditRefs: [] },
        'best-practices': { id: 'best-practices', title: 'Best Practices', score: 0.88, auditRefs: [] },
        seo: { id: 'seo', title: 'SEO', score: 0.95, auditRefs: [] },
        pwa: { id: 'pwa', title: 'PWA', score: 0.78, auditRefs: [] },
      },
      audits: {},
    };
  }

  // Check if scores meet thresholds
  checkThresholds(result: LighthouseResult): { passed: boolean; failures: string[] } {
    const failures: string[] = [];

    for (const [category, threshold] of Object.entries(this.config.thresholds)) {
      const categoryResult = result.categories[category];
      if (categoryResult) {
        const score = categoryResult.score * 100;
        if (score < threshold) {
          failures.push(`${category}: ${score.toFixed(0)} < ${threshold}`);
        }
      }
    }

    return {
      passed: failures.length === 0,
      failures,
    };
  }

  // Generate report
  generateReport(result: LighthouseResult): string {
    const lines: string[] = [];
    lines.push('# Lighthouse Report\n');
    lines.push(`**URL:** ${result.url}`);
    lines.push(`**Date:** ${result.fetchTime}\n`);
    lines.push('## Scores\n');

    for (const [id, category] of Object.entries(result.categories)) {
      const score = (category.score * 100).toFixed(0);
      const emoji = category.score >= 0.9 ? '🟢' : category.score >= 0.5 ? '🟡' : '🔴';
      lines.push(`${emoji} **${category.title}:** ${score}`);
    }

    return lines.join('\n');
  }
}

// ============================================
// 5. CI Integration
// ============================================

const LIGHTHOUSE_CI_CONFIG = `
// lighthouserc.js
module.exports = {
  ci: {
    collect: {
      url: ['http://localhost:3000/', 'http://localhost:3000/about'],
      numberOfRuns: 3,
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.9 }],
        'categories:accessibility': ['error', { minScore: 0.9 }],
        'categories:best-practices': ['error', { minScore: 0.9 }],
        'categories:seo': ['error', { minScore: 0.9 }],
        'categories:pwa': ['warn', { minScore: 0.8 }],
      },
    },
    upload: {
      target: 'temporary-public-storage',
    },
  },
};
`;

const GITHUB_ACTIONS_LIGHTHOUSE = `
name: Lighthouse CI
on: [push]
jobs:
  lighthouse:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Setup Node
        uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm ci
      - run: npm run build
      - name: Run Lighthouse CI
        uses: treosh/lighthouse-ci-action@v10
        with:
          configPath: './lighthouserc.js'
          uploadArtifacts: true
`;

// ============================================
// 6. Example Usage
// ============================================

function exampleLighthouseIntegration(): void {
  console.log('='.repeat(60));
  console.log('🔦 LIGHTHOUSE INTEGRATION');
  console.log('='.repeat(60));

  // 1. Categories
  console.log('\n1️⃣ Lighthouse Categories:\n');
  LIGHTHOUSE_CATEGORIES.forEach(c => {
    console.log(`   ${c.title}: ${c.description}`);
  });

  // 2. Runner
  console.log('\n2️⃣ Lighthouse Runner:\n');
  const runner = new LighthouseRunner({
    thresholds: { performance: 85, accessibility: 90 },
  });
  console.log('   Runner configured with custom thresholds');

  // 3. Simulated result
  console.log('\n3️⃣ Sample Scores:\n');
  const sampleResult: LighthouseResult = {
    url: 'https://example.com',
    fetchTime: new Date().toISOString(),
    categories: {
      performance: { id: 'performance', title: 'Performance', score: 0.85, auditRefs: [] },
      accessibility: { id: 'accessibility', title: 'Accessibility', score: 0.92, auditRefs: [] },
    },
    audits: {},
  };
  Object.entries(sampleResult.categories).forEach(([_, cat]) => {
    console.log(`   ${cat.title}: ${(cat.score * 100).toFixed(0)}`);
  });

  // 4. Threshold check
  console.log('\n4️⃣ Threshold Check:\n');
  const check = runner.checkThresholds(sampleResult);
  console.log(`   Passed: ${check.passed}`);
  if (check.failures.length > 0) {
    check.failures.forEach(f => console.log(`   ❌ ${f}`));
  }

  // 5. CI integration
  console.log('\n5️⃣ CI Integration:\n');
  console.log('   - lighthouserc.js for configuration');
  console.log('   - GitHub Actions for automation');
  console.log('   - Threshold assertions for quality gates');
}

// Run example
exampleLighthouseIntegration();

/**
 * EXERCISE:
 * 1. Run Lighthouse on your PWA
 * 2. Set up score thresholds
 * 3. Integrate with CI/CD
 * 4. Fix failing audits
 * 5. Track scores over time
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How to run Lighthouse programmatically?
 * A1: Use the lighthouse npm package:
 *     const lighthouse = require('lighthouse');
 *     const result = await lighthouse(url, options);
 *     Or use Lighthouse CI for automation.
 *
 * Q2: What scores should I target?
 * A2: Aim for 90+ in all categories. Performance
 *     can be harder on mobile. PWA score requires
 *     service worker and manifest.
 */

/**
 * LEARNING:
 * - Audit all five categories
 * - Set realistic thresholds
 * - Integrate with CI/CD
 * - Track scores over time
 *
 * ONE LINER:
 * "Lighthouse automates what would take hours to audit manually."
 */

export { LighthouseRunner, LIGHTHOUSE_CATEGORIES, DEFAULT_CONFIG };
