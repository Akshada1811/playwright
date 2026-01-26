/**
 * Lab 1231: Complete Observability for Test Automation
 *
 * CONCEPT:
 * Complete observability combines metrics, logs, and traces to provide
 * full visibility into test automation. This enables proactive monitoring,
 * fast debugging, and continuous improvement.
 *
 * BULLET POINTS:
 * - Three pillars: Metrics, Logs, Traces
 * - Unified observability platform
 * - Dashboards and alerting
 * - Root cause analysis
 * - Continuous improvement
 *
 * EXAMPLES:
 * - Test observability dashboard
 * - Failure investigation workflow
 * - Performance trending
 */

// ============================================
// 1. Three Pillars of Observability
// ============================================

interface MetricData {
  name: string;
  value: number;
  tags: Record<string, string>;
  timestamp: Date;
}

interface LogData {
  level: 'debug' | 'info' | 'warn' | 'error';
  message: string;
  correlationId: string;
  timestamp: Date;
  metadata?: Record<string, any>;
}

interface TraceData {
  traceId: string;
  spanId: string;
  parentSpanId?: string;
  operation: string;
  duration: number;
  status: 'ok' | 'error';
  timestamp: Date;
}

// ============================================
// 2. Unified Observability Platform
// ============================================

class TestObservabilityPlatform {
  private metrics: MetricData[] = [];
  private logs: LogData[] = [];
  private traces: TraceData[] = [];
  private correlationId: string;

  constructor(testId: string) {
    this.correlationId = `test-${testId}-${Date.now()}`;
  }

  // Record metric
  recordMetric(name: string, value: number, tags: Record<string, string> = {}): void {
    this.metrics.push({
      name,
      value,
      tags: { ...tags, correlation_id: this.correlationId },
      timestamp: new Date(),
    });
  }

  // Record log
  log(level: LogData['level'], message: string, metadata?: Record<string, any>): void {
    this.logs.push({
      level,
      message,
      correlationId: this.correlationId,
      timestamp: new Date(),
      metadata,
    });
  }

  // Record trace span
  recordSpan(operation: string, duration: number, status: 'ok' | 'error', parentSpanId?: string): string {
    const spanId = Math.random().toString(16).substr(2, 16);
    this.traces.push({
      traceId: this.correlationId,
      spanId,
      parentSpanId,
      operation,
      duration,
      status,
      timestamp: new Date(),
    });
    return spanId;
  }

  // Get correlation ID for linking
  getCorrelationId(): string {
    return this.correlationId;
  }

  // Get all data for analysis
  getAllData(): { metrics: MetricData[]; logs: LogData[]; traces: TraceData[] } {
    return {
      metrics: [...this.metrics],
      logs: [...this.logs],
      traces: [...this.traces],
    };
  }

  // Export for observability backend
  export(): string {
    return JSON.stringify({
      correlationId: this.correlationId,
      metrics: this.metrics,
      logs: this.logs,
      traces: this.traces,
    }, null, 2);
  }
}

// ============================================
// 3. Observability Dashboard Metrics
// ============================================

interface DashboardPanel {
  title: string;
  type: 'gauge' | 'timeseries' | 'table' | 'heatmap';
  query: string;
  description: string;
}

const TEST_DASHBOARD_PANELS: DashboardPanel[] = [
  {
    title: 'Test Pass Rate',
    type: 'gauge',
    query: 'sum(tests_passed) / sum(tests_total) * 100',
    description: 'Overall test pass percentage',
  },
  {
    title: 'Test Duration Trend',
    type: 'timeseries',
    query: 'avg(test_duration_seconds) by (test_suite)',
    description: 'Average test duration over time',
  },
  {
    title: 'Flaky Tests',
    type: 'table',
    query: 'topk(10, test_flaky_count)',
    description: 'Most flaky tests',
  },
  {
    title: 'Error Distribution',
    type: 'heatmap',
    query: 'sum(test_errors) by (error_type, hour)',
    description: 'When errors occur',
  },
  {
    title: 'Test Coverage',
    type: 'gauge',
    query: 'code_coverage_percent',
    description: 'Current code coverage',
  },
];

// ============================================
// 4. Alert Rules
// ============================================

interface AlertRule {
  name: string;
  condition: string;
  severity: 'info' | 'warning' | 'critical';
  action: string;
}

const TEST_ALERT_RULES: AlertRule[] = [
  {
    name: 'Low Pass Rate',
    condition: 'test_pass_rate < 95%',
    severity: 'critical',
    action: 'Page on-call, investigate failures',
  },
  {
    name: 'High Flakiness',
    condition: 'flaky_test_rate > 5%',
    severity: 'warning',
    action: 'Create ticket, prioritize flaky test fixes',
  },
  {
    name: 'Slow Tests',
    condition: 'test_duration > 2x baseline',
    severity: 'warning',
    action: 'Investigate performance regression',
  },
  {
    name: 'Error Budget Exhausted',
    condition: 'error_budget_remaining < 10%',
    severity: 'critical',
    action: 'Freeze deployments, fix reliability',
  },
];

// ============================================
// 5. Observability Checklist
// ============================================

const OBSERVABILITY_CHECKLIST = {
  metrics: [
    '[ ] Test pass/fail counts',
    '[ ] Test duration histograms',
    '[ ] Flakiness rate',
    '[ ] Error counts by type',
    '[ ] Coverage percentage',
  ],
  logs: [
    '[ ] Structured JSON format',
    '[ ] Correlation IDs in all logs',
    '[ ] Error stack traces',
    '[ ] Test step logging',
    '[ ] Centralized aggregation',
  ],
  traces: [
    '[ ] End-to-end test traces',
    '[ ] API call spans',
    '[ ] Database query spans',
    '[ ] Trace context propagation',
    '[ ] Service map visualization',
  ],
  dashboards: [
    '[ ] Real-time pass rate',
    '[ ] Historical trends',
    '[ ] Flaky test tracking',
    '[ ] Performance baselines',
    '[ ] Error investigation tools',
  ],
};

// ============================================
// 6. Example Usage
// ============================================

function exampleCompleteObservability(): void {
  console.log('='.repeat(50));
  console.log('🔭 COMPLETE OBSERVABILITY FOR TESTING');
  console.log('='.repeat(50));

  // Platform demo
  console.log('\n1️⃣ Observability Platform Demo:\n');
  const platform = new TestObservabilityPlatform('login-test-001');

  platform.log('info', 'Starting login test');
  const span1 = platform.recordSpan('navigate', 500, 'ok');
  platform.recordMetric('page_load_time', 500, { page: 'login' });

  platform.log('info', 'Entering credentials');
  const span2 = platform.recordSpan('api_call', 150, 'ok', span1);
  platform.recordMetric('api_response_time', 150, { endpoint: '/api/login' });

  platform.log('info', 'Test completed');
  platform.recordMetric('test_duration', 1200, { test: 'login' });

  console.log(`   Correlation ID: ${platform.getCorrelationId()}`);
  const data = platform.getAllData();
  console.log(`   Metrics: ${data.metrics.length}`);
  console.log(`   Logs: ${data.logs.length}`);
  console.log(`   Traces: ${data.traces.length}`);

  // Dashboard panels
  console.log('\n2️⃣ Dashboard Panels:\n');
  TEST_DASHBOARD_PANELS.slice(0, 3).forEach(panel => {
    console.log(`   ${panel.title} [${panel.type}]`);
  });

  // Alerts
  console.log('\n3️⃣ Alert Rules:\n');
  TEST_ALERT_RULES.slice(0, 2).forEach(rule => {
    console.log(`   ${rule.name} [${rule.severity}]`);
    console.log(`     ${rule.condition}`);
  });
}

// Run example
exampleCompleteObservability();

/**
 * EXERCISE:
 * 1. Set up unified observability platform
 * 2. Implement all three pillars
 * 3. Create test dashboards
 * 4. Configure alert rules
 * 5. Practice root cause analysis
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: Why use correlation IDs across all three pillars?
 * A1: Correlation IDs link metrics, logs, and traces for a single
 *     test execution, enabling quick root cause analysis.
 *
 * Q2: What's the most important observability metric?
 * A2: Test pass rate - it's the ultimate indicator of quality.
 *     But duration and flakiness are close seconds.
 */

/**
 * LEARNING:
 * - Complete observability = Metrics + Logs + Traces
 * - Use correlation IDs to link everything
 * - Dashboards provide real-time visibility
 * - Alerts enable proactive issue detection
 *
 * ONE LINER:
 * "Complete observability: See everything, miss nothing."
 */

export { TestObservabilityPlatform, TEST_DASHBOARD_PANELS, TEST_ALERT_RULES, OBSERVABILITY_CHECKLIST };
