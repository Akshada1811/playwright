/**
 * Lab 1339: Complete Test Execution Agent
 *
 * CONCEPT:
 * A complete test execution agent integrates all components: discovery,
 * optimization, parallel execution, failure handling, retry logic,
 * result collection, and reporting into a unified intelligent system.
 *
 * BULLET POINTS:
 * - Unified orchestration: Single entry point
 * - Intelligent decisions: AI-driven optimization
 * - Resilient execution: Auto-healing and retries
 * - Comprehensive reporting: Insights and trends
 * - Continuous learning: Improve over time
 *
 * EXAMPLES:
 * - CI/CD integration with smart test selection
 * - Nightly runs with full optimization
 * - PR validation with impact analysis
 */

// ============================================
// 1. Types
// ============================================

interface ExecutionConfig {
  mode: 'full' | 'impacted' | 'smoke' | 'risk';
  maxWorkers: number;
  maxRetries: number;
  timeout: number;
  failFast: boolean;
  generateReport: boolean;
  reportFormat: 'html' | 'json' | 'markdown';
}

interface TestSpec {
  id: string;
  name: string;
  file: string;
  tags: string[];
  priority: 'critical' | 'high' | 'medium' | 'low';
  estimatedDuration: number;
  affectedFiles: string[];
  failureRate: number;
}

interface ExecutionResult {
  runId: string;
  status: 'passed' | 'failed' | 'partial';
  summary: {
    total: number;
    passed: number;
    failed: number;
    skipped: number;
    duration: number;
    passRate: number;
  };
  results: TestResult[];
  insights: string[];
  report?: string;
}

interface TestResult {
  testId: string;
  name: string;
  status: 'passed' | 'failed' | 'skipped';
  duration: number;
  retries: number;
  error?: string;
}

interface CodeChange {
  file: string;
  type: 'added' | 'modified' | 'deleted';
}

// ============================================
// 2. Test Execution Agent
// ============================================

class TestExecutionAgent {
  private config: ExecutionConfig;
  private tests: TestSpec[] = [];
  private results: TestResult[] = [];
  private runId: string;

  constructor(config: Partial<ExecutionConfig> = {}) {
    this.config = {
      mode: 'full',
      maxWorkers: 4,
      maxRetries: 2,
      timeout: 30000,
      failFast: false,
      generateReport: true,
      reportFormat: 'markdown',
      ...config,
    };
    this.runId = `run-${Date.now()}`;
  }

  // Main execution entry point
  async execute(changes?: CodeChange[]): Promise<ExecutionResult> {
    console.log('='.repeat(60));
    console.log('🤖 TEST EXECUTION AGENT');
    console.log('='.repeat(60));
    console.log(`Run ID: ${this.runId}`);
    console.log(`Mode: ${this.config.mode}`);
    console.log(`Workers: ${this.config.maxWorkers}`);

    const startTime = Date.now();

    // Phase 1: Discovery
    await this.discoverTests();

    // Phase 2: Selection & Optimization
    const selectedTests = this.selectTests(changes);

    // Phase 3: Prioritization
    const prioritizedTests = this.prioritizeTests(selectedTests);

    // Phase 4: Execution
    await this.executeTests(prioritizedTests);

    // Phase 5: Analysis
    const insights = this.analyzeResults();

    // Phase 6: Reporting
    let report: string | undefined;
    if (this.config.generateReport) {
      report = this.generateReport();
    }

    const duration = Date.now() - startTime;
    return this.buildResult(duration, insights, report);
  }

  // Phase 1: Discover tests
  private async discoverTests(): Promise<void> {
    console.log('\n📂 Phase 1: Test Discovery');

    // Simulated test discovery
    this.tests = [
      { id: 't1', name: 'login success', file: 'auth.spec.ts', tags: ['smoke', 'auth'], priority: 'critical', estimatedDuration: 2000, affectedFiles: ['auth.ts'], failureRate: 0.05 },
      { id: 't2', name: 'login failure', file: 'auth.spec.ts', tags: ['auth'], priority: 'high', estimatedDuration: 1500, affectedFiles: ['auth.ts'], failureRate: 0.03 },
      { id: 't3', name: 'signup flow', file: 'auth.spec.ts', tags: ['auth'], priority: 'high', estimatedDuration: 3000, affectedFiles: ['auth.ts', 'signup.ts'], failureRate: 0.08 },
      { id: 't4', name: 'add to cart', file: 'cart.spec.ts', tags: ['smoke', 'cart'], priority: 'critical', estimatedDuration: 2500, affectedFiles: ['cart.ts'], failureRate: 0.1 },
      { id: 't5', name: 'checkout', file: 'cart.spec.ts', tags: ['cart'], priority: 'high', estimatedDuration: 4000, affectedFiles: ['cart.ts', 'checkout.ts'], failureRate: 0.15 },
      { id: 't6', name: 'search products', file: 'search.spec.ts', tags: ['search'], priority: 'medium', estimatedDuration: 1800, affectedFiles: ['search.ts'], failureRate: 0.02 },
      { id: 't7', name: 'filter results', file: 'search.spec.ts', tags: ['search'], priority: 'low', estimatedDuration: 1200, affectedFiles: ['search.ts', 'filter.ts'], failureRate: 0.04 },
      { id: 't8', name: 'user profile', file: 'profile.spec.ts', tags: ['profile'], priority: 'medium', estimatedDuration: 2200, affectedFiles: ['profile.ts'], failureRate: 0.06 },
    ];

    console.log(`   Found ${this.tests.length} tests`);
  }

  // Phase 2: Select tests based on mode
  private selectTests(changes?: CodeChange[]): TestSpec[] {
    console.log('\n🎯 Phase 2: Test Selection');

    let selected: TestSpec[];

    switch (this.config.mode) {
      case 'smoke':
        selected = this.tests.filter(t => t.tags.includes('smoke'));
        console.log(`   Smoke mode: ${selected.length} tests`);
        break;

      case 'impacted':
        if (changes && changes.length > 0) {
          const changedFiles = changes.map(c => c.file);
          selected = this.tests.filter(t =>
            t.affectedFiles.some(f => changedFiles.some(cf => cf.includes(f)))
          );
          console.log(`   Impact analysis: ${selected.length} tests affected by ${changes.length} changes`);
        } else {
          selected = this.tests;
          console.log(`   No changes provided, running all tests`);
        }
        break;

      case 'risk':
        selected = this.tests.filter(t => t.failureRate >= 0.05 || t.priority === 'critical');
        console.log(`   Risk mode: ${selected.length} high-risk tests`);
        break;

      default:
        selected = this.tests;
        console.log(`   Full mode: ${selected.length} tests`);
    }

    return selected;
  }

  // Phase 3: Prioritize tests
  private prioritizeTests(tests: TestSpec[]): TestSpec[] {
    console.log('\n📊 Phase 3: Test Prioritization');

    const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };

    const prioritized = [...tests].sort((a, b) => {
      // Critical tests first
      const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
      if (priorityDiff !== 0) return priorityDiff;

      // Higher failure rate first (fail fast)
      const failureDiff = b.failureRate - a.failureRate;
      if (Math.abs(failureDiff) > 0.05) return failureDiff;

      // Shorter duration first
      return a.estimatedDuration - b.estimatedDuration;
    });

    console.log('   Execution order:');
    prioritized.slice(0, 5).forEach((t, i) => {
      console.log(`   ${i + 1}. [${t.priority}] ${t.name}`);
    });
    if (prioritized.length > 5) {
      console.log(`   ... and ${prioritized.length - 5} more`);
    }

    return prioritized;
  }

  // Phase 4: Execute tests
  private async executeTests(tests: TestSpec[]): Promise<void> {
    console.log('\n🚀 Phase 4: Test Execution');
    console.log(`   Running ${tests.length} tests with ${this.config.maxWorkers} workers`);

    for (const test of tests) {
      const result = await this.runTest(test);
      this.results.push(result);

      // Fail fast check
      if (this.config.failFast && result.status === 'failed') {
        console.log('\n   ⚠️ Fail fast triggered');
        break;
      }
    }
  }

  // Run single test with retry
  private async runTest(test: TestSpec): Promise<TestResult> {
    let retries = 0;
    let lastError: string | undefined;

    while (retries <= this.config.maxRetries) {
      // Simulate test execution
      await new Promise(r => setTimeout(r, 50));

      // Simulate result (random with bias based on failure rate)
      const passed = Math.random() > test.failureRate + (retries * 0.1);

      if (passed) {
        const icon = '✅';
        console.log(`   ${icon} ${test.name} (${test.estimatedDuration}ms)`);
        return {
          testId: test.id,
          name: test.name,
          status: 'passed',
          duration: test.estimatedDuration,
          retries,
        };
      }

      lastError = 'Simulated failure';
      retries++;

      if (retries <= this.config.maxRetries) {
        console.log(`   🔄 ${test.name} - retry ${retries}/${this.config.maxRetries}`);
      }
    }

    console.log(`   ❌ ${test.name} (failed after ${retries} retries)`);
    return {
      testId: test.id,
      name: test.name,
      status: 'failed',
      duration: test.estimatedDuration * retries,
      retries: retries - 1,
      error: lastError,
    };
  }

  // Phase 5: Analyze results
  private analyzeResults(): string[] {
    console.log('\n🔍 Phase 5: Result Analysis');

    const insights: string[] = [];
    const passed = this.results.filter(r => r.status === 'passed').length;
    const failed = this.results.filter(r => r.status === 'failed').length;
    const passRate = (passed / this.results.length) * 100;

    // Pass rate insight
    if (passRate === 100) {
      insights.push('🎉 All tests passed!');
    } else if (passRate >= 90) {
      insights.push(`High pass rate (${passRate.toFixed(1)}%). Minor issues to address.`);
    } else if (passRate < 70) {
      insights.push(`⚠️ Low pass rate (${passRate.toFixed(1)}%). Immediate attention needed.`);
    }

    // Retry insight
    const retriedTests = this.results.filter(r => r.retries > 0);
    if (retriedTests.length > 0) {
      insights.push(`${retriedTests.length} tests required retries. Consider investigating flakiness.`);
    }

    // Failure patterns
    if (failed > 0) {
      const failures = this.results.filter(r => r.status === 'failed');
      insights.push(`${failed} test(s) failed: ${failures.map(f => f.name).join(', ')}`);
    }

    insights.forEach(i => console.log(`   ${i}`));
    return insights;
  }

  // Phase 6: Generate report
  private generateReport(): string {
    console.log('\n📝 Phase 6: Report Generation');

    const passed = this.results.filter(r => r.status === 'passed').length;
    const failed = this.results.filter(r => r.status === 'failed').length;
    const skipped = this.results.filter(r => r.status === 'skipped').length;
    const duration = this.results.reduce((sum, r) => sum + r.duration, 0);

    let report = `# Test Execution Report\n\n`;
    report += `**Run ID:** ${this.runId}\n`;
    report += `**Mode:** ${this.config.mode}\n\n`;
    report += `## Summary\n\n`;
    report += `| Metric | Value |\n`;
    report += `|--------|-------|\n`;
    report += `| Total | ${this.results.length} |\n`;
    report += `| ✅ Passed | ${passed} |\n`;
    report += `| ❌ Failed | ${failed} |\n`;
    report += `| ⏭️ Skipped | ${skipped} |\n`;
    report += `| Pass Rate | ${((passed / this.results.length) * 100).toFixed(1)}% |\n`;
    report += `| Duration | ${(duration / 1000).toFixed(1)}s |\n`;

    console.log(`   Generated ${this.config.reportFormat} report`);
    return report;
  }

  // Build final result
  private buildResult(duration: number, insights: string[], report?: string): ExecutionResult {
    const passed = this.results.filter(r => r.status === 'passed').length;
    const failed = this.results.filter(r => r.status === 'failed').length;
    const skipped = this.results.filter(r => r.status === 'skipped').length;

    return {
      runId: this.runId,
      status: failed === 0 ? 'passed' : passed === 0 ? 'failed' : 'partial',
      summary: {
        total: this.results.length,
        passed,
        failed,
        skipped,
        duration,
        passRate: (passed / this.results.length) * 100,
      },
      results: this.results,
      insights,
      report,
    };
  }
}

// ============================================
// 3. Example Usage
// ============================================

async function exampleCompleteExecution() {
  // Full run
  const agent1 = new TestExecutionAgent({ mode: 'full', maxWorkers: 2 });
  const result1 = await agent1.execute();

  console.log('\n' + '='.repeat(60));
  console.log('📊 FINAL RESULTS');
  console.log('='.repeat(60));
  console.log(`Status: ${result1.status.toUpperCase()}`);
  console.log(`Pass Rate: ${result1.summary.passRate.toFixed(1)}%`);
  console.log(`Duration: ${(result1.summary.duration / 1000).toFixed(1)}s`);

  // Impact-based run
  console.log('\n\n--- Running Impact-Based Execution ---\n');
  const agent2 = new TestExecutionAgent({ mode: 'impacted' });
  const changes: CodeChange[] = [
    { file: 'src/auth.ts', type: 'modified' },
  ];
  await agent2.execute(changes);
}

/**
 * EXERCISE:
 * 1. Add distributed execution support
 * 2. Implement ML-based test selection
 * 3. Add real-time progress streaming
 * 4. Create execution history tracking
 * 5. Implement adaptive configuration
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you handle test execution at scale?
 * A1: Use distributed execution, smart sharding,
 *     result aggregation, and parallel workers.
 *     Implement circuit breakers and timeouts.
 *
 * Q2: How do you ensure reliable CI/CD integration?
 * A2: Provide clear exit codes, structured output,
 *     artifact collection, and retry mechanisms.
 *     Support multiple report formats.
 */

/**
 * LEARNING:
 * - Unified agents simplify orchestration
 * - Intelligent selection reduces run time
 * - Resilient execution handles failures
 * - Comprehensive reporting enables decisions
 *
 * ONE LINER:
 * "Complete execution agent: Intelligence meets automation."
 */

export { TestExecutionAgent };
