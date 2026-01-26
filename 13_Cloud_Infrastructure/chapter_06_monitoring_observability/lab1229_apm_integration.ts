/**
 * Lab 1229: APM (Application Performance Monitoring) Integration
 *
 * CONCEPT:
 * APM tools monitor application performance, tracking transactions,
 * errors, and dependencies. Integrating APM with test automation
 * provides insights into how tests affect application performance.
 *
 * BULLET POINTS:
 * - Distributed tracing concepts
 * - Transaction monitoring
 * - Error tracking and alerting
 * - Performance baselines
 * - Integration with Datadog, New Relic, Dynatrace
 *
 * EXAMPLES:
 * - Test transaction tracing
 * - Performance regression detection
 * - Error correlation with tests
 */

// ============================================
// 1. APM Trace Context
// ============================================

interface TraceContext {
  traceId: string;
  spanId: string;
  parentSpanId?: string;
  sampled: boolean;
}

interface Span {
  traceId: string;
  spanId: string;
  parentSpanId?: string;
  operationName: string;
  serviceName: string;
  startTime: number;
  duration?: number;
  tags: Record<string, string>;
  logs: { timestamp: number; message: string }[];
  status: 'ok' | 'error';
}

// ============================================
// 2. APM Test Tracer
// ============================================

class APMTestTracer {
  private spans: Span[] = [];
  private activeSpan: Span | null = null;
  private traceId: string;
  private serviceName: string;

  constructor(serviceName: string = 'playwright-tests') {
    this.serviceName = serviceName;
    this.traceId = this.generateId();
  }

  private generateId(): string {
    return Math.random().toString(16).substr(2, 16);
  }

  // Start a new span
  startSpan(operationName: string, tags: Record<string, string> = {}): Span {
    const span: Span = {
      traceId: this.traceId,
      spanId: this.generateId(),
      parentSpanId: this.activeSpan?.spanId,
      operationName,
      serviceName: this.serviceName,
      startTime: Date.now(),
      tags: {
        ...tags,
        'test.framework': 'playwright',
      },
      logs: [],
      status: 'ok',
    };

    this.spans.push(span);
    this.activeSpan = span;
    return span;
  }

  // End current span
  endSpan(status: 'ok' | 'error' = 'ok'): void {
    if (this.activeSpan) {
      this.activeSpan.duration = Date.now() - this.activeSpan.startTime;
      this.activeSpan.status = status;

      // Find parent span
      this.activeSpan = this.spans.find(
        s => s.spanId === this.activeSpan?.parentSpanId
      ) || null;
    }
  }

  // Add log to current span
  log(message: string): void {
    if (this.activeSpan) {
      this.activeSpan.logs.push({ timestamp: Date.now(), message });
    }
  }

  // Add tag to current span
  setTag(key: string, value: string): void {
    if (this.activeSpan) {
      this.activeSpan.tags[key] = value;
    }
  }

  // Get trace context for propagation
  getTraceContext(): TraceContext | null {
    if (!this.activeSpan) return null;
    return {
      traceId: this.traceId,
      spanId: this.activeSpan.spanId,
      sampled: true,
    };
  }

  // Get W3C Trace Context header
  getTraceParentHeader(): string {
    const ctx = this.getTraceContext();
    if (!ctx) return '';
    return `00-${ctx.traceId}-${ctx.spanId}-${ctx.sampled ? '01' : '00'}`;
  }

  // Get all spans
  getSpans(): Span[] {
    return [...this.spans];
  }

  // Export in Jaeger format
  exportJaeger(): object {
    return {
      traceID: this.traceId,
      spans: this.spans.map(s => ({
        traceID: s.traceId,
        spanID: s.spanId,
        operationName: s.operationName,
        references: s.parentSpanId ? [{ refType: 'CHILD_OF', spanID: s.parentSpanId }] : [],
        startTime: s.startTime * 1000, // microseconds
        duration: (s.duration || 0) * 1000,
        tags: Object.entries(s.tags).map(([key, value]) => ({ key, value })),
        logs: s.logs.map(l => ({ timestamp: l.timestamp * 1000, fields: [{ key: 'message', value: l.message }] })),
      })),
    };
  }
}

// ============================================
// 3. Popular APM Tools
// ============================================

interface APMTool {
  name: string;
  features: string[];
  integration: string;
}

const APM_TOOLS: APMTool[] = [
  {
    name: 'Datadog APM',
    features: ['Distributed tracing', 'Service maps', 'Error tracking', 'Profiling'],
    integration: 'dd-trace npm package, auto-instrumentation',
  },
  {
    name: 'New Relic',
    features: ['Transaction tracing', 'Error analytics', 'Distributed tracing'],
    integration: 'newrelic npm package',
  },
  {
    name: 'Dynatrace',
    features: ['AI-powered analysis', 'Full-stack monitoring', 'Code-level insights'],
    integration: 'OneAgent auto-injection',
  },
  {
    name: 'Jaeger',
    features: ['Open source', 'Distributed tracing', 'Service dependency analysis'],
    integration: 'OpenTelemetry SDK',
  },
  {
    name: 'AWS X-Ray',
    features: ['AWS integration', 'Service maps', 'Trace analysis'],
    integration: 'aws-xray-sdk npm package',
  },
];

// ============================================
// 4. Performance Metrics
// ============================================

interface PerformanceMetric {
  name: string;
  value: number;
  unit: string;
  threshold?: number;
}

class TestPerformanceCollector {
  private metrics: PerformanceMetric[] = [];

  record(name: string, value: number, unit: string, threshold?: number): void {
    this.metrics.push({ name, value, unit, threshold });
  }

  // Check for regressions
  checkRegressions(): { metric: string; value: number; threshold: number }[] {
    return this.metrics
      .filter(m => m.threshold && m.value > m.threshold)
      .map(m => ({ metric: m.name, value: m.value, threshold: m.threshold! }));
  }

  // Get summary
  getSummary(): string {
    let summary = '\n📊 Performance Summary:\n';
    this.metrics.forEach(m => {
      const status = m.threshold
        ? (m.value <= m.threshold ? '✅' : '⚠️')
        : '📈';
      summary += `${status} ${m.name}: ${m.value}${m.unit}`;
      if (m.threshold) summary += ` (threshold: ${m.threshold}${m.unit})`;
      summary += '\n';
    });
    return summary;
  }
}

// ============================================
// 5. Example Usage
// ============================================

function exampleAPMIntegration(): void {
  console.log('='.repeat(50));
  console.log('📈 APM INTEGRATION FOR TESTING');
  console.log('='.repeat(50));

  // Tracer demo
  console.log('\n1️⃣ Test Tracing:\n');
  const tracer = new APMTestTracer('e2e-tests');

  tracer.startSpan('test:login_flow', { 'test.name': 'login_test' });
  tracer.log('Navigating to login page');

  tracer.startSpan('http:POST /api/login');
  tracer.setTag('http.status_code', '200');
  tracer.endSpan('ok');

  tracer.endSpan('ok');

  console.log(`   Trace ID: ${tracer.getTraceContext()?.traceId}`);
  console.log(`   Spans: ${tracer.getSpans().length}`);

  // APM tools
  console.log('\n2️⃣ APM Tools:\n');
  APM_TOOLS.slice(0, 3).forEach(tool => {
    console.log(`   ${tool.name}`);
    console.log(`     ${tool.features.slice(0, 2).join(', ')}`);
  });

  // Performance metrics
  console.log('\n3️⃣ Performance Metrics:\n');
  const perf = new TestPerformanceCollector();
  perf.record('page_load', 1200, 'ms', 2000);
  perf.record('api_response', 150, 'ms', 200);
  perf.record('test_duration', 5400, 'ms');
  console.log(perf.getSummary());
}

// Run example
exampleAPMIntegration();

/**
 * EXERCISE:
 * 1. Set up APM tracing in your tests
 * 2. Propagate trace context to API calls
 * 3. Collect performance metrics
 * 4. Set up alerts for regressions
 * 5. Build performance dashboards
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you correlate test traces with app traces?
 * A1: Propagate trace context (traceparent header) in HTTP requests.
 *     The app's APM agent will link spans to the same trace.
 *
 * Q2: What metrics should tests track?
 * A2: Page load time, API response time, test duration, memory usage.
 *     Set thresholds and alert on regressions.
 */

/**
 * LEARNING:
 * - APM provides visibility into test impact on performance
 * - Distributed tracing links test actions to app behavior
 * - Performance baselines catch regressions early
 * - Integrate APM with CI/CD for continuous monitoring
 *
 * ONE LINER:
 * "APM integration: See how tests affect performance."
 */

export { APMTestTracer, TestPerformanceCollector, APM_TOOLS };
