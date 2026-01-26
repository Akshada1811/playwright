/**
 * Lab 1331: Test Execution Agents Introduction
 *
 * CONCEPT:
 * Test execution agents autonomously run tests, collect results, handle
 * failures, and make decisions about retries and reporting. They act as
 * intelligent orchestrators for your test suite.
 *
 * BULLET POINTS:
 * - Autonomous execution: Run tests without human intervention
 * - Smart scheduling: Prioritize tests based on risk/impact
 * - Failure handling: Retry, skip, or escalate based on context
 * - Result aggregation: Collect and analyze results
 * - Adaptive behavior: Learn from past executions
 *
 * EXAMPLES:
 * - Agent that runs smoke tests on every commit
 * - Agent that prioritizes tests for changed code
 * - Agent that automatically retries flaky tests
 */

// ============================================
// 1. Test Execution Types
// ============================================

interface TestCase {
  id: string;
  name: string;
  file: string;
  tags: string[];
  priority: number;
  estimatedDuration: number;
  lastResult?: TestResult;
  flakyScore?: number;
}

interface TestResult {
  testId: string;
  status: 'passed' | 'failed' | 'skipped' | 'timeout';
  duration: number;
  error?: string;
  screenshot?: string;
  trace?: string;
  timestamp: Date;
  retryCount: number;
}

interface ExecutionPlan {
  id: string;
  tests: TestCase[];
  strategy: ExecutionStrategy;
  parallelism: number;
  timeout: number;
  retryPolicy: RetryPolicy;
}

interface ExecutionStrategy {
  type: 'all' | 'smoke' | 'regression' | 'changed' | 'failed';
  prioritization: 'risk' | 'duration' | 'alphabetical' | 'random';
}

interface RetryPolicy {
  maxRetries: number;
  retryOn: ('failed' | 'timeout')[];
  backoffMs: number;
}

// ============================================
// 2. Test Executor
// ============================================

class TestExecutor {
  private results: TestResult[] = [];

  // Execute a single test
  async executeTest(test: TestCase, retryCount: number = 0): Promise<TestResult> {
    console.log(`🧪 Running: ${test.name}`);
    const startTime = Date.now();

    try {
      // Simulate test execution (in real impl, use Playwright)
      await this.runPlaywrightTest(test);

      const result: TestResult = {
        testId: test.id,
        status: 'passed',
        duration: Date.now() - startTime,
        timestamp: new Date(),
        retryCount,
      };

      console.log(`  ✅ Passed (${result.duration}ms)`);
      return result;
    } catch (error: any) {
      const result: TestResult = {
        testId: test.id,
        status: error.message.includes('timeout') ? 'timeout' : 'failed',
        duration: Date.now() - startTime,
        error: error.message,
        timestamp: new Date(),
        retryCount,
      };

      console.log(`  ❌ Failed: ${error.message}`);
      return result;
    }
  }

  private async runPlaywrightTest(test: TestCase): Promise<void> {
    // Simulate test execution
    await new Promise(resolve => setTimeout(resolve, Math.random() * 1000));

    // Simulate occasional failures
    if (Math.random() < 0.1) {
      throw new Error('Element not found: #submit-button');
    }
  }

  // Execute multiple tests in parallel
  async executeParallel(
    tests: TestCase[],
    parallelism: number
  ): Promise<TestResult[]> {
    const results: TestResult[] = [];
    const queue = [...tests];

    const workers = Array(parallelism).fill(null).map(async () => {
      while (queue.length > 0) {
        const test = queue.shift();
        if (test) {
          const result = await this.executeTest(test);
          results.push(result);
        }
      }
    });

    await Promise.all(workers);
    return results;
  }
}

// ============================================
// 3. Test Execution Agent
// ============================================

class TestExecutionAgent {
  private executor: TestExecutor;
  private testCatalog: Map<string, TestCase> = new Map();
  private executionHistory: TestResult[] = [];

  constructor() {
    this.executor = new TestExecutor();
  }

  // Register tests
  registerTests(tests: TestCase[]): void {
    tests.forEach(test => this.testCatalog.set(test.id, test));
    console.log(`📚 Registered ${tests.length} tests`);
  }

  // Create execution plan
  createPlan(strategy: ExecutionStrategy): ExecutionPlan {
    let tests = Array.from(this.testCatalog.values());

    // Filter by strategy
    switch (strategy.type) {
      case 'smoke':
        tests = tests.filter(t => t.tags.includes('smoke'));
        break;
      case 'failed':
        tests = tests.filter(t => t.lastResult?.status === 'failed');
        break;
      case 'regression':
        tests = tests.filter(t => t.tags.includes('regression'));
        break;
    }

    // Sort by prioritization
    switch (strategy.prioritization) {
      case 'risk':
        tests.sort((a, b) => b.priority - a.priority);
        break;
      case 'duration':
        tests.sort((a, b) => a.estimatedDuration - b.estimatedDuration);
        break;
      case 'random':
        tests.sort(() => Math.random() - 0.5);
        break;
    }

    return {
      id: `plan-${Date.now()}`,
      tests,
      strategy,
      parallelism: 4,
      timeout: 30000,
      retryPolicy: {
        maxRetries: 2,
        retryOn: ['failed', 'timeout'],
        backoffMs: 1000,
      },
    };
  }

  // Execute plan
  async executePlan(plan: ExecutionPlan): Promise<ExecutionSummary> {
    console.log(`\n🚀 Starting execution plan: ${plan.id}`);
    console.log(`   Tests: ${plan.tests.length}`);
    console.log(`   Parallelism: ${plan.parallelism}`);
    console.log(`   Strategy: ${plan.strategy.type}`);

    const startTime = Date.now();
    const results: TestResult[] = [];

    for (const test of plan.tests) {
      let result = await this.executor.executeTest(test);

      // Retry logic
      let retries = 0;
      while (
        plan.retryPolicy.retryOn.includes(result.status as any) &&
        retries < plan.retryPolicy.maxRetries
      ) {
        console.log(`   🔄 Retrying ${test.name} (attempt ${retries + 2})`);
        await new Promise(r => setTimeout(r, plan.retryPolicy.backoffMs));
        retries++;
        result = await this.executor.executeTest(test, retries);
      }

      results.push(result);
      this.executionHistory.push(result);

      // Update test catalog with latest result
      const catalogTest = this.testCatalog.get(test.id);
      if (catalogTest) {
        catalogTest.lastResult = result;
      }
    }

    return this.summarize(results, Date.now() - startTime);
  }

  // Summarize results
  private summarize(results: TestResult[], duration: number): ExecutionSummary {
    const passed = results.filter(r => r.status === 'passed').length;
    const failed = results.filter(r => r.status === 'failed').length;
    const skipped = results.filter(r => r.status === 'skipped').length;
    const timeout = results.filter(r => r.status === 'timeout').length;

    const summary: ExecutionSummary = {
      total: results.length,
      passed,
      failed,
      skipped,
      timeout,
      passRate: (passed / results.length) * 100,
      duration,
      results,
    };

    console.log(`\n📊 Execution Summary:`);
    console.log(`   Total: ${summary.total}`);
    console.log(`   ✅ Passed: ${summary.passed}`);
    console.log(`   ❌ Failed: ${summary.failed}`);
    console.log(`   ⏭️ Skipped: ${summary.skipped}`);
    console.log(`   ⏱️ Timeout: ${summary.timeout}`);
    console.log(`   📈 Pass Rate: ${summary.passRate.toFixed(1)}%`);
    console.log(`   ⏱️ Duration: ${(summary.duration / 1000).toFixed(1)}s`);

    return summary;
  }

  // Get flaky tests
  getFlakyTests(): TestCase[] {
    const testResults = new Map<string, TestResult[]>();

    // Group results by test
    this.executionHistory.forEach(result => {
      const existing = testResults.get(result.testId) || [];
      existing.push(result);
      testResults.set(result.testId, existing);
    });

    // Find tests with inconsistent results
    const flakyTests: TestCase[] = [];
    testResults.forEach((results, testId) => {
      if (results.length >= 3) {
        const passCount = results.filter(r => r.status === 'passed').length;
        const failCount = results.filter(r => r.status === 'failed').length;

        // If test has both passes and failures, it's flaky
        if (passCount > 0 && failCount > 0) {
          const test = this.testCatalog.get(testId);
          if (test) {
            test.flakyScore = failCount / results.length;
            flakyTests.push(test);
          }
        }
      }
    });

    return flakyTests.sort((a, b) => (b.flakyScore || 0) - (a.flakyScore || 0));
  }
}

interface ExecutionSummary {
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  timeout: number;
  passRate: number;
  duration: number;
  results: TestResult[];
}

// ============================================
// 4. Example Usage
// ============================================

async function exampleExecutionAgent() {
  const agent = new TestExecutionAgent();

  // Register tests
  agent.registerTests([
    { id: 't1', name: 'Login test', file: 'login.spec.ts', tags: ['smoke'], priority: 10, estimatedDuration: 5000 },
    { id: 't2', name: 'Checkout test', file: 'checkout.spec.ts', tags: ['regression'], priority: 8, estimatedDuration: 15000 },
    { id: 't3', name: 'Search test', file: 'search.spec.ts', tags: ['smoke', 'regression'], priority: 7, estimatedDuration: 8000 },
    { id: 't4', name: 'Profile test', file: 'profile.spec.ts', tags: ['regression'], priority: 5, estimatedDuration: 10000 },
  ]);

  // Create and execute smoke test plan
  const plan = agent.createPlan({
    type: 'smoke',
    prioritization: 'risk',
  });

  await agent.executePlan(plan);
}

/**
 * EXERCISE:
 * 1. Implement parallel test execution
 * 2. Add test prioritization based on code changes
 * 3. Implement smart retry with exponential backoff
 * 4. Create execution reports with screenshots
 * 5. Add Slack/email notifications for failures
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you handle flaky tests in an execution agent?
 * A1: Track test history, identify tests with inconsistent results,
 *     apply automatic retries, quarantine highly flaky tests,
 *     and report flakiness metrics for investigation.
 *
 * Q2: How do you prioritize tests for faster feedback?
 * A2: Run smoke tests first, prioritize tests for changed code,
 *     run previously failed tests early, and use risk-based
 *     prioritization based on code complexity.
 */

/**
 * LEARNING:
 * - Execution agents automate test orchestration
 * - Smart retries reduce false failures
 * - Prioritization provides faster feedback
 * - History tracking enables flaky test detection
 *
 * ONE LINER:
 * "Execution agents: Run tests smarter, not just faster."
 */

export { TestExecutor, TestExecutionAgent };
