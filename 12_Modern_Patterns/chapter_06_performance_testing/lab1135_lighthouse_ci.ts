/**
 * Lab 1135: Lighthouse CI Integration
 *
 * CONCEPT:
 * Lighthouse CI automates performance audits in your CI/CD pipeline.
 * Set budgets, track trends, and prevent performance regressions
 * before they reach production.
 *
 * BULLET POINTS:
 * - Lighthouse CI setup
 * - Configuration options
 * - Budget assertions
 * - CI/CD integration
 * - Historical tracking
 *
 * EXAMPLES:
 * - LHCI configuration
 * - GitHub Actions setup
 * - Budget assertions
 */

// ============================================
// 1. Lighthouse Categories
// ============================================

interface LighthouseCategory {
  name: string;
  description: string;
  weight: number;
  goodScore: number;
}

const LIGHTHOUSE_CATEGORIES: LighthouseCategory[] = [
  { name: 'Performance', description: 'Page load speed and responsiveness', weight: 1, goodScore: 90 },
  { name: 'Accessibility', description: 'Accessibility best practices', weight: 1, goodScore: 90 },
  { name: 'Best Practices', description: 'Web development best practices', weight: 1, goodScore: 90 },
  { name: 'SEO', description: 'Search engine optimization', weight: 1, goodScore: 90 },
  { name: 'PWA', description: 'Progressive Web App requirements', weight: 0, goodScore: 90 },
];

// ============================================
// 2. Lighthouse CI Configuration
// ============================================

interface LHCIConfig {
  ci: {
    collect: {
      url: string[];
      numberOfRuns: number;
      settings?: {
        preset?: 'desktop' | 'mobile';
        throttling?: {
          cpuSlowdownMultiplier: number;
        };
      };
    };
    assert: {
      assertions: Record<string, ['error' | 'warn', { minScore: number }]>;
    };
    upload?: {
      target: 'temporary-public-storage' | 'lhci' | 'filesystem';
      serverBaseUrl?: string;
    };
  };
}

const EXAMPLE_LHCI_CONFIG: LHCIConfig = {
  ci: {
    collect: {
      url: ['http://localhost:3000/', 'http://localhost:3000/about'],
      numberOfRuns: 3,
      settings: {
        preset: 'desktop',
      },
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.9 }],
        'categories:accessibility': ['error', { minScore: 0.9 }],
        'categories:best-practices': ['warn', { minScore: 0.9 }],
        'categories:seo': ['warn', { minScore: 0.9 }],
      },
    },
    upload: {
      target: 'temporary-public-storage',
    },
  },
};

// ============================================
// 3. Lighthouse CI Configuration File
// ============================================

const LIGHTHOUSERC_JSON = `
{
  "ci": {
    "collect": {
      "url": [
        "http://localhost:3000/",
        "http://localhost:3000/about",
        "http://localhost:3000/contact"
      ],
      "numberOfRuns": 3,
      "settings": {
        "preset": "desktop"
      }
    },
    "assert": {
      "assertions": {
        "categories:performance": ["error", { "minScore": 0.9 }],
        "categories:accessibility": ["error", { "minScore": 0.9 }],
        "categories:best-practices": ["warn", { "minScore": 0.9 }],
        "categories:seo": ["warn", { "minScore": 0.9 }],
        "first-contentful-paint": ["warn", { "maxNumericValue": 2000 }],
        "largest-contentful-paint": ["error", { "maxNumericValue": 2500 }],
        "cumulative-layout-shift": ["error", { "maxNumericValue": 0.1 }],
        "total-blocking-time": ["warn", { "maxNumericValue": 300 }]
      }
    },
    "upload": {
      "target": "temporary-public-storage"
    }
  }
}
`;

// ============================================
// 4. GitHub Actions Workflow
// ============================================

const GITHUB_ACTIONS_LHCI = `
name: Lighthouse CI
on: [push, pull_request]

jobs:
  lighthouse:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Setup Node
        uses: actions/setup-node@v3
        with:
          node-version: 18

      - name: Install dependencies
        run: npm ci

      - name: Build
        run: npm run build

      - name: Start server
        run: npm run start &

      - name: Wait for server
        run: npx wait-on http://localhost:3000

      - name: Run Lighthouse CI
        run: |
          npm install -g @lhci/cli
          lhci autorun
        env:
          LHCI_GITHUB_APP_TOKEN: \${{ secrets.LHCI_GITHUB_APP_TOKEN }}

      - name: Upload results
        uses: actions/upload-artifact@v3
        if: always()
        with:
          name: lighthouse-results
          path: .lighthouseci/
`;

// ============================================
// 5. Budget Assertions
// ============================================

interface BudgetAssertion {
  metric: string;
  type: 'error' | 'warn';
  threshold: number;
  unit: string;
}

const COMMON_BUDGET_ASSERTIONS: BudgetAssertion[] = [
  { metric: 'categories:performance', type: 'error', threshold: 0.9, unit: 'score' },
  { metric: 'first-contentful-paint', type: 'warn', threshold: 2000, unit: 'ms' },
  { metric: 'largest-contentful-paint', type: 'error', threshold: 2500, unit: 'ms' },
  { metric: 'cumulative-layout-shift', type: 'error', threshold: 0.1, unit: 'score' },
  { metric: 'total-blocking-time', type: 'warn', threshold: 300, unit: 'ms' },
  { metric: 'speed-index', type: 'warn', threshold: 3400, unit: 'ms' },
  { metric: 'interactive', type: 'warn', threshold: 3800, unit: 'ms' },
];

// ============================================
// 6. Example Usage
// ============================================

function exampleLighthouseCI(): void {
  console.log('='.repeat(60));
  console.log('🔦 LIGHTHOUSE CI');
  console.log('='.repeat(60));

  // 1. Categories
  console.log('\n1️⃣ Lighthouse Categories:\n');
  LIGHTHOUSE_CATEGORIES.forEach(c => {
    console.log(`   ${c.name}: ${c.description}`);
    console.log(`      Good score: ${c.goodScore}+`);
  });

  // 2. Setup steps
  console.log('\n2️⃣ Setup Steps:\n');
  console.log('   1. npm install -g @lhci/cli');
  console.log('   2. Create lighthouserc.json');
  console.log('   3. lhci autorun');

  // 3. Budget assertions
  console.log('\n3️⃣ Common Budget Assertions:\n');
  COMMON_BUDGET_ASSERTIONS.slice(0, 4).forEach(b => {
    console.log(`   ${b.metric}: ${b.type} if > ${b.threshold}${b.unit}`);
  });

  // 4. CI integration
  console.log('\n4️⃣ CI Integration:\n');
  console.log('   - GitHub Actions workflow');
  console.log('   - Block PR on failures');
  console.log('   - Upload to LHCI server');
  console.log('   - Track trends over time');

  // 5. Best practices
  console.log('\n5️⃣ Best Practices:\n');
  console.log('   - Run 3+ times for consistency');
  console.log('   - Use desktop preset for CI');
  console.log('   - Set error for critical metrics');
  console.log('   - Set warn for nice-to-have metrics');
}

// Run example
exampleLighthouseCI();

/**
 * EXERCISE:
 * 1. Install Lighthouse CI
 * 2. Create lighthouserc.json
 * 3. Run lhci autorun locally
 * 4. Set up GitHub Actions workflow
 * 5. Configure budget assertions
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How many runs should Lighthouse CI perform?
 * A1: At least 3 runs. Lighthouse results vary
 *     between runs, so multiple runs provide
 *     more reliable median scores.
 *
 * Q2: What's the difference between error and warn?
 * A2: 'error' fails the CI build if threshold
 *     is exceeded. 'warn' logs a warning but
 *     allows the build to pass.
 */

/**
 * LEARNING:
 * - Lighthouse CI automates performance audits
 * - Set budgets to prevent regressions
 * - Run multiple times for consistency
 * - Track trends over time
 *
 * ONE LINER:
 * "Lighthouse CI: Catch performance regressions before they reach production."
 */

export { LIGHTHOUSE_CATEGORIES, EXAMPLE_LHCI_CONFIG, COMMON_BUDGET_ASSERTIONS };
