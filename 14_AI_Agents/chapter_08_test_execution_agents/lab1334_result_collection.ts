/**
 * Lab 1334: Test Result Collection
 *
 * CONCEPT:
 * Result collection gathers, aggregates, and stores test execution
 * results from multiple sources. An AI agent can analyze results
 * to identify patterns, trends, and actionable insights.
 *
 * BULLET POINTS:
 * - Real-time collection: Gather results as tests complete
 * - Aggregation: Combine results from parallel workers
 * - Storage: Persist results for historical analysis
 * - Analysis: Extract insights from result data
 * - Reporting: Generate human-readable reports
 *
 * EXAMPLES:
 * - Collect results from distributed test runs
 * - Aggregate coverage from multiple shards
 * - Track test metrics over time
 */

// ============================================
// 1. Result Types
// ============================================

interface TestResult {
  testId: string;
  testName: string;
  suite: string;
  status: 'passed' | 'failed' | 'skipped' | 'timeout';
  duration: number;
  startTime: Date;
  endTime: Date;
  error?: ErrorInfo;
  artifacts?: Artifact[];
  metadata?: Record<string, any>;
}

interface ErrorInfo {
  message: string;
  stack?: string;
  type: string;
  location?: { file: string; line: number };
}

interface Artifact {
  type: 'screenshot' | 'video' | 'trace' | 'log';
  path: string;
  size: number;
}

interface RunResult {
  runId: string;
  startTime: Date;
  endTime: Date;
  environment: string;
  results: TestResult[];
  summary: ResultSummary;
}

interface ResultSummary {
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  duration: number;
  passRate: number;
}

// ============================================
// 2. Result Collector
// ============================================

class ResultCollector {
  private results: TestResult[] = [];
  private runId: string;
  private startTime: Date;
  private listeners: Array<(result: TestResult) => void> = [];

  constructor(runId?: string) {
    this.runId = runId || `run-${Date.now()}`;
    this.startTime = new Date();
  }

  // Add result
  addResult(result: TestResult): void {
    this.results.push(result);

    // Notify listeners
    this.listeners.forEach(listener => listener(result));

    // Log
    const icon = result.status === 'passed' ? '✅' :
                 result.status === 'failed' ? '❌' :
                 result.status === 'skipped' ? '⏭️' : '⏱️';
    console.log(`${icon} ${result.testName} (${result.duration}ms)`);
  }

  // Subscribe to results
  onResult(listener: (result: TestResult) => void): void {
    this.listeners.push(listener);
  }

  // Get all results
  getResults(): TestResult[] {
    return [...this.results];
  }

  // Get results by status
  getByStatus(status: TestResult['status']): TestResult[] {
    return this.results.filter(r => r.status === status);
  }

  // Get results by suite
  getBySuite(suite: string): TestResult[] {
    return this.results.filter(r => r.suite === suite);
  }

  // Generate summary
  getSummary(): ResultSummary {
    const total = this.results.length;
    const passed = this.results.filter(r => r.status === 'passed').length;
    const failed = this.results.filter(r => r.status === 'failed').length;
    const skipped = this.results.filter(r => r.status === 'skipped').length;
    const duration = this.results.reduce((sum, r) => sum + r.duration, 0);

    return {
      total,
      passed,
      failed,
      skipped,
      duration,
      passRate: total > 0 ? (passed / total) * 100 : 0,
    };
  }

  // Finalize run
  finalize(): RunResult {
    return {
      runId: this.runId,
      startTime: this.startTime,
      endTime: new Date(),
      environment: process.env.NODE_ENV || 'test',
      results: this.results,
      summary: this.getSummary(),
    };
  }
}

// ============================================
// 3. Result Aggregator
// ============================================

class ResultAggregator {
  private runs: RunResult[] = [];

  // Add run result
  addRun(run: RunResult): void {
    this.runs.push(run);
  }

  // Aggregate multiple runs (e.g., from shards)
  aggregate(): RunResult {
    if (this.runs.length === 0) {
      throw new Error('No runs to aggregate');
    }

    const allResults = this.runs.flatMap(r => r.results);
    const startTime = new Date(Math.min(...this.runs.map(r => r.startTime.getTime())));
    const endTime = new Date(Math.max(...this.runs.map(r => r.endTime.getTime())));

    const summary: ResultSummary = {
      total: allResults.length,
      passed: allResults.filter(r => r.status === 'passed').length,
      failed: allResults.filter(r => r.status === 'failed').length,
      skipped: allResults.filter(r => r.status === 'skipped').length,
      duration: allResults.reduce((sum, r) => sum + r.duration, 0),
      passRate: 0,
    };
    summary.passRate = summary.total > 0 ? (summary.passed / summary.total) * 100 : 0;

    return {
      runId: `aggregated-${Date.now()}`,
      startTime,
      endTime,
      environment: this.runs[0].environment,
      results: allResults,
      summary,
    };
  }

  // Get trends across runs
  getTrends(): TrendData {
    return {
      passRates: this.runs.map(r => ({
        runId: r.runId,
        passRate: r.summary.passRate,
        timestamp: r.startTime,
      })),
      durations: this.runs.map(r => ({
        runId: r.runId,
        duration: r.summary.duration,
        timestamp: r.startTime,
      })),
      failureCount: this.runs.map(r => ({
        runId: r.runId,
        failures: r.summary.failed,
        timestamp: r.startTime,
      })),
    };
  }
}

interface TrendData {
  passRates: Array<{ runId: string; passRate: number; timestamp: Date }>;
  durations: Array<{ runId: string; duration: number; timestamp: Date }>;
  failureCount: Array<{ runId: string; failures: number; timestamp: Date }>;
}

// ============================================
// 4. Result Analyzer
// ============================================

class ResultAnalyzer {
  // Analyze failures
  static analyzeFailures(results: TestResult[]): FailureAnalysis {
    const failures = results.filter(r => r.status === 'failed');

    // Group by error type
    const byErrorType = new Map<string, TestResult[]>();
    failures.forEach(f => {
      const type = f.error?.type || 'Unknown';
      if (!byErrorType.has(type)) {
        byErrorType.set(type, []);
      }
      byErrorType.get(type)!.push(f);
    });

    // Find common patterns
    const patterns: string[] = [];
    if (failures.some(f => f.error?.message.includes('timeout'))) {
      patterns.push('Timeout issues detected');
    }
    if (failures.some(f => f.error?.message.includes('not found'))) {
      patterns.push('Element locator issues detected');
    }

    return {
      totalFailures: failures.length,
      byErrorType: Object.fromEntries(byErrorType),
      patterns,
      mostFailedSuites: this.getMostFailedSuites(failures),
    };
  }

  // Get most failed suites
  private static getMostFailedSuites(failures: TestResult[]): Array<{ suite: string; count: number }> {
    const counts = new Map<string, number>();
    failures.forEach(f => {
      counts.set(f.suite, (counts.get(f.suite) || 0) + 1);
    });

    return Array.from(counts.entries())
      .map(([suite, count]) => ({ suite, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }

  // Identify flaky tests
  static identifyFlakyTests(runs: RunResult[]): FlakyTestInfo[] {
    const testResults = new Map<string, TestResult['status'][]>();

    runs.forEach(run => {
      run.results.forEach(result => {
        if (!testResults.has(result.testId)) {
          testResults.set(result.testId, []);
        }
        testResults.get(result.testId)!.push(result.status);
      });
    });

    const flaky: FlakyTestInfo[] = [];
    testResults.forEach((statuses, testId) => {
      const hasPass = statuses.includes('passed');
      const hasFail = statuses.includes('failed');

      if (hasPass && hasFail) {
        const flakyScore = statuses.filter(s => s === 'failed').length / statuses.length;
        flaky.push({ testId, flakyScore, runCount: statuses.length });
      }
    });

    return flaky.sort((a, b) => b.flakyScore - a.flakyScore);
  }
}

interface FailureAnalysis {
  totalFailures: number;
  byErrorType: Record<string, TestResult[]>;
  patterns: string[];
  mostFailedSuites: Array<{ suite: string; count: number }>;
}

interface FlakyTestInfo {
  testId: string;
  flakyScore: number;
  runCount: number;
}

// ============================================
// 5. Example Usage
// ============================================

function exampleResultCollection() {
  const collector = new ResultCollector('run-001');

  // Subscribe to results
  collector.onResult(result => {
    if (result.status === 'failed') {
      console.log(`   Error: ${result.error?.message}`);
    }
  });

  // Simulate test results
  const testResults: TestResult[] = [
    { testId: 't1', testName: 'login success', suite: 'auth', status: 'passed', duration: 1200, startTime: new Date(), endTime: new Date() },
    { testId: 't2', testName: 'login failure', suite: 'auth', status: 'passed', duration: 800, startTime: new Date(), endTime: new Date() },
    { testId: 't3', testName: 'signup', suite: 'auth', status: 'failed', duration: 2500, startTime: new Date(), endTime: new Date(), error: { message: 'Element not found', type: 'LocatorError' } },
    { testId: 't4', testName: 'add to cart', suite: 'cart', status: 'passed', duration: 1500, startTime: new Date(), endTime: new Date() },
    { testId: 't5', testName: 'checkout', suite: 'cart', status: 'timeout', duration: 30000, startTime: new Date(), endTime: new Date(), error: { message: 'Timeout waiting for element', type: 'TimeoutError' } },
  ];

  testResults.forEach(r => collector.addResult(r));

  const run = collector.finalize();

  console.log('\n📊 Run Summary:');
  console.log(`   Total: ${run.summary.total}`);
  console.log(`   Passed: ${run.summary.passed}`);
  console.log(`   Failed: ${run.summary.failed}`);
  console.log(`   Pass Rate: ${run.summary.passRate.toFixed(1)}%`);

  const analysis = ResultAnalyzer.analyzeFailures(run.results);
  console.log('\n🔍 Failure Analysis:');
  console.log(`   Patterns: ${analysis.patterns.join(', ') || 'None'}`);
}

/**
 * EXERCISE:
 * 1. Add result persistence to database
 * 2. Implement real-time result streaming
 * 3. Create result comparison between runs
 * 4. Add ML-based failure prediction
 * 5. Implement result export formats
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you handle results from distributed runs?
 * A1: Use unique run IDs, collect results asynchronously,
 *     aggregate after all shards complete, and handle
 *     partial results for early feedback.
 *
 * Q2: How do you identify flaky tests from results?
 * A2: Track test outcomes across multiple runs, calculate
 *     flakiness score (fail rate), and flag tests that
 *     have inconsistent results.
 */

/**
 * LEARNING:
 * - Real-time collection enables fast feedback
 * - Aggregation combines distributed results
 * - Analysis extracts actionable insights
 * - Historical data enables trend tracking
 *
 * ONE LINER:
 * "Result collection: Gather, analyze, improve."
 */

export { ResultCollector, ResultAggregator, ResultAnalyzer };
