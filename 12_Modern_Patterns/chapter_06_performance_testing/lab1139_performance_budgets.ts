/**
 * Lab 1139: Performance Budgets
 *
 * CONCEPT:
 * Performance budgets set limits on metrics like page weight, load time,
 * and request count. They prevent performance regression by failing
 * builds when budgets are exceeded.
 *
 * BULLET POINTS:
 * - Budget types
 * - Setting thresholds
 * - CI/CD enforcement
 * - Monitoring
 * - Alerting
 *
 * EXAMPLES:
 * - Budget configuration
 * - Webpack integration
 * - Lighthouse budgets
 */

// ============================================
// 1. Budget Types
// ============================================

interface BudgetType {
  category: string;
  metrics: string[];
  description: string;
}

const BUDGET_TYPES: BudgetType[] = [
  {
    category: 'Timing',
    metrics: ['Time to Interactive', 'First Contentful Paint', 'Largest Contentful Paint'],
    description: 'How fast the page loads and becomes usable',
  },
  {
    category: 'Quantity',
    metrics: ['Request count', 'Image count', 'Script count'],
    description: 'Number of resources loaded',
  },
  {
    category: 'Size',
    metrics: ['Total page weight', 'JavaScript size', 'Image size', 'CSS size'],
    description: 'Size of resources in bytes',
  },
  {
    category: 'Score',
    metrics: ['Lighthouse Performance', 'Lighthouse Accessibility'],
    description: 'Audit scores from tools like Lighthouse',
  },
];

// ============================================
// 2. Budget Configuration
// ============================================

interface PerformanceBudget {
  timing: {
    tti?: number;      // Time to Interactive (ms)
    fcp?: number;      // First Contentful Paint (ms)
    lcp?: number;      // Largest Contentful Paint (ms)
    cls?: number;      // Cumulative Layout Shift
    tbt?: number;      // Total Blocking Time (ms)
  };
  size: {
    total?: number;    // Total page weight (bytes)
    js?: number;       // JavaScript size (bytes)
    css?: number;      // CSS size (bytes)
    images?: number;   // Image size (bytes)
    fonts?: number;    // Font size (bytes)
  };
  quantity: {
    requests?: number; // Total requests
    scripts?: number;  // Script count
    images?: number;   // Image count
  };
  scores: {
    performance?: number;
    accessibility?: number;
    bestPractices?: number;
    seo?: number;
  };
}

const DEFAULT_BUDGET: PerformanceBudget = {
  timing: {
    tti: 3800,
    fcp: 1800,
    lcp: 2500,
    cls: 0.1,
    tbt: 300,
  },
  size: {
    total: 2 * 1024 * 1024,      // 2 MB
    js: 500 * 1024,              // 500 KB
    css: 100 * 1024,             // 100 KB
    images: 1 * 1024 * 1024,     // 1 MB
    fonts: 200 * 1024,           // 200 KB
  },
  quantity: {
    requests: 50,
    scripts: 10,
    images: 20,
  },
  scores: {
    performance: 90,
    accessibility: 90,
    bestPractices: 90,
    seo: 90,
  },
};

// ============================================
// 3. Budget Checker
// ============================================

interface BudgetViolation {
  metric: string;
  budget: number;
  actual: number;
  unit: string;
  severity: 'error' | 'warning';
}

interface BudgetCheckResult {
  passed: boolean;
  violations: BudgetViolation[];
  summary: string;
}

class PerformanceBudgetChecker {
  private budget: PerformanceBudget;

  constructor(budget: PerformanceBudget = DEFAULT_BUDGET) {
    this.budget = budget;
  }

  // Check timing metrics
  checkTiming(metrics: { fcp?: number; lcp?: number; tti?: number; cls?: number; tbt?: number }): BudgetViolation[] {
    const violations: BudgetViolation[] = [];

    if (this.budget.timing.fcp && metrics.fcp && metrics.fcp > this.budget.timing.fcp) {
      violations.push({
        metric: 'First Contentful Paint',
        budget: this.budget.timing.fcp,
        actual: metrics.fcp,
        unit: 'ms',
        severity: 'error',
      });
    }

    if (this.budget.timing.lcp && metrics.lcp && metrics.lcp > this.budget.timing.lcp) {
      violations.push({
        metric: 'Largest Contentful Paint',
        budget: this.budget.timing.lcp,
        actual: metrics.lcp,
        unit: 'ms',
        severity: 'error',
      });
    }

    if (this.budget.timing.cls && metrics.cls && metrics.cls > this.budget.timing.cls) {
      violations.push({
        metric: 'Cumulative Layout Shift',
        budget: this.budget.timing.cls,
        actual: metrics.cls,
        unit: '',
        severity: 'error',
      });
    }

    return violations;
  }

  // Check size metrics
  checkSize(sizes: { total?: number; js?: number; css?: number; images?: number }): BudgetViolation[] {
    const violations: BudgetViolation[] = [];

    if (this.budget.size.total && sizes.total && sizes.total > this.budget.size.total) {
      violations.push({
        metric: 'Total Page Weight',
        budget: this.budget.size.total,
        actual: sizes.total,
        unit: 'bytes',
        severity: 'error',
      });
    }

    if (this.budget.size.js && sizes.js && sizes.js > this.budget.size.js) {
      violations.push({
        metric: 'JavaScript Size',
        budget: this.budget.size.js,
        actual: sizes.js,
        unit: 'bytes',
        severity: 'warning',
      });
    }

    return violations;
  }

  // Format bytes
  static formatBytes(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
  }

  // Generate report
  generateReport(violations: BudgetViolation[]): BudgetCheckResult {
    const errors = violations.filter(v => v.severity === 'error');
    const warnings = violations.filter(v => v.severity === 'warning');

    return {
      passed: errors.length === 0,
      violations,
      summary: `${errors.length} errors, ${warnings.length} warnings`,
    };
  }
}

// ============================================
// 4. Webpack Budget Configuration
// ============================================

const WEBPACK_BUDGET_CONFIG = `
// webpack.config.js
module.exports = {
  performance: {
    maxAssetSize: 500000,        // 500 KB per asset
    maxEntrypointSize: 500000,   // 500 KB per entry point
    hints: 'error',              // Fail build on violation
    assetFilter: (assetFilename) => {
      // Only check JS and CSS files
      return /\\.(js|css)$/.test(assetFilename);
    },
  },
};
`;

// ============================================
// 5. Lighthouse Budget Configuration
// ============================================

const LIGHTHOUSE_BUDGET_CONFIG = `
// budget.json
[
  {
    "path": "/*",
    "timings": [
      { "metric": "interactive", "budget": 3000 },
      { "metric": "first-contentful-paint", "budget": 1500 }
    ],
    "resourceSizes": [
      { "resourceType": "script", "budget": 300 },
      { "resourceType": "total", "budget": 1000 }
    ],
    "resourceCounts": [
      { "resourceType": "third-party", "budget": 10 }
    ]
  }
]
`;

// ============================================
// 6. Example Usage
// ============================================

function examplePerformanceBudgets(): void {
  console.log('='.repeat(60));
  console.log('💰 PERFORMANCE BUDGETS');
  console.log('='.repeat(60));

  // 1. Budget types
  console.log('\n1️⃣ Budget Types:\n');
  BUDGET_TYPES.forEach(t => {
    console.log(`   ${t.category}: ${t.description}`);
    console.log(`      Metrics: ${t.metrics.slice(0, 2).join(', ')}`);
  });

  // 2. Default budgets
  console.log('\n2️⃣ Recommended Budgets:\n');
  console.log(`   LCP: < ${DEFAULT_BUDGET.timing.lcp}ms`);
  console.log(`   FCP: < ${DEFAULT_BUDGET.timing.fcp}ms`);
  console.log(`   CLS: < ${DEFAULT_BUDGET.timing.cls}`);
  console.log(`   Total Size: < ${PerformanceBudgetChecker.formatBytes(DEFAULT_BUDGET.size.total!)}`);
  console.log(`   JS Size: < ${PerformanceBudgetChecker.formatBytes(DEFAULT_BUDGET.size.js!)}`);

  // 3. Checker usage
  console.log('\n3️⃣ Checker Usage:\n');
  console.log('   const checker = new PerformanceBudgetChecker(budget);');
  console.log('   const violations = checker.checkTiming(metrics);');
  console.log('   const report = checker.generateReport(violations);');

  // 4. Integration points
  console.log('\n4️⃣ Integration Points:\n');
  console.log('   - Webpack performance hints');
  console.log('   - Lighthouse CI budgets');
  console.log('   - Custom CI scripts');
  console.log('   - Monitoring dashboards');
}

// Run example
examplePerformanceBudgets();

/**
 * EXERCISE:
 * 1. Define budgets for your app
 * 2. Set up Webpack performance hints
 * 3. Configure Lighthouse budgets
 * 4. Add budget checks to CI
 * 5. Set up alerting for violations
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you set performance budgets?
 * A1: Start with industry standards (LCP < 2.5s,
 *     JS < 500KB), then adjust based on your
 *     app's baseline and user expectations.
 *
 * Q2: Should budgets fail the build?
 * A2: Yes, for critical metrics. Use 'error' for
 *     must-meet budgets and 'warning' for
 *     nice-to-have targets.
 */

/**
 * LEARNING:
 * - Budgets prevent performance regression
 * - Set limits on timing, size, and quantity
 * - Fail builds on critical violations
 * - Monitor trends over time
 *
 * ONE LINER:
 * "Performance budgets: You can't improve what you don't measure and enforce."
 */

export { PerformanceBudgetChecker, DEFAULT_BUDGET, BUDGET_TYPES };
