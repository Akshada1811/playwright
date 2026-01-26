/**
 * Lab 1218: Parallel Execution on Cloud Grids
 *
 * CONCEPT:
 * Parallel execution on cloud grids allows running tests across multiple
 * browsers simultaneously. This dramatically reduces total test time
 * and enables comprehensive cross-browser coverage.
 *
 * BULLET POINTS:
 * - Playwright parallel workers
 * - Cloud grid parallelization
 * - Sharding strategies
 * - Resource optimization
 * - Cost management
 *
 * EXAMPLES:
 * - Run 100 tests in 10 parallel sessions
 * - Cross-browser matrix testing
 * - CI/CD parallel pipelines
 */

import { chromium, Browser, BrowserContext } from '@playwright/test';

// ============================================
// 1. Parallel Execution Manager
// ============================================

interface TestJob {
  id: string;
  name: string;
  browser: string;
  platform: string;
  testFn: (context: BrowserContext) => Promise<void>;
}

interface TestResult {
  id: string;
  name: string;
  passed: boolean;
  duration: number;
  error?: string;
}

class ParallelExecutionManager {
  private maxParallel: number;
  private results: TestResult[] = [];

  constructor(maxParallel: number = 5) {
    this.maxParallel = maxParallel;
  }

  // Run jobs in parallel batches
  async runJobs(
    jobs: TestJob[],
    connectFn: (browser: string, platform: string) => Promise<Browser>
  ): Promise<TestResult[]> {
    const batches = this.createBatches(jobs, this.maxParallel);

    console.log(`📊 Running ${jobs.length} tests in ${batches.length} batches`);
    console.log(`   Max parallel: ${this.maxParallel}`);

    for (let i = 0; i < batches.length; i++) {
      console.log(`\n🔄 Batch ${i + 1}/${batches.length}`);
      const batchResults = await this.runBatch(batches[i], connectFn);
      this.results.push(...batchResults);
    }

    return this.results;
  }

  // Run a single batch
  private async runBatch(
    jobs: TestJob[],
    connectFn: (browser: string, platform: string) => Promise<Browser>
  ): Promise<TestResult[]> {
    const promises = jobs.map(job => this.runSingleJob(job, connectFn));
    return Promise.all(promises);
  }

  // Run a single job
  private async runSingleJob(
    job: TestJob,
    connectFn: (browser: string, platform: string) => Promise<Browser>
  ): Promise<TestResult> {
    const startTime = Date.now();
    let browser: Browser | null = null;

    try {
      browser = await connectFn(job.browser, job.platform);
      const context = await browser.newContext();

      await job.testFn(context);

      await context.close();

      const duration = Date.now() - startTime;
      console.log(`  ✅ ${job.name} (${duration}ms)`);

      return {
        id: job.id,
        name: job.name,
        passed: true,
        duration,
      };
    } catch (error: any) {
      const duration = Date.now() - startTime;
      console.log(`  ❌ ${job.name}: ${error.message}`);

      return {
        id: job.id,
        name: job.name,
        passed: false,
        duration,
        error: error.message,
      };
    } finally {
      if (browser) await browser.close();
    }
  }

  // Create batches from jobs
  private createBatches<T>(items: T[], batchSize: number): T[][] {
    const batches: T[][] = [];
    for (let i = 0; i < items.length; i += batchSize) {
      batches.push(items.slice(i, i + batchSize));
    }
    return batches;
  }

  // Get summary
  getSummary(): { total: number; passed: number; failed: number; duration: number } {
    const passed = this.results.filter(r => r.passed).length;
    const totalDuration = this.results.reduce((sum, r) => sum + r.duration, 0);

    return {
      total: this.results.length,
      passed,
      failed: this.results.length - passed,
      duration: totalDuration,
    };
  }
}

// ============================================
// 2. Playwright Config for Parallel
// ============================================

const PARALLEL_CONFIG = `
// playwright.config.ts for parallel execution
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',

  // Parallel execution settings
  fullyParallel: true,
  workers: process.env.CI ? 10 : 5,

  // Retry failed tests
  retries: process.env.CI ? 2 : 0,

  // Reporter
  reporter: [
    ['html'],
    ['json', { outputFile: 'results.json' }],
  ],

  // Projects for cross-browser
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});
`;

// ============================================
// 3. Sharding Strategy
// ============================================

const SHARDING_EXAMPLE = `
# GitHub Actions matrix for sharding
jobs:
  test:
    strategy:
      matrix:
        shard: [1, 2, 3, 4, 5]
    steps:
      - name: Run tests
        run: npx playwright test --shard=\${{ matrix.shard }}/5
`;

// ============================================
// 4. Cost Optimization
// ============================================

const COST_OPTIMIZATION = {
  strategies: [
    'Run on cloud grids only in CI, not locally',
    'Use parallel execution to minimize total time',
    'Test on essential browsers only (Chrome, Safari, Firefox)',
    'Use smart test selection to run only affected tests',
    'Cache browser installations',
  ],
  parallelFormula: 'Total Time = (Tests × Avg Duration) / Parallel Sessions',
  example: {
    tests: 100,
    avgDuration: 30, // seconds
    parallelSessions: 10,
    totalTime: '100 × 30 / 10 = 300 seconds = 5 minutes',
  },
};

// ============================================
// 5. Example Usage
// ============================================

function exampleParallelExecution(): void {
  console.log('='.repeat(50));
  console.log('⚡ PARALLEL EXECUTION ON CLOUD GRIDS');
  console.log('='.repeat(50));

  // Parallel settings
  console.log('\n1️⃣ Playwright Parallel Settings:\n');
  console.log('   fullyParallel: true');
  console.log('   workers: 10');
  console.log('   --shard=1/5 for CI sharding');

  // Time calculation
  console.log('\n2️⃣ Time Calculation:\n');
  console.log(`   ${COST_OPTIMIZATION.example.tests} tests × ${COST_OPTIMIZATION.example.avgDuration}s`);
  console.log(`   ÷ ${COST_OPTIMIZATION.example.parallelSessions} parallel = ${COST_OPTIMIZATION.example.totalTime}`);

  // Cost optimization
  console.log('\n3️⃣ Cost Optimization:\n');
  COST_OPTIMIZATION.strategies.slice(0, 3).forEach(strategy => {
    console.log(`   • ${strategy}`);
  });

  // Manager example
  console.log('\n4️⃣ Parallel Manager:\n');
  const manager = new ParallelExecutionManager(5);
  console.log(`   Max parallel: ${manager['maxParallel']}`);
  console.log('   Batches jobs automatically');
}

// Run example
exampleParallelExecution();

/**
 * EXERCISE:
 * 1. Configure parallel workers
 * 2. Set up CI sharding
 * 3. Run cross-browser matrix
 * 4. Measure time savings
 * 5. Optimize for cost
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you determine optimal parallel count?
 * A1: Consider: cloud plan limits, test isolation,
 *     resource usage, and cost. Start with 5-10
 *     and adjust based on results.
 *
 * Q2: What's the difference between workers and shards?
 * A2: Workers run tests in parallel within one machine.
 *     Shards split tests across multiple machines.
 *     Use both for maximum parallelization.
 */

/**
 * LEARNING:
 * - Parallel execution reduces total test time
 * - Sharding distributes tests across CI machines
 * - Balance parallelization with cost
 * - Test isolation is critical for parallel tests
 *
 * ONE LINER:
 * "Parallel execution: Run 100 tests in the time of 10."
 */

export { ParallelExecutionManager, COST_OPTIMIZATION, PARALLEL_CONFIG };
