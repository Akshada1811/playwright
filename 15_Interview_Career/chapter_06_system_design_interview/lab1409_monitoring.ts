/**
 * Lab 1409: Monitoring & Observability for Test Infrastructure
 *
 * CONCEPT:
 * Monitoring and observability are essential for maintaining
 * reliable test infrastructure. Understanding metrics, logging,
 * tracing, and alerting helps diagnose issues quickly.
 *
 * BULLET POINTS:
 * - Three pillars: metrics, logs, traces
 * - Key performance indicators (KPIs)
 * - Alerting strategies
 * - Dashboard design
 * - Incident response
 *
 * EXAMPLES:
 * - Test execution monitoring
 * - Infrastructure health checks
 * - Performance dashboards
 */

// ============================================
// 1. Observability Pillars
// ============================================

interface ObservabilityPillar {
  name: string;
  purpose: string;
  tools: string[];
  bestPractices: string[];
}

const OBSERVABILITY_PILLARS: ObservabilityPillar[] = [
  {
    name: 'Metrics',
    purpose: 'Quantitative measurements over time',
    tools: ['Prometheus', 'Datadog', 'CloudWatch', 'Grafana'],
    bestPractices: [
      'Use consistent naming conventions',
      'Add meaningful labels/tags',
      'Set appropriate retention periods',
      'Define SLIs and SLOs',
    ],
  },
  {
    name: 'Logs',
    purpose: 'Detailed event records for debugging',
    tools: ['ELK Stack', 'Splunk', 'CloudWatch Logs', 'Loki'],
    bestPractices: [
      'Use structured logging (JSON)',
      'Include correlation IDs',
      'Set appropriate log levels',
      'Implement log rotation',
    ],
  },
  {
    name: 'Traces',
    purpose: 'Request flow across services',
    tools: ['Jaeger', 'Zipkin', 'AWS X-Ray', 'Datadog APM'],
    bestPractices: [
      'Propagate trace context',
      'Sample appropriately',
      'Add meaningful spans',
      'Include error details',
    ],
  },
];

// ============================================
// 2. Metrics Collection
// ============================================

interface Metric {
  name: string;
  type: 'counter' | 'gauge' | 'histogram' | 'summary';
  description: string;
  labels: string[];
}

const TEST_PLATFORM_METRICS: Metric[] = [
  {
    name: 'test_executions_total',
    type: 'counter',
    description: 'Total number of test executions',
    labels: ['status', 'test_type', 'environment'],
  },
  {
    name: 'test_duration_seconds',
    type: 'histogram',
    description: 'Test execution duration in seconds',
    labels: ['test_type', 'browser'],
  },
  {
    name: 'active_executors',
    type: 'gauge',
    description: 'Number of active test executors',
    labels: ['region'],
  },
  {
    name: 'queue_depth',
    type: 'gauge',
    description: 'Number of tests waiting in queue',
    labels: ['priority'],
  },
  {
    name: 'api_request_duration_seconds',
    type: 'histogram',
    description: 'API request latency',
    labels: ['endpoint', 'method', 'status_code'],
  },
];

class MetricsCollector {
  private counters: Map<string, number> = new Map();
  private gauges: Map<string, number> = new Map();
  private histograms: Map<string, number[]> = new Map();

  incrementCounter(name: string, labels: Record<string, string> = {}, value = 1): void {
    const key = this.buildKey(name, labels);
    const current = this.counters.get(key) || 0;
    this.counters.set(key, current + value);
  }

  setGauge(name: string, value: number, labels: Record<string, string> = {}): void {
    const key = this.buildKey(name, labels);
    this.gauges.set(key, value);
  }

  recordHistogram(name: string, value: number, labels: Record<string, string> = {}): void {
    const key = this.buildKey(name, labels);
    const values = this.histograms.get(key) || [];
    values.push(value);
    this.histograms.set(key, values);
  }

  getCounter(name: string, labels: Record<string, string> = {}): number {
    return this.counters.get(this.buildKey(name, labels)) || 0;
  }

  getGauge(name: string, labels: Record<string, string> = {}): number {
    return this.gauges.get(this.buildKey(name, labels)) || 0;
  }

  getHistogramStats(name: string, labels: Record<string, string> = {}): HistogramStats | null {
    const values = this.histograms.get(this.buildKey(name, labels));
    if (!values || values.length === 0) return null;

    const sorted = [...values].sort((a, b) => a - b);
    return {
      count: values.length,
      sum: values.reduce((a, b) => a + b, 0),
      min: sorted[0],
      max: sorted[sorted.length - 1],
      avg: values.reduce((a, b) => a + b, 0) / values.length,
      p50: sorted[Math.floor(sorted.length * 0.5)],
      p95: sorted[Math.floor(sorted.length * 0.95)],
      p99: sorted[Math.floor(sorted.length * 0.99)],
    };
  }

  private buildKey(name: string, labels: Record<string, string>): string {
    const labelStr = Object.entries(labels)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}="${v}"`)
      .join(',');
    return labelStr ? `${name}{${labelStr}}` : name;
  }

  exportPrometheus(): string {
    const lines: string[] = [];

    for (const [key, value] of this.counters) {
      lines.push(`${key} ${value}`);
    }

    for (const [key, value] of this.gauges) {
      lines.push(`${key} ${value}`);
    }

    return lines.join('\n');
  }
}

interface HistogramStats {
  count: number;
  sum: number;
  min: number;
  max: number;
  avg: number;
  p50: number;
  p95: number;
  p99: number;
}

// ============================================
// 3. Structured Logging
// ============================================

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  service: string;
  traceId?: string;
  spanId?: string;
  context?: Record<string, any>;
}

class StructuredLogger {
  private service: string;
  private defaultContext: Record<string, any>;

  constructor(service: string, defaultContext: Record<string, any> = {}) {
    this.service = service;
    this.defaultContext = defaultContext;
  }

  debug(message: string, context?: Record<string, any>): void {
    this.log('debug', message, context);
  }

  info(message: string, context?: Record<string, any>): void {
    this.log('info', message, context);
  }

  warn(message: string, context?: Record<string, any>): void {
    this.log('warn', message, context);
  }

  error(message: string, error?: Error, context?: Record<string, any>): void {
    this.log('error', message, {
      ...context,
      error: error ? {
        name: error.name,
        message: error.message,
        stack: error.stack,
      } : undefined,
    });
  }

  private log(level: LogLevel, message: string, context?: Record<string, any>): void {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      service: this.service,
      context: { ...this.defaultContext, ...context },
    };

    // In production, send to log aggregator
    console.log(JSON.stringify(entry));
  }

  child(context: Record<string, any>): StructuredLogger {
    return new StructuredLogger(this.service, {
      ...this.defaultContext,
      ...context,
    });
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
  tags: Record<string, string>;
  logs: { timestamp: number; message: string }[];
  status: 'ok' | 'error';
}

class Tracer {
  private spans: Map<string, Span> = new Map();

  startSpan(operationName: string, parentSpanId?: string): Span {
    const span: Span = {
      traceId: parentSpanId ? this.getSpan(parentSpanId)?.traceId || this.generateId() : this.generateId(),
      spanId: this.generateId(),
      parentSpanId,
      operationName,
      startTime: Date.now(),
      tags: {},
      logs: [],
      status: 'ok',
    };

    this.spans.set(span.spanId, span);
    return span;
  }

  finishSpan(spanId: string, status: 'ok' | 'error' = 'ok'): void {
    const span = this.spans.get(spanId);
    if (span) {
      span.endTime = Date.now();
      span.status = status;
    }
  }

  addTag(spanId: string, key: string, value: string): void {
    const span = this.spans.get(spanId);
    if (span) {
      span.tags[key] = value;
    }
  }

  addLog(spanId: string, message: string): void {
    const span = this.spans.get(spanId);
    if (span) {
      span.logs.push({ timestamp: Date.now(), message });
    }
  }

  getSpan(spanId: string): Span | undefined {
    return this.spans.get(spanId);
  }

  getTrace(traceId: string): Span[] {
    return Array.from(this.spans.values())
      .filter(s => s.traceId === traceId)
      .sort((a, b) => a.startTime - b.startTime);
  }

  private generateId(): string {
    return Math.random().toString(36).substring(2, 18);
  }
}

// ============================================
// 5. Alerting
// ============================================

interface AlertRule {
  name: string;
  condition: string;
  threshold: number;
  duration: string;
  severity: 'critical' | 'warning' | 'info';
  actions: string[];
}

const ALERT_RULES: AlertRule[] = [
  {
    name: 'High Test Failure Rate',
    condition: 'test_failure_rate > threshold',
    threshold: 0.1, // 10%
    duration: '5m',
    severity: 'critical',
    actions: ['page-oncall', 'slack-channel'],
  },
  {
    name: 'Queue Depth High',
    condition: 'queue_depth > threshold',
    threshold: 1000,
    duration: '10m',
    severity: 'warning',
    actions: ['slack-channel'],
  },
  {
    name: 'Executor Down',
    condition: 'active_executors < threshold',
    threshold: 2,
    duration: '2m',
    severity: 'critical',
    actions: ['page-oncall', 'auto-scale'],
  },
  {
    name: 'API Latency High',
    condition: 'api_latency_p95 > threshold',
    threshold: 2000, // 2 seconds
    duration: '5m',
    severity: 'warning',
    actions: ['slack-channel'],
  },
];

class AlertManager {
  private rules: AlertRule[] = [];
  private activeAlerts: Map<string, Alert> = new Map();

  addRule(rule: AlertRule): void {
    this.rules.push(rule);
  }

  evaluate(metrics: Record<string, number>): Alert[] {
    const newAlerts: Alert[] = [];

    for (const rule of this.rules) {
      const metricName = rule.condition.split(' ')[0];
      const value = metrics[metricName];

      if (value !== undefined && value > rule.threshold) {
        if (!this.activeAlerts.has(rule.name)) {
          const alert: Alert = {
            id: `alert-${Date.now()}`,
            ruleName: rule.name,
            severity: rule.severity,
            value,
            threshold: rule.threshold,
            triggeredAt: new Date(),
            status: 'firing',
          };
          this.activeAlerts.set(rule.name, alert);
          newAlerts.push(alert);
        }
      } else {
        // Resolve alert
        const existing = this.activeAlerts.get(rule.name);
        if (existing) {
          existing.status = 'resolved';
          existing.resolvedAt = new Date();
          this.activeAlerts.delete(rule.name);
        }
      }
    }

    return newAlerts;
  }

  getActiveAlerts(): Alert[] {
    return Array.from(this.activeAlerts.values());
  }
}

interface Alert {
  id: string;
  ruleName: string;
  severity: 'critical' | 'warning' | 'info';
  value: number;
  threshold: number;
  triggeredAt: Date;
  resolvedAt?: Date;
  status: 'firing' | 'resolved';
}

// ============================================
// 6. Dashboard KPIs
// ============================================

interface DashboardKPI {
  name: string;
  query: string;
  unit: string;
  goodThreshold: string;
  badThreshold: string;
}

const TEST_PLATFORM_KPIS: DashboardKPI[] = [
  {
    name: 'Test Pass Rate',
    query: 'sum(tests_passed) / sum(tests_total) * 100',
    unit: '%',
    goodThreshold: '> 95%',
    badThreshold: '< 90%',
  },
  {
    name: 'Average Test Duration',
    query: 'avg(test_duration_seconds)',
    unit: 'seconds',
    goodThreshold: '< 30s',
    badThreshold: '> 60s',
  },
  {
    name: 'Queue Wait Time',
    query: 'avg(queue_wait_seconds)',
    unit: 'seconds',
    goodThreshold: '< 10s',
    badThreshold: '> 60s',
  },
  {
    name: 'Executor Utilization',
    query: 'avg(executor_busy_time / executor_total_time) * 100',
    unit: '%',
    goodThreshold: '60-80%',
    badThreshold: '> 95%',
  },
  {
    name: 'API Availability',
    query: 'sum(successful_requests) / sum(total_requests) * 100',
    unit: '%',
    goodThreshold: '> 99.9%',
    badThreshold: '< 99%',
  },
];

// ============================================
// 7. Example Usage
// ============================================

function exampleMonitoring(): void {
  console.log('='.repeat(60));
  console.log('📊 MONITORING & OBSERVABILITY');
  console.log('='.repeat(60));

  // 1. Metrics
  console.log('\n1️⃣ Metrics Collection:\n');

  const metrics = new MetricsCollector();

  // Record test executions
  metrics.incrementCounter('test_executions_total', { status: 'passed', test_type: 'e2e' });
  metrics.incrementCounter('test_executions_total', { status: 'passed', test_type: 'e2e' });
  metrics.incrementCounter('test_executions_total', { status: 'failed', test_type: 'e2e' });

  // Record durations
  [12.5, 15.2, 18.1, 22.3, 45.6].forEach(d =>
    metrics.recordHistogram('test_duration_seconds', d, { test_type: 'e2e' })
  );

  const stats = metrics.getHistogramStats('test_duration_seconds', { test_type: 'e2e' });
  console.log(`   Test Duration Stats:`);
  console.log(`   - Count: ${stats?.count}`);
  console.log(`   - Avg: ${stats?.avg.toFixed(2)}s`);
  console.log(`   - P95: ${stats?.p95.toFixed(2)}s`);

  // 2. Logging
  console.log('\n2️⃣ Structured Logging:\n');

  const logger = new StructuredLogger('test-executor', { version: '1.0.0' });
  logger.info('Test execution started', { testId: 'TEST-001', browser: 'chromium' });

  // 3. Tracing
  console.log('\n3️⃣ Distributed Tracing:\n');

  const tracer = new Tracer();
  const rootSpan = tracer.startSpan('execute-test');
  tracer.addTag(rootSpan.spanId, 'test.id', 'TEST-001');

  const childSpan = tracer.startSpan('browser-launch', rootSpan.spanId);
  tracer.addLog(childSpan.spanId, 'Launching Chromium');
  tracer.finishSpan(childSpan.spanId);

  tracer.finishSpan(rootSpan.spanId);

  console.log(`   Trace ID: ${rootSpan.traceId}`);
  console.log(`   Spans: ${tracer.getTrace(rootSpan.traceId).length}`);

  // 4. Alerting
  console.log('\n4️⃣ Alerting:\n');

  const alertManager = new AlertManager();
  ALERT_RULES.forEach(r => alertManager.addRule(r));

  const currentMetrics = {
    test_failure_rate: 0.15, // 15% - above threshold
    queue_depth: 500,
    active_executors: 5,
  };

  const alerts = alertManager.evaluate(currentMetrics);
  console.log(`   Active Alerts: ${alerts.length}`);
  alerts.forEach(a =>
    console.log(`   - ${a.severity.toUpperCase()}: ${a.ruleName}`)
  );

  // 5. KPIs
  console.log('\n5️⃣ Dashboard KPIs:\n');
  TEST_PLATFORM_KPIS.slice(0, 3).forEach(kpi =>
    console.log(`   ${kpi.name}: ${kpi.goodThreshold} (good)`)
  );
}

// Run example
exampleMonitoring();

/**
 * EXERCISE:
 * 1. Implement SLO tracking
 * 2. Create anomaly detection
 * 3. Build runbook automation
 * 4. Design on-call rotation
 * 5. Implement incident management
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What metrics would you track for a test platform?
 * A1: Test pass rate, execution duration, queue depth,
 *     executor utilization, API latency, error rates,
 *     and resource consumption.
 *
 * Q2: How do you reduce alert fatigue?
 * A2: Set appropriate thresholds, use alert grouping,
 *     implement alert suppression during maintenance,
 *     and regularly review and tune alert rules.
 */

/**
 * LEARNING:
 * - Three pillars: metrics, logs, traces
 * - Structured logging aids debugging
 * - Distributed tracing shows request flow
 * - Alerting enables proactive response
 *
 * ONE LINER:
 * "You can't improve what you can't measure."
 */

export { MetricsCollector, StructuredLogger, Tracer, AlertManager };
