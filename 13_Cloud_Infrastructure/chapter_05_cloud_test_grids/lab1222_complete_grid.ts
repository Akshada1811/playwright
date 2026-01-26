/**
 * Lab 1222: Complete Cloud Grid Setup
 *
 * CONCEPT:
 * This lab brings together all cloud grid concepts into a complete,
 * production-ready setup. It includes multi-provider support, parallel
 * execution, debugging, and CI/CD integration.
 *
 * BULLET POINTS:
 * - Multi-provider abstraction
 * - Complete configuration
 * - CI/CD integration
 * - Cost optimization
 * - Best practices checklist
 *
 * EXAMPLES:
 * - Production-ready grid setup
 * - GitHub Actions integration
 * - Provider comparison
 */

import { chromium, Browser, BrowserContext } from '@playwright/test';

// ============================================
// 1. Multi-Provider Grid Manager
// ============================================

type GridProvider = 'browserstack' | 'saucelabs' | 'lambdatest';

interface GridConfig {
  provider: GridProvider;
  username: string;
  accessKey: string;
  buildName: string;
  projectName: string;
}

interface BrowserConfig {
  browser: string;
  version: string;
  platform: string;
}

class UnifiedGridManager {
  private config: GridConfig;

  constructor(config: GridConfig) {
    this.config = config;
  }

  // Get CDP endpoint for provider
  private getCdpEndpoint(): string {
    const endpoints: Record<GridProvider, string> = {
      browserstack: 'wss://cdp.browserstack.com/playwright',
      saucelabs: 'wss://cdp.us-west-1.saucelabs.com/playwright',
      lambdatest: 'wss://cdp.lambdatest.com/playwright',
    };
    return endpoints[this.config.provider];
  }

  // Build capabilities for provider
  private buildCapabilities(browserConfig: BrowserConfig, testName: string): object {
    const caps: Record<GridProvider, object> = {
      browserstack: {
        browserName: browserConfig.browser,
        'bstack:options': {
          os: browserConfig.platform.split(' ')[0],
          osVersion: browserConfig.platform.split(' ')[1],
          browserVersion: browserConfig.version,
          projectName: this.config.projectName,
          buildName: this.config.buildName,
          sessionName: testName,
          debug: true,
          networkLogs: true,
          video: true,
        },
      },
      saucelabs: {
        browserName: browserConfig.browser,
        browserVersion: browserConfig.version,
        platformName: browserConfig.platform,
        'sauce:options': {
          username: this.config.username,
          accessKey: this.config.accessKey,
          name: testName,
          build: this.config.buildName,
          recordVideo: true,
          recordScreenshots: true,
        },
      },
      lambdatest: {
        browserName: browserConfig.browser,
        browserVersion: browserConfig.version,
        'LT:Options': {
          platform: browserConfig.platform,
          build: this.config.buildName,
          name: testName,
          user: this.config.username,
          accessKey: this.config.accessKey,
          video: true,
          network: true,
          console: true,
        },
      },
    };
    return caps[this.config.provider];
  }

  // Connect to grid
  async connect(browserConfig: BrowserConfig, testName: string): Promise<Browser> {
    const caps = this.buildCapabilities(browserConfig, testName);
    const wsEndpoint = `${this.getCdpEndpoint()}?capabilities=${encodeURIComponent(
      JSON.stringify(caps)
    )}`;

    const browser = await chromium.connect(wsEndpoint);
    console.log(`🔗 Connected to ${this.config.provider}: ${browserConfig.browser}`);
    return browser;
  }
}

// ============================================
// 2. Provider Comparison
// ============================================

const PROVIDER_COMPARISON = {
  browserstack: {
    strengths: ['Real devices', 'Local testing', 'Extensive browser coverage'],
    pricing: 'Per parallel session',
    playwrightSupport: 'Native CDP',
  },
  saucelabs: {
    strengths: ['Extended debugging', 'Performance testing', 'Enterprise features'],
    pricing: 'Per parallel session',
    playwrightSupport: 'Native CDP',
  },
  lambdatest: {
    strengths: ['HyperExecute speed', 'Geolocation', 'Competitive pricing'],
    pricing: 'Per parallel session',
    playwrightSupport: 'Native CDP',
  },
};

// ============================================
// 3. GitHub Actions Workflow
// ============================================

const GITHUB_ACTIONS_GRID = `
# .github/workflows/cloud-tests.yml
name: Cloud Grid Tests

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        browser: [chrome, firefox, safari]
        include:
          - browser: chrome
            platform: 'Windows 11'
          - browser: firefox
            platform: 'Windows 11'
          - browser: safari
            platform: 'macOS Sonoma'

    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: Install dependencies
        run: npm ci

      - name: Run tests on \${{ matrix.browser }}
        env:
          GRID_USERNAME: \${{ secrets.GRID_USERNAME }}
          GRID_ACCESS_KEY: \${{ secrets.GRID_ACCESS_KEY }}
          BROWSER: \${{ matrix.browser }}
          PLATFORM: \${{ matrix.platform }}
        run: npx playwright test --project=cloud-\${{ matrix.browser }}
`;

// ============================================
// 4. Best Practices Checklist
// ============================================

const GRID_CHECKLIST = {
  setup: [
    '✅ Store credentials in environment variables',
    '✅ Use OIDC or secrets manager for CI',
    '✅ Configure retry for flaky network',
    '✅ Set appropriate timeouts',
  ],
  execution: [
    '✅ Run on grids only in CI (not local)',
    '✅ Use parallel execution efficiently',
    '✅ Test essential browsers only',
    '✅ Use smart test selection',
  ],
  debugging: [
    '✅ Enable video for failed tests',
    '✅ Capture network logs',
    '✅ Mark test status on grid',
    '✅ Link to grid session in reports',
  ],
  cost: [
    '✅ Monitor parallel usage',
    '✅ Clean up old sessions',
    '✅ Use retain-on-failure for videos',
    '✅ Review monthly usage reports',
  ],
};

// ============================================
// 5. Example Usage
// ============================================

function exampleCompleteGrid(): void {
  console.log('='.repeat(50));
  console.log('🌐 COMPLETE CLOUD GRID SETUP');
  console.log('='.repeat(50));

  // Provider comparison
  console.log('\n1️⃣ Provider Comparison:\n');
  Object.entries(PROVIDER_COMPARISON).forEach(([provider, info]) => {
    console.log(`   ${provider}:`);
    console.log(`     Strengths: ${info.strengths[0]}`);
  });

  // Unified manager
  console.log('\n2️⃣ Unified Grid Manager:\n');
  console.log('   Supports: BrowserStack, Sauce Labs, LambdaTest');
  console.log('   Single API for all providers');

  // Checklist
  console.log('\n3️⃣ Best Practices:\n');
  console.log('   Setup:');
  GRID_CHECKLIST.setup.slice(0, 2).forEach(item => console.log(`     ${item}`));
  console.log('   Execution:');
  GRID_CHECKLIST.execution.slice(0, 2).forEach(item => console.log(`     ${item}`));

  // CI/CD
  console.log('\n4️⃣ CI/CD Integration:\n');
  console.log('   GitHub Actions matrix for browsers');
  console.log('   Secrets for credentials');
  console.log('   Parallel jobs for speed');
}

// Run example
exampleCompleteGrid();

/**
 * EXERCISE:
 * 1. Set up accounts on all three providers
 * 2. Create unified grid manager
 * 3. Configure GitHub Actions workflow
 * 4. Run cross-browser tests
 * 5. Compare results and costs
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you choose a cloud grid provider?
 * A1: Consider: pricing, browser coverage, features,
 *     support, and integration with your CI/CD.
 *     Try free tiers before committing.
 *
 * Q2: How do you optimize cloud grid costs?
 * A2: Run on grids only in CI. Use parallel efficiently.
 *     Test essential browsers only. Use smart test
 *     selection. Monitor usage regularly.
 */

/**
 * LEARNING:
 * - Unified manager abstracts provider differences
 * - CI/CD integration automates cross-browser testing
 * - Best practices ensure reliability and cost efficiency
 * - Provider choice depends on specific needs
 *
 * ONE LINER:
 * "Cloud grids: Test everywhere, own nothing."
 */

export { UnifiedGridManager, PROVIDER_COMPARISON, GRID_CHECKLIST };
