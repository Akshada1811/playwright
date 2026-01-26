/**
 * Lab 1224: Prometheus Setup for Test Metrics
 *
 * CONCEPT:
 * Prometheus is an open-source monitoring system that collects metrics
 * via a pull model. It's ideal for tracking test execution metrics,
 * performance trends, and alerting on test failures.
 *
 * BULLET POINTS:
 * - Prometheus architecture
 * - Metric types (Counter, Gauge, Histogram)
 * - Exposing metrics endpoint
 * - PromQL queries
 * - Scrape configuration
 *
 * EXAMPLES:
 * - Test pass/fail counters
 * - Test duration histograms
 * - Active test gauges
 */

// ============================================
// 1. Prometheus Metric Types
// ============================================

// Counter: Only increases (resets on restart)
class Counter {
  private value: number = 0;
  private name: string;
  private help: string;
  private labels: Map<string, number> = new Map();

  constructor(name: string, help: string) {
    this.name = name;
    this.help = help;
  }

  inc(labels: Record<string, string> = {}, value: number = 1): void {
    const key = this.labelsToKey(labels);
    const current = this.labels.get(key) || 0;
    this.labels.set(key, current + value);
    this.value += value;
  }

  private labelsToKey(labels: Record<string, string>): string {
    return Object.entries(labels)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}="${v}"`)
      .join(',');
  }

  toPrometheus(): string {
    const lines = [`# HELP ${this.name} ${this.help}`, `# TYPE ${this.name} counter`];
    this.labels.forEach((value, key) => {
      lines.push(`${this.name}{${key}} ${value}`);
    });
    return lines.join('\n');
  }
}

// Gauge: Can go up or down
class Gauge {
  private value: number = 0;
  private name: string;
  private help: string;

  constructor(name: string, help: string) {
    this.name = name;
    this.help = help;
  }

  set(value: number): void {
    this.value = value;
  }

  inc(value: number = 1): void {
    this.value += value;
  }

  dec(value: number = 1): void {
    this.value -= value;
  }

  toPrometheus(): string {
    return [
      `# HELP ${this.name} ${this.help}`,
      `# TYPE ${this.name} gauge`,
      `${this.name} ${this.value}`,
    ].join('\n');
  }
}

// Histogram: Distribution of values
class Histogram {
  private name: string;
  private help: string;
  private buckets: number[];
  private counts: Map<number, number> = new Map();
  private sum: number = 0;
  private count: number = 0;

  constructor(name: string, help: string, buckets: number[] = [0.1, 0.5, 1, 2, 5, 10]) {
    this.name = name;
    this.help = help;
    this.buckets = buckets.sort((a, b) => a - b);
    this.buckets.forEach(b => this.counts.set(b, 0));
  }

  observe(value: number): void {
    this.sum += value;
    this.count++;
    for (const bucket of this.buckets) {
      if (value <= bucket) {
        this.counts.set(bucket, (this.counts.get(bucket) || 0) + 1);
      }
    }
  }

  toPrometheus(): string {
    const lines = [
      `# HELP ${this.name} ${this.help}`,
      `# TYPE ${this.name} histogram`,
    ];
    let cumulative = 0;
    for (const bucket of this.buckets) {
      cumulative += this.counts.get(bucket) || 0;
      lines.push(`${this.name}_bucket{le="${bucket}"} ${cumulative}`);
    }
    lines.push(`${this.name}_bucket{le="+Inf"} ${this.count}`);
    lines.push(`${this.name}_sum ${this.sum}`);
    lines.push(`${this.name}_count ${this.count}`);
    return lines.join('\n');
  }
}

// ============================================
// 2. Test Metrics Registry
// ============================================

class TestMetricsRegistry {
  private testsTotal: Counter;
  private testsRunning: Gauge;
  private testDuration: Histogram;

  constructor() {
    this.testsTotal = new Counter('playwright_tests_total', 'Total number of tests run');
    this.testsRunning = new Gauge('playwright_tests_running', 'Number of tests currently running');
    this.testDuration = new Histogram(
      'playwright_test_duration_seconds',
      'Test duration in seconds',
      [0.5, 1, 2, 5, 10, 30, 60]
    );
  }

  testStarted(): void {
    this.testsRunning.inc();
  }

  testCompleted(status: 'passed' | 'failed' | 'skipped', durationMs: number): void {
    this.testsTotal.inc({ status });
    this.testsRunning.dec();
    this.testDuration.observe(durationMs / 1000);
  }

  getMetrics(): string {
    return [
      this.testsTotal.toPrometheus(),
      this.testsRunning.toPrometheus(),
      this.testDuration.toPrometheus(),
    ].join('\n\n');
  }
}

// ============================================
// 3. Prometheus Configuration
// ============================================

const PROMETHEUS_CONFIG = `
# prometheus.yml
global:
  scrape_interval: 15s
  evaluation_interval: 15s

scrape_configs:
  - job_name: 'playwright-tests'
    static_configs:
      - targets: ['localhost:9090']
    metrics_path: '/metrics'
    scrape_interval: 5s

  - job_name: 'test-runners'
    static_configs:
      - targets: ['runner1:9090', 'runner2:9090']
`;

// ============================================
// 4. PromQL Queries
// ============================================

const PROMQL_QUERIES = {
  passRate: 'sum(playwright_tests_total{status="passed"}) / sum(playwright_tests_total) * 100',
  failedTests: 'playwright_tests_total{status="failed"}',
  avgDuration: 'rate(playwright_test_duration_seconds_sum[5m]) / rate(playwright_test_duration_seconds_count[5m])',
  p95Duration: 'histogram_quantile(0.95, rate(playwright_test_duration_seconds_bucket[5m]))',
  testsPerMinute: 'rate(playwright_tests_total[1m]) * 60',
};

// ============================================
// 5. Example Usage
// ============================================

function examplePrometheus(): void {
  console.log('='.repeat(50));
  console.log('📊 PROMETHEUS SETUP FOR TEST METRICS');
  console.log('='.repeat(50));

  // Create registry
  const registry = new TestMetricsRegistry();

  // Simulate tests
  registry.testStarted();
  registry.testCompleted('passed', 1500);
  registry.testStarted();
  registry.testCompleted('passed', 2300);
  registry.testStarted();
  registry.testCompleted('failed', 5000);

  // Show metrics
  console.log('\n1️⃣ Prometheus Metrics:\n');
  console.log(registry.getMetrics());

  // PromQL queries
  console.log('\n2️⃣ PromQL Queries:\n');
  Object.entries(PROMQL_QUERIES).forEach(([name, query]) => {
    console.log(`   ${name}:`);
    console.log(`   ${query}\n`);
  });
}

// Run example
examplePrometheus();

/**
 * EXERCISE:
 * 1. Set up Prometheus server
 * 2. Create metrics endpoint
 * 3. Configure scrape targets
 * 4. Write PromQL queries
 * 5. Create Grafana dashboard
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What's the difference between Counter and Gauge?
 * A1: Counter only increases (test count, errors).
 *     Gauge can go up or down (active tests, queue size).
 *     Use Counter for totals, Gauge for current state.
 *
 * Q2: How do you calculate percentiles in Prometheus?
 * A2: Use histogram_quantile() with histogram buckets.
 *     histogram_quantile(0.95, rate(duration_bucket[5m]))
 *     gives the 95th percentile over 5 minutes.
 */

/**
 * LEARNING:
 * - Prometheus uses pull model for metrics
 * - Counter, Gauge, Histogram are main types
 * - PromQL enables powerful queries
 * - Histograms enable percentile calculations
 *
 * ONE LINER:
 * "Prometheus: Know your test metrics before they know you."
 */

export { Counter, Gauge, Histogram, TestMetricsRegistry, PROMQL_QUERIES };
