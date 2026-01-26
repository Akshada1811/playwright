/**
 * Lab 1263: Cold Start Testing for Serverless
 *
 * CONCEPT:
 * Cold starts occur when a serverless function is invoked after
 * being idle. Testing cold starts helps understand performance
 * impact and optimize initialization code.
 *
 * BULLET POINTS:
 * - Cold start vs warm start timing
 * - Initialization code optimization
 * - Provisioned concurrency testing
 * - Memory allocation impact
 * - Runtime comparison
 *
 * EXAMPLES:
 * - Measure cold start latency
 * - Test provisioned concurrency
 * - Compare runtime performance
 */

// ============================================
// 1. Cold Start Metrics
// ============================================

interface ColdStartMetrics {
  invocationNumber: number;
  duration: number;
  isColdStart: boolean;
  initDuration?: number;
  memoryUsed?: number;
}

interface ColdStartAnalysis {
  coldStartCount: number;
  warmStartCount: number;
  avgColdStartDuration: number;
  avgWarmStartDuration: number;
  coldStartOverhead: number;
  p95ColdStart: number;
  p95WarmStart: number;
}

// ============================================
// 2. Cold Start Tester
// ============================================

class ColdStartTester {
  private metrics: ColdStartMetrics[] = [];
  private lastInvocationTime: number = 0;
  private coldStartThreshold: number = 5000; // 5 seconds idle = cold start

  constructor(coldStartThresholdMs: number = 5000) {
    this.coldStartThreshold = coldStartThresholdMs;
  }

  // Simulate function invocation
  async invokeFunction(
    handler: () => Promise<any>,
    simulateColdStart: boolean = false
  ): Promise<ColdStartMetrics> {
    const now = Date.now();
    const timeSinceLastInvocation = now - this.lastInvocationTime;
    const isColdStart = simulateColdStart || timeSinceLastInvocation > this.coldStartThreshold;

    // Simulate cold start delay
    const initDuration = isColdStart ? Math.random() * 500 + 200 : 0;
    if (isColdStart) {
      await new Promise(resolve => setTimeout(resolve, initDuration));
    }

    const start = Date.now();
    await handler();
    const duration = Date.now() - start + initDuration;

    const metrics: ColdStartMetrics = {
      invocationNumber: this.metrics.length + 1,
      duration,
      isColdStart,
      initDuration: isColdStart ? initDuration : undefined,
      memoryUsed: Math.floor(Math.random() * 50) + 50, // Mock memory
    };

    this.metrics.push(metrics);
    this.lastInvocationTime = Date.now();

    return metrics;
  }

  // Run cold start test series
  async runTestSeries(
    handler: () => Promise<any>,
    invocations: number,
    options: { forceColdStarts?: number[]; delayBetween?: number } = {}
  ): Promise<ColdStartMetrics[]> {
    console.log(`\n🧊 Running ${invocations} invocations...`);
    this.metrics = [];

    for (let i = 0; i < invocations; i++) {
      const forceCold = options.forceColdStarts?.includes(i) || i === 0;
      const metrics = await this.invokeFunction(handler, forceCold);

      const icon = metrics.isColdStart ? '🥶' : '🔥';
      console.log(`   ${icon} #${i + 1}: ${metrics.duration.toFixed(0)}ms ${metrics.isColdStart ? '(cold)' : '(warm)'}`);

      if (options.delayBetween && i < invocations - 1) {
        await new Promise(resolve => setTimeout(resolve, options.delayBetween));
      }
    }

    return this.metrics;
  }

  // Analyze cold start metrics
  analyze(): ColdStartAnalysis {
    const coldStarts = this.metrics.filter(m => m.isColdStart);
    const warmStarts = this.metrics.filter(m => !m.isColdStart);

    const avg = (arr: number[]) => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
    const percentile = (arr: number[], p: number) => {
      const sorted = [...arr].sort((a, b) => a - b);
      const idx = Math.ceil(sorted.length * p / 100) - 1;
      return sorted[Math.max(0, idx)] || 0;
    };

    const coldDurations = coldStarts.map(m => m.duration);
    const warmDurations = warmStarts.map(m => m.duration);

    return {
      coldStartCount: coldStarts.length,
      warmStartCount: warmStarts.length,
      avgColdStartDuration: avg(coldDurations),
      avgWarmStartDuration: avg(warmDurations),
      coldStartOverhead: avg(coldDurations) - avg(warmDurations),
      p95ColdStart: percentile(coldDurations, 95),
      p95WarmStart: percentile(warmDurations, 95),
    };
  }

  // Get metrics
  getMetrics(): ColdStartMetrics[] {
    return [...this.metrics];
  }
}

// ============================================
// 3. Cold Start Optimization Tips
// ============================================

const COLD_START_OPTIMIZATION_TIPS = [
  '1. Minimize deployment package size',
  '2. Use lighter runtimes (Node.js, Python)',
  '3. Lazy-load dependencies',
  '4. Use provisioned concurrency for critical functions',
  '5. Keep functions warm with scheduled pings',
  '6. Increase memory allocation (faster CPU)',
  '7. Move initialization outside handler',
  '8. Use connection pooling for databases',
];

// ============================================
// 4. Example Usage
// ============================================

async function exampleColdStartTesting(): Promise<void> {
  console.log('='.repeat(50));
  console.log('🧊 COLD START TESTING');
  console.log('='.repeat(50));

  const tester = new ColdStartTester();

  // Sample handler
  const handler = async () => {
    await new Promise(resolve => setTimeout(resolve, 10));
    return { status: 'ok' };
  };

  // Run test series
  await tester.runTestSeries(handler, 6, { forceColdStarts: [0, 3] });

  // Analyze results
  console.log('\n📊 Analysis:');
  const analysis = tester.analyze();
  console.log(`   Cold starts: ${analysis.coldStartCount}`);
  console.log(`   Warm starts: ${analysis.warmStartCount}`);
  console.log(`   Avg cold: ${analysis.avgColdStartDuration.toFixed(0)}ms`);
  console.log(`   Avg warm: ${analysis.avgWarmStartDuration.toFixed(0)}ms`);
  console.log(`   Overhead: ${analysis.coldStartOverhead.toFixed(0)}ms`);

  // Optimization tips
  console.log('\n💡 Optimization Tips:');
  COLD_START_OPTIMIZATION_TIPS.slice(0, 4).forEach(tip => console.log(`   ${tip}`));
}

// Run example
exampleColdStartTesting();

/**
 * EXERCISE:
 * 1. Measure cold start times for your functions
 * 2. Compare different memory configurations
 * 3. Test provisioned concurrency
 * 4. Implement function warming
 * 5. Optimize initialization code
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you reduce cold start times?
 * A1: Minimize package size, use lighter runtimes, lazy-load
 *     dependencies, increase memory, use provisioned concurrency.
 *
 * Q2: How do you test cold starts in CI/CD?
 * A2: Deploy to test environment, wait for idle timeout, invoke
 *     and measure. Compare against baseline thresholds.
 */

/**
 * LEARNING:
 * - Cold starts add latency to first invocation
 * - Provisioned concurrency eliminates cold starts
 * - Memory allocation affects CPU speed
 * - Initialization code runs once per cold start
 *
 * ONE LINER:
 * "Cold start testing: Know your warmup time."
 */

export { ColdStartTester, COLD_START_OPTIMIZATION_TIPS };
