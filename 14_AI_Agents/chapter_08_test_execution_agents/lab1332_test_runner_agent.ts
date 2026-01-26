/**
 * Lab 1332: Test Runner Agent
 *
 * CONCEPT:
 * A Test Runner Agent intelligently executes tests, making decisions
 * about which tests to run, in what order, and how to handle failures.
 * It uses AI to optimize test execution for speed and reliability.
 *
 * BULLET POINTS:
 * - Test discovery: Find and categorize tests
 * - Smart ordering: Run critical tests first
 * - Failure prediction: Skip likely-to-fail tests
 * - Resource management: Optimize browser/worker usage
 * - Real-time decisions: Adapt based on results
 *
 * EXAMPLES:
 * - Run smoke tests before full suite
 * - Skip flaky tests in CI
 * - Prioritize tests for changed code
 */

// ============================================
// 1. Test Types
// ============================================

interface TestCase {
  id: string;
  name: string;
  file: string;
  tags: string[];
  priority: 'critical' | 'high' | 'medium' | 'low';
  estimatedDuration: number; // seconds
  lastResult?: 'passed' | 'failed' | 'skipped';
  flakyScore?: number; // 0-1, higher = more flaky
}

interface TestResult {
  testId: string;
  status: 'passed' | 'failed' | 'skipped' | 'timeout';
  duration: number;
  error?: string;
  screenshot?: string;
  retries: number;
}

interface RunConfig {
  maxWorkers: number;
  timeout: number;
  retries: number;
  failFast: boolean;
  tags?: string[];
  priority?: string[];
}

// ============================================
// 2. Test Runner Agent
// ============================================

class TestRunnerAgent {
  private tests: TestCase[] = [];
  private results: Map<string, TestResult> = new Map();
  private config: RunConfig;
  private running: boolean = false;

  constructor(config: Partial<RunConfig> = {}) {
    this.config = {
      maxWorkers: 4,
      timeout: 30000,
      retries: 2,
      failFast: false,
      ...config,
    };
  }

  // Discover tests
  async discoverTests(testDir: string): Promise<TestCase[]> {
    console.log(`🔍 Discovering tests in: ${testDir}`);

    // Simulated test discovery
    this.tests = [
      { id: 't1', name: 'login success', file: 'auth.spec.ts', tags: ['smoke', 'auth'], priority: 'critical', estimatedDuration: 5 },
      { id: 't2', name: 'login failure', file: 'auth.spec.ts', tags: ['auth'], priority: 'high', estimatedDuration: 3 },
      { id: 't3', name: 'signup flow', file: 'auth.spec.ts', tags: ['auth'], priority: 'high', estimatedDuration: 8 },
      { id: 't4', name: 'add to cart', file: 'cart.spec.ts', tags: ['smoke', 'cart'], priority: 'critical', estimatedDuration: 6 },
      { id: 't5', name: 'checkout', file: 'cart.spec.ts', tags: ['cart'], priority: 'high', estimatedDuration: 10 },
      { id: 't6', name: 'search products', file: 'search.spec.ts', tags: ['search'], priority: 'medium', estimatedDuration: 4 },
      { id: 't7', name: 'filter results', file: 'search.spec.ts', tags: ['search'], priority: 'low', estimatedDuration: 3 },
      { id: 't8', name: 'user profile', file: 'profile.spec.ts', tags: ['profile'], priority: 'medium', estimatedDuration: 5, flakyScore: 0.3 },
    ];

    console.log(`   Found ${this.tests.length} tests`);
    return this.tests;
  }

  // Plan test execution order
  planExecution(): TestCase[] {
    console.log('\n📋 Planning execution order...');

    let planned = [...this.tests];

    // Filter by tags if specified
    if (this.config.tags && this.config.tags.length > 0) {
      planned = planned.filter(t =>
        t.tags.some(tag => this.config.tags!.includes(tag))
      );
    }

    // Sort by priority and estimated duration
    const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };

    planned.sort((a, b) => {
      // Critical tests first
      const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
      if (priorityDiff !== 0) return priorityDiff;

      // Then by flaky score (less flaky first)
      const flakyDiff = (a.flakyScore || 0) - (b.flakyScore || 0);
      if (flakyDiff !== 0) return flakyDiff;

      // Then by duration (faster first)
      return a.estimatedDuration - b.estimatedDuration;
    });

    console.log('   Execution order:');
    planned.forEach((t, i) => {
      console.log(`   ${i + 1}. [${t.priority}] ${t.name} (~${t.estimatedDuration}s)`);
    });

    return planned;
  }

  // Run tests
  async run(): Promise<RunSummary> {
    console.log('\n🚀 Starting test execution...');
    console.log(`   Workers: ${this.config.maxWorkers}`);
    console.log(`   Timeout: ${this.config.timeout}ms`);
    console.log(`   Retries: ${this.config.retries}`);

    this.running = true;
    const startTime = Date.now();
    const planned = this.planExecution();

    // Execute tests (simulated)
    for (const test of planned) {
      if (!this.running) break;

      const result = await this.executeTest(test);
      this.results.set(test.id, result);

      // Fail fast check
      if (this.config.failFast && result.status === 'failed') {
        console.log('\n⚠️ Fail fast triggered - stopping execution');
        break;
      }
    }

    const duration = Date.now() - startTime;
    return this.generateSummary(duration);
  }

  // Execute single test
  private async executeTest(test: TestCase): Promise<TestResult> {
    console.log(`\n▶️ Running: ${test.name}`);

    let retries = 0;
    let lastError: string | undefined;

    while (retries <= this.config.retries) {
      // Simulate test execution
      await new Promise(r => setTimeout(r, 100));

      // Simulate random results (for demo)
      const random = Math.random();
      const flakyChance = test.flakyScore || 0;

      if (random > 0.15 + flakyChance) {
        // Passed
        console.log(`   ✅ Passed (${test.estimatedDuration}s)`);
        return {
          testId: test.id,
          status: 'passed',
          duration: test.estimatedDuration,
          retries,
        };
      }

      lastError = 'Simulated failure';
      retries++;

      if (retries <= this.config.retries) {
        console.log(`   🔄 Retry ${retries}/${this.config.retries}`);
      }
    }

    console.log(`   ❌ Failed after ${retries} retries`);
    return {
      testId: test.id,
      status: 'failed',
      duration: test.estimatedDuration * retries,
      error: lastError,
      retries: retries - 1,
    };
  }

  // Generate summary
  private generateSummary(duration: number): RunSummary {
    const results = Array.from(this.results.values());

    const summary: RunSummary = {
      total: results.length,
      passed: results.filter(r => r.status === 'passed').length,
      failed: results.filter(r => r.status === 'failed').length,
      skipped: results.filter(r => r.status === 'skipped').length,
      duration,
      passRate: 0,
      failures: [],
    };

    summary.passRate = summary.total > 0
      ? (summary.passed / summary.total) * 100
      : 0;

    summary.failures = results
      .filter(r => r.status === 'failed')
      .map(r => ({
        testId: r.testId,
        testName: this.tests.find(t => t.id === r.testId)?.name || r.testId,
        error: r.error || 'Unknown error',
      }));

    return summary;
  }

  // Stop execution
  stop(): void {
    console.log('\n🛑 Stopping test execution...');
    this.running = false;
  }

  // Get results
  getResults(): Map<string, TestResult> {
    return new Map(this.results);
  }
}

interface RunSummary {
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  duration: number;
  passRate: number;
  failures: Array<{ testId: string; testName: string; error: string }>;
}

// ============================================
// 3. Example Usage
// ============================================

async function exampleTestRunner() {
  const agent = new TestRunnerAgent({
    maxWorkers: 2,
    retries: 1,
    failFast: false,
    tags: ['smoke', 'auth'],
  });

  await agent.discoverTests('./tests');
  const summary = await agent.run();

  console.log('\n' + '='.repeat(50));
  console.log('📊 TEST RUN SUMMARY');
  console.log('='.repeat(50));
  console.log(`Total: ${summary.total}`);
  console.log(`Passed: ${summary.passed} ✅`);
  console.log(`Failed: ${summary.failed} ❌`);
  console.log(`Pass Rate: ${summary.passRate.toFixed(1)}%`);
  console.log(`Duration: ${(summary.duration / 1000).toFixed(1)}s`);

  if (summary.failures.length > 0) {
    console.log('\nFailures:');
    summary.failures.forEach(f => {
      console.log(`  - ${f.testName}: ${f.error}`);
    });
  }
}

/**
 * EXERCISE:
 * 1. Add parallel test execution
 * 2. Implement test sharding
 * 3. Add test impact analysis
 * 4. Create adaptive retry logic
 * 5. Implement test quarantine
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you prioritize tests for execution?
 * A1: Consider criticality, historical pass rate, flakiness,
 *     code changes, and estimated duration. Run critical
 *     fast tests first for quick feedback.
 *
 * Q2: How do you handle flaky tests?
 * A2: Track flakiness scores, implement smart retries,
 *     quarantine highly flaky tests, and alert on
 *     flakiness increases.
 */

/**
 * LEARNING:
 * - Smart ordering improves feedback time
 * - Retries handle transient failures
 * - Fail fast saves CI resources
 * - Metrics enable continuous improvement
 *
 * ONE LINER:
 * "Test Runner Agent: Intelligent test execution."
 */

export { TestRunnerAgent };
