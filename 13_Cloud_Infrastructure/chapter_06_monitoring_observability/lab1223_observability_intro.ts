/**
 * Lab 1223: Observability for Test Automation
 *
 * CONCEPT:
 * Observability is the ability to understand system state from external outputs.
 * For test automation, this means tracking test execution, performance metrics,
 * and debugging failures through logs, metrics, and traces.
 *
 * BULLET POINTS:
 * - Three Pillars: Logs, Metrics, Traces
 * - Logs: Detailed event records for debugging
 * - Metrics: Numerical measurements over time
 * - Traces: Request flow across services
 * - Dashboards: Visualize test health at a glance
 *
 * EXAMPLES:
 * - Track test pass/fail rates over time
 * - Trace slow tests to identify bottlenecks
 * - Alert on test failure spikes
 */

// ============================================
// 1. Three Pillars of Observability
// ============================================

/*
Observability Pillars:
┌─────────────────────────────────────────────────────────┐
│                    OBSERVABILITY                        │
│                                                         │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐     │
│  │    LOGS     │  │   METRICS   │  │   TRACES    │     │
│  │             │  │             │  │             │     │
│  │ What        │  │ How much    │  │ Where       │     │
│  │ happened?   │  │ & how fast? │  │ did it go?  │     │
│  │             │  │             │  │             │     │
│  │ - Events    │  │ - Counters  │  │ - Spans     │     │
│  │ - Errors    │  │ - Gauges    │  │ - Context   │     │
│  │ - Debug     │  │ - Histograms│  │ - Timing    │     │
│  └─────────────┘  └─────────────┘  └─────────────┘     │
│                                                         │
│  Tools: ELK,      Tools: Prometheus, Tools: Jaeger,    │
│         Splunk           Grafana          Zipkin       │
└─────────────────────────────────────────────────────────┘
*/

// ============================================
// 2. Structured Logging for Tests
// ============================================

enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
}

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  testName?: string;
  testFile?: string;
  duration?: number;
  metadata?: Record<string, any>;
}

class TestLogger {
  private logs: LogEntry[] = [];
  private testContext: { name?: string; file?: string } = {};

  setTestContext(name: string, file: string): void {
    this.testContext = { name, file };
  }

  clearTestContext(): void {
    this.testContext = {};
  }

  private log(level: LogLevel, message: string, metadata?: Record<string, any>): void {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      testName: this.testContext.name,
      testFile: this.testContext.file,
      metadata,
    };

    this.logs.push(entry);

    // Output as JSON for log aggregation tools
    console.log(JSON.stringify(entry));
  }

  debug(message: string, metadata?: Record<string, any>): void {
    this.log(LogLevel.DEBUG, message, metadata);
  }

  info(message: string, metadata?: Record<string, any>): void {
    this.log(LogLevel.INFO, message, metadata);
  }

  warn(message: string, metadata?: Record<string, any>): void {
    this.log(LogLevel.WARN, message, metadata);
  }

  error(message: string, metadata?: Record<string, any>): void {
    this.log(LogLevel.ERROR, message, metadata);
  }

  getLogs(): LogEntry[] {
    return this.logs;
  }
}

// ============================================
// 3. Metrics Collection
// ============================================

interface MetricValue {
  name: string;
  value: number;
  timestamp: number;
  labels: Record<string, string>;
}

class TestMetrics {
  private metrics: MetricValue[] = [];
  private counters: Map<string, number> = new Map();
  private gauges: Map<string, number> = new Map();
  private histograms: Map<string, number[]> = new Map();

  // Counter: Only increases (e.g., test count)
  incrementCounter(name: string, labels: Record<string, string> = {}): void {
    const key = this.getKey(name, labels);
    const current = this.counters.get(key) || 0;
    this.counters.set(key, current + 1);
    this.recordMetric(name, current + 1, labels);
  }

  // Gauge: Can go up or down (e.g., active tests)
  setGauge(name: string, value: number, labels: Record<string, string> = {}): void {
    const key = this.getKey(name, labels);
    this.gauges.set(key, value);
    this.recordMetric(name, value, labels);
  }

  // Histogram: Distribution of values (e.g., test duration)
  recordHistogram(name: string, value: number, labels: Record<string, string> = {}): void {
    const key = this.getKey(name, labels);
    const values = this.histograms.get(key) || [];
    values.push(value);
    this.histograms.set(key, values);
    this.recordMetric(name, value, labels);
  }

  private getKey(name: string, labels: Record<string, string>): string {
    const labelStr = Object.entries(labels)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}="${v}"`)
      .join(',');
    return `${name}{${labelStr}}`;
  }

  private recordMetric(name: string, value: number, labels: Record<string, string>): void {
    this.metrics.push({
      name,
      value,
      timestamp: Date.now(),
      labels,
    });
  }

  // Get histogram statistics
  getHistogramStats(name: string, labels: Record<string, string> = {}): {
    count: number;
    min: number;
    max: number;
    avg: number;
    p50: number;
    p95: number;
    p99: number;
  } | null {
    const key = this.getKey(name, labels);
    const values = this.histograms.get(key);

    if (!values || values.length === 0) return null;

    const sorted = [...values].sort((a, b) => a - b);
    const count = sorted.length;

    return {
      count,
      min: sorted[0],
      max: sorted[count - 1],
      avg: sorted.reduce((a, b) => a + b, 0) / count,
      p50: sorted[Math.floor(count * 0.5)],
      p95: sorted[Math.floor(count * 0.95)],
      p99: sorted[Math.floor(count * 0.99)],
    };
  }

  // Export in Prometheus format
  toPrometheusFormat(): string {
    const lines: string[] = [];

    this.counters.forEach((value, key) => {
      lines.push(`${key} ${value}`);
    });

    this.gauges.forEach((value, key) => {
      lines.push(`${key} ${value}`);
    });

    return lines.join('\n');
  }
}

// ============================================
// 4. Distributed Tracing
// ============================================

interface Span {
  traceId: string;
  spanId: string;
  parentSpanId?: string;
  operationName: string;
  startTime: number;
  endTime?: number;
  duration?: number;
  tags: Record<string, string>;
  logs: { timestamp: number; message: string }[];
}

class TestTracer {
  private spans: Map<string, Span> = new Map();
  private activeSpan: Span | null = null;

  private generateId(): string {
    return Math.random().toString(36).substring(2, 15);
  }

  startSpan(operationName: string, tags: Record<string, string> = {}): Span {
    const span: Span = {
      traceId: this.activeSpan?.traceId || this.generateId(),
      spanId: this.generateId(),
      parentSpanId: this.activeSpan?.spanId,
      operationName,
      startTime: Date.now(),
      tags,
      logs: [],
    };

    this.spans.set(span.spanId, span);
    this.activeSpan = span;

    return span;
  }

  endSpan(span: Span): void {
    span.endTime = Date.now();
    span.duration = span.endTime - span.startTime;

    // Find parent span
    if (span.parentSpanId) {
      this.activeSpan = this.spans.get(span.parentSpanId) || null;
    } else {
      this.activeSpan = null;
    }
  }

  addLog(span: Span, message: string): void {
    span.logs.push({ timestamp: Date.now(), message });
  }

  addTag(span: Span, key: string, value: string): void {
    span.tags[key] = value;
  }

  // Get trace visualization
  getTraceTree(traceId: string): string {
    const traceSpans = Array.from(this.spans.values())
      .filter(s => s.traceId === traceId)
      .sort((a, b) => a.startTime - b.startTime);

    const buildTree = (parentId?: string, indent = 0): string[] => {
      const lines: string[] = [];
      const children = traceSpans.filter(s => s.parentSpanId === parentId);

      for (const span of children) {
        const prefix = '  '.repeat(indent);
        lines.push(`${prefix}├─ ${span.operationName} (${span.duration}ms)`);
        lines.push(...buildTree(span.spanId, indent + 1));
      }

      return lines;
    };

    const rootSpans = traceSpans.filter(s => !s.parentSpanId);
    const lines: string[] = [];

    for (const root of rootSpans) {
      lines.push(`${root.operationName} (${root.duration}ms)`);
      lines.push(...buildTree(root.spanId, 1));
    }

    return lines.join('\n');
  }
}

// ============================================
// 5. Test Observability Integration
// ============================================

class TestObservability {
  private logger: TestLogger;
  private metrics: TestMetrics;
  private tracer: TestTracer;

  constructor() {
    this.logger = new TestLogger();
    this.metrics = new TestMetrics();
    this.tracer = new TestTracer();
  }

  // Start test with full observability
  startTest(testName: string, testFile: string): Span {
    this.logger.setTestContext(testName, testFile);
    this.logger.info('Test started', { testName, testFile });

    this.metrics.incrementCounter('test_started_total', { file: testFile });
    this.metrics.setGauge('tests_running', 1);

    return this.tracer.startSpan(`test:${testName}`, {
      'test.name': testName,
      'test.file': testFile,
    });
  }

  // End test with results
  endTest(span: Span, passed: boolean, error?: string): void {
    this.tracer.addTag(span, 'test.passed', String(passed));
    if (error) {
      this.tracer.addTag(span, 'test.error', error);
    }
    this.tracer.endSpan(span);

    const status = passed ? 'passed' : 'failed';
    this.logger.info(`Test ${status}`, {
      duration: span.duration,
      error,
    });

    this.metrics.incrementCounter('test_completed_total', { status });
    this.metrics.recordHistogram('test_duration_ms', span.duration || 0);
    this.metrics.setGauge('tests_running', 0);

    this.logger.clearTestContext();
  }

  // Create child span for test step
  startStep(stepName: string): Span {
    this.logger.debug(`Step: ${stepName}`);
    return this.tracer.startSpan(`step:${stepName}`);
  }

  endStep(span: Span): void {
    this.tracer.endSpan(span);
    this.logger.debug(`Step completed`, { duration: span.duration });
  }

  // Get summary
  getSummary(): {
    logs: LogEntry[];
    metrics: string;
    durationStats: ReturnType<TestMetrics['getHistogramStats']>;
  } {
    return {
      logs: this.logger.getLogs(),
      metrics: this.metrics.toPrometheusFormat(),
      durationStats: this.metrics.getHistogramStats('test_duration_ms'),
    };
  }
}

// ============================================
// 6. Example Usage
// ============================================

async function runObservableTest() {
  const observability = new TestObservability();

  // Start test
  const testSpan = observability.startTest('login test', 'auth.spec.ts');

  // Test steps
  const step1 = observability.startStep('Navigate to login page');
  await new Promise(r => setTimeout(r, 100)); // Simulate work
  observability.endStep(step1);

  const step2 = observability.startStep('Enter credentials');
  await new Promise(r => setTimeout(r, 50));
  observability.endStep(step2);

  const step3 = observability.startStep('Click submit');
  await new Promise(r => setTimeout(r, 200));
  observability.endStep(step3);

  // End test
  observability.endTest(testSpan, true);

  // Get summary
  const summary = observability.getSummary();
  console.log('Duration stats:', summary.durationStats);
}

/**
 * EXERCISE:
 * 1. Add OpenTelemetry integration for traces
 * 2. Create Grafana dashboard for test metrics
 * 3. Set up alerts for test failure rate > 10%
 * 4. Add correlation IDs across test runs
 * 5. Implement log aggregation with ELK stack
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What are the three pillars of observability?
 * A1: Logs (events), Metrics (numbers), Traces (request flow).
 *     Together they provide complete system visibility.
 *
 * Q2: How do you track test performance over time?
 * A2: Record test duration as histogram metric, calculate
 *     percentiles (p50, p95, p99), visualize trends in Grafana.
 */

/**
 * LEARNING:
 * - Observability = Logs + Metrics + Traces
 * - Structured logging enables powerful querying
 * - Metrics track trends, traces debug specific issues
 * - Dashboards provide at-a-glance test health
 *
 * ONE LINER:
 * "Observability: Because 'it works on my machine' isn't a valid test result."
 */

export { TestLogger, TestMetrics, TestTracer, TestObservability };
