/**
 * Lab 1167: Observability for Chaos Testing
 *
 * CONCEPT:
 * Observability is essential for chaos testing - you can't improve what
 * you can't measure. The three pillars of observability (metrics, logs,
 * traces) help you understand system behavior during chaos experiments.
 *
 * BULLET POINTS:
 * - Metrics: Quantitative measurements (latency, error rate)
 * - Logs: Event records with context
 * - Traces: Request flow across services
 * - Dashboards: Real-time visualization
 * - Alerts: Automated incident detection
 *
 * EXAMPLES:
 * - Prometheus metrics
 * - Structured logging
 * - Distributed tracing
 */

// ============================================
// 1. Metrics Collection
// ============================================

interface Metric {
  name: string;
  type: 'counter' | 'gauge' | 'histogram' | 'summary';
  value: number;
  labels: Record<string, string>;
  timestamp: Date;
}

interface MetricDefinition {
  name: string;
  type: 'counter' | 'gauge' | 'histogram' | 'summary';
  description: string;
  labels: string[];
}

const CHAOS_METRICS: MetricDefinition[] = [
  { name: 'chaos_experiment_total', type: 'counter', description: 'Total chaos experiments run', labels: ['experiment', 'result'] },
  { name: 'chaos_experiment_duration_seconds', type: 'histogram', description: 'Duration of chaos experiments', labels: ['experiment'] },
  { name: 'chaos_steady_state_violations', type: 'counter', description: 'Steady state violations during chaos', labels: ['experiment', 'metric'] },
  { name: 'chaos_recovery_time_seconds', type: 'gauge', description: 'Time to recover from chaos', labels: ['experiment'] },
  { name: 'chaos_blast_radius', type: 'gauge', description: 'Number of affected components', labels: ['experiment'] },
];

class MetricsCollector {
  private metrics: Metric[] = [];

  // Record a metric
  record(name: string, value: number, labels: Record<string, string> = {}): void {
    this.metrics.push({
      name,
      type: 'gauge',
      value,
      labels,
      timestamp: new Date(),
    });
  }

  // Increment a counter
  increment(name: string, labels: Record<string, string> = {}): void {
    const existing = this.metrics.find(
      m => m.name === name && JSON.stringify(m.labels) === JSON.stringify(labels)
    );

    if (existing) {
      existing.value++;
    } else {
      this.metrics.push({
        name,
        type: 'counter',
        value: 1,
        labels,
        timestamp: new Date(),
      });
    }
  }

  // Get metrics in Prometheus format
  toPrometheusFormat(): string {
    return this.metrics.map(m => {
      const labelStr = Object.entries(m.labels)
        .map(([k, v]) => `${k}="${v}"`)
        .join(',');
      return `${m.name}{${labelStr}} ${m.value}`;
    }).join('\n');
  }
}

// ============================================
// 2. Structured Logging
// ============================================

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context: Record<string, any>;
  traceId?: string;
  spanId?: string;
}

class ChaosLogger {
  private logs: LogEntry[] = [];
  private traceId: string | null = null;

  setTraceId(traceId: string): void {
    this.traceId = traceId;
  }

  log(level: LogLevel, message: string, context: Record<string, any> = {}): void {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      context: {
        ...context,
        component: 'chaos-testing',
      },
    };

    if (this.traceId) {
      entry.traceId = this.traceId;
    }

    this.logs.push(entry);

    // Output as JSON for log aggregation
    console.log(JSON.stringify(entry));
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

  error(message: string, context?: Record<string, any>): void {
    this.log('error', message, context);
  }
}

// ============================================
// 3. Distributed Tracing
// ============================================

interface Span {
  traceId: string;
  spanId: string;
  parentSpanId?: string;
  operationName: string;
  startTime: Date;
  endTime?: Date;
  tags: Record<string, string>;
  logs: Array<{ timestamp: Date; message: string }>;
}

class ChaosTracer {
  private spans: Span[] = [];
  private currentTraceId: string | null = null;

  // Start a new trace
  startTrace(operationName: string): Span {
    const traceId = this.generateId();
    const spanId = this.generateId();
    this.currentTraceId = traceId;

    const span: Span = {
      traceId,
      spanId,
      operationName,
      startTime: new Date(),
      tags: {},
      logs: [],
    };

    this.spans.push(span);
    return span;
  }

  // Start a child span
  startSpan(operationName: string, parentSpan: Span): Span {
    const span: Span = {
      traceId: parentSpan.traceId,
      spanId: this.generateId(),
      parentSpanId: parentSpan.spanId,
      operationName,
      startTime: new Date(),
      tags: {},
      logs: [],
    };

    this.spans.push(span);
    return span;
  }

  // End a span
  endSpan(span: Span): void {
    span.endTime = new Date();
  }

  // Add tag to span
  addTag(span: Span, key: string, value: string): void {
    span.tags[key] = value;
  }

  // Add log to span
  addLog(span: Span, message: string): void {
    span.logs.push({ timestamp: new Date(), message });
  }

  private generateId(): string {
    return Math.random().toString(36).substring(2, 15);
  }
}

// ============================================
// 4. Chaos Observability Dashboard
// ============================================

interface DashboardPanel {
  title: string;
  type: 'graph' | 'stat' | 'table' | 'heatmap';
  query: string;
  thresholds?: { value: number; color: string }[];
}

const CHAOS_DASHBOARD_PANELS: DashboardPanel[] = [
  {
    title: 'Chaos Experiments Over Time',
    type: 'graph',
    query: 'sum(rate(chaos_experiment_total[5m])) by (experiment)',
  },
  {
    title: 'Current Recovery Time',
    type: 'stat',
    query: 'chaos_recovery_time_seconds',
    thresholds: [
      { value: 30, color: 'green' },
      { value: 60, color: 'yellow' },
      { value: 120, color: 'red' },
    ],
  },
  {
    title: 'Steady State Violations',
    type: 'graph',
    query: 'sum(rate(chaos_steady_state_violations[5m])) by (metric)',
  },
  {
    title: 'Experiment Success Rate',
    type: 'stat',
    query: 'sum(chaos_experiment_total{result="success"}) / sum(chaos_experiment_total) * 100',
  },
  {
    title: 'Blast Radius Heatmap',
    type: 'heatmap',
    query: 'chaos_blast_radius',
  },
];

// ============================================
// 5. Alert Rules
// ============================================

interface AlertRule {
  name: string;
  expression: string;
  duration: string;
  severity: 'warning' | 'critical';
  annotations: Record<string, string>;
}

const CHAOS_ALERT_RULES: AlertRule[] = [
  {
    name: 'ChaosExperimentFailed',
    expression: 'increase(chaos_experiment_total{result="failed"}[5m]) > 0',
    duration: '0m',
    severity: 'warning',
    annotations: {
      summary: 'Chaos experiment failed',
      description: 'A chaos experiment did not meet its success criteria',
    },
  },
  {
    name: 'SteadyStateViolation',
    expression: 'increase(chaos_steady_state_violations[1m]) > 0',
    duration: '0m',
    severity: 'critical',
    annotations: {
      summary: 'Steady state violated during chaos',
      description: 'System is not maintaining steady state during chaos experiment',
    },
  },
  {
    name: 'SlowRecovery',
    expression: 'chaos_recovery_time_seconds > 120',
    duration: '1m',
    severity: 'warning',
    annotations: {
      summary: 'Slow recovery from chaos',
      description: 'System is taking longer than expected to recover',
    },
  },
];

// ============================================
// 6. Example Usage
// ============================================

function exampleObservability(): void {
  console.log('='.repeat(50));
  console.log('📊 OBSERVABILITY FOR CHAOS TESTING');
  console.log('='.repeat(50));

  // Metrics
  console.log('\n1️⃣ Chaos Metrics:\n');
  CHAOS_METRICS.slice(0, 3).forEach(m => {
    console.log(`   ${m.name} (${m.type})`);
    console.log(`     ${m.description}`);
  });

  // Logging example
  console.log('\n2️⃣ Structured Logging:\n');
  const logger = new ChaosLogger();
  logger.setTraceId('trace-123');
  logger.info('Starting chaos experiment', { experiment: 'network-latency', target: 'api-service' });

  // Tracing example
  console.log('\n3️⃣ Distributed Tracing:\n');
  const tracer = new ChaosTracer();
  const rootSpan = tracer.startTrace('chaos-experiment');
  tracer.addTag(rootSpan, 'experiment.type', 'network');
  console.log(`   Trace ID: ${rootSpan.traceId}`);
  console.log(`   Span ID: ${rootSpan.spanId}`);

  // Dashboard panels
  console.log('\n4️⃣ Dashboard Panels:\n');
  CHAOS_DASHBOARD_PANELS.slice(0, 3).forEach(p => {
    console.log(`   ${p.title} (${p.type})`);
  });
}

// Run example
exampleObservability();

/**
 * EXERCISE:
 * 1. Set up Prometheus metrics for chaos experiments
 * 2. Implement structured logging with trace IDs
 * 3. Create a Grafana dashboard for chaos testing
 * 4. Configure alerts for steady state violations
 * 5. Integrate tracing with your chaos framework
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What's the difference between monitoring and observability?
 * A1: Monitoring tells you when something is wrong.
 *     Observability helps you understand why it's wrong.
 *
 * Q2: Why is tracing important for chaos testing?
 * A2: Tracing shows how failures propagate through services,
 *     helping identify cascading failure patterns.
 */

/**
 * LEARNING:
 * - Observability is essential for chaos testing
 * - Three pillars: metrics, logs, traces
 * - Dashboards provide real-time visibility
 * - Alerts enable automated incident detection
 *
 * ONE LINER:
 * "Observability: See what chaos reveals about your system."
 */

export { MetricsCollector, ChaosLogger, ChaosTracer, CHAOS_METRICS, CHAOS_ALERT_RULES };
