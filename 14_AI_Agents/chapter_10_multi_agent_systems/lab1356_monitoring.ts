/**
 * Lab 1356: Multi-Agent System Monitoring
 *
 * CONCEPT:
 * Monitoring provides visibility into multi-agent system health,
 * performance, and behavior. Comprehensive monitoring enables
 * proactive issue detection and system optimization.
 *
 * BULLET POINTS:
 * - Agent health monitoring
 * - Performance metrics collection
 * - Distributed tracing
 * - Alerting and notifications
 * - Dashboard visualization
 *
 * EXAMPLES:
 * - Monitor agent heartbeats
 * - Track test execution metrics
 * - Alert on failures
 */

// ============================================
// 1. Monitoring Types
// ============================================

interface AgentHealthStatus {
  agentId: string;
  status: 'healthy' | 'degraded' | 'unhealthy' | 'unknown';
  lastHeartbeat: Date;
  uptime: number;
  checks: HealthCheck[];
}

interface HealthCheck {
  name: string;
  status: 'pass' | 'fail' | 'warn';
  message?: string;
  timestamp: Date;
}

interface MetricPoint {
  name: string;
  value: number;
  timestamp: Date;
  tags: Record<string, string>;
}

interface Span {
  traceId: string;
  spanId: string;
  parentSpanId?: string;
  operationName: string;
  agentId: string;
  startTime: Date;
  endTime?: Date;
  status: 'running' | 'completed' | 'failed';
  tags: Record<string, string>;
  logs: SpanLog[];
}

interface SpanLog {
  timestamp: Date;
  level: 'debug' | 'info' | 'warn' | 'error';
  message: string;
}

interface Alert {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  title: string;
  message: string;
  source: string;
  timestamp: Date;
  acknowledged: boolean;
  resolvedAt?: Date;
}

// ============================================
// 2. Health Monitor
// ============================================

class HealthMonitor {
  private agents: Map<string, AgentHealthStatus> = new Map();
  private heartbeatTimeout = 30000; // 30 seconds
  private checkInterval: NodeJS.Timeout | null = null;

  registerAgent(agentId: string): void {
    this.agents.set(agentId, {
      agentId,
      status: 'unknown',
      lastHeartbeat: new Date(),
      uptime: 0,
      checks: [],
    });
  }

  recordHeartbeat(agentId: string): void {
    const agent = this.agents.get(agentId);
    if (agent) {
      agent.lastHeartbeat = new Date();
      agent.status = 'healthy';
    }
  }

  recordHealthCheck(agentId: string, check: HealthCheck): void {
    const agent = this.agents.get(agentId);
    if (agent) {
      // Update or add check
      const existingIndex = agent.checks.findIndex(c => c.name === check.name);
      if (existingIndex >= 0) {
        agent.checks[existingIndex] = check;
      } else {
        agent.checks.push(check);
      }

      // Update overall status
      agent.status = this.calculateOverallStatus(agent.checks);
    }
  }

  private calculateOverallStatus(checks: HealthCheck[]): AgentHealthStatus['status'] {
    if (checks.length === 0) return 'unknown';

    const hasFailure = checks.some(c => c.status === 'fail');
    const hasWarning = checks.some(c => c.status === 'warn');

    if (hasFailure) return 'unhealthy';
    if (hasWarning) return 'degraded';
    return 'healthy';
  }

  startMonitoring(intervalMs = 10000): void {
    this.checkInterval = setInterval(() => {
      this.checkAgentHealth();
    }, intervalMs);
  }

  stopMonitoring(): void {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
  }

  private checkAgentHealth(): void {
    const now = Date.now();

    for (const agent of this.agents.values()) {
      const timeSinceHeartbeat = now - agent.lastHeartbeat.getTime();

      if (timeSinceHeartbeat > this.heartbeatTimeout) {
        agent.status = 'unhealthy';
        console.log(`⚠️ Agent ${agent.agentId} missed heartbeat`);
      }
    }
  }

  getAgentHealth(agentId: string): AgentHealthStatus | null {
    return this.agents.get(agentId) || null;
  }

  getAllHealth(): AgentHealthStatus[] {
    return Array.from(this.agents.values());
  }

  getUnhealthyAgents(): AgentHealthStatus[] {
    return Array.from(this.agents.values()).filter(a =>
      a.status === 'unhealthy' || a.status === 'degraded'
    );
  }
}

// ============================================
// 3. Metrics Collector
// ============================================

class MetricsCollector {
  private metrics: MetricPoint[] = [];
  private aggregations: Map<string, AggregatedMetric> = new Map();
  private retentionPeriod = 3600000; // 1 hour

  record(name: string, value: number, tags: Record<string, string> = {}): void {
    const point: MetricPoint = {
      name,
      value,
      timestamp: new Date(),
      tags,
    };

    this.metrics.push(point);
    this.updateAggregation(point);
    this.cleanup();
  }

  private updateAggregation(point: MetricPoint): void {
    const key = `${point.name}:${JSON.stringify(point.tags)}`;
    const existing = this.aggregations.get(key);

    if (existing) {
      existing.count++;
      existing.sum += point.value;
      existing.min = Math.min(existing.min, point.value);
      existing.max = Math.max(existing.max, point.value);
      existing.last = point.value;
    } else {
      this.aggregations.set(key, {
        name: point.name,
        tags: point.tags,
        count: 1,
        sum: point.value,
        min: point.value,
        max: point.value,
        last: point.value,
      });
    }
  }

  private cleanup(): void {
    const cutoff = Date.now() - this.retentionPeriod;
    this.metrics = this.metrics.filter(m => m.timestamp.getTime() > cutoff);
  }

  getMetric(name: string, tags?: Record<string, string>): MetricPoint[] {
    return this.metrics.filter(m => {
      if (m.name !== name) return false;
      if (tags) {
        return Object.entries(tags).every(([k, v]) => m.tags[k] === v);
      }
      return true;
    });
  }

  getAggregation(name: string, tags?: Record<string, string>): AggregatedMetric | null {
    const key = `${name}:${JSON.stringify(tags || {})}`;
    return this.aggregations.get(key) || null;
  }

  getRate(name: string, windowMs = 60000): number {
    const cutoff = Date.now() - windowMs;
    const recentMetrics = this.metrics.filter(m =>
      m.name === name && m.timestamp.getTime() > cutoff
    );

    if (recentMetrics.length < 2) return 0;

    const sum = recentMetrics.reduce((s, m) => s + m.value, 0);
    return sum / (windowMs / 1000); // per second
  }

  getPercentile(name: string, percentile: number): number {
    const values = this.metrics
      .filter(m => m.name === name)
      .map(m => m.value)
      .sort((a, b) => a - b);

    if (values.length === 0) return 0;

    const index = Math.ceil((percentile / 100) * values.length) - 1;
    return values[Math.max(0, index)];
  }
}

interface AggregatedMetric {
  name: string;
  tags: Record<string, string>;
  count: number;
  sum: number;
  min: number;
  max: number;
  last: number;
}

// ============================================
// 4. Distributed Tracer
// ============================================

class DistributedTracer {
  private traces: Map<string, Span[]> = new Map();
  private activeSpans: Map<string, Span> = new Map();

  startTrace(operationName: string, agentId: string): Span {
    const traceId = this.generateId();
    const span = this.startSpan(traceId, operationName, agentId);
    return span;
  }

  startSpan(traceId: string, operationName: string, agentId: string, parentSpanId?: string): Span {
    const span: Span = {
      traceId,
      spanId: this.generateId(),
      parentSpanId,
      operationName,
      agentId,
      startTime: new Date(),
      status: 'running',
      tags: {},
      logs: [],
    };

    this.activeSpans.set(span.spanId, span);

    if (!this.traces.has(traceId)) {
      this.traces.set(traceId, []);
    }
    this.traces.get(traceId)!.push(span);

    return span;
  }

  endSpan(spanId: string, status: 'completed' | 'failed' = 'completed'): void {
    const span = this.activeSpans.get(spanId);
    if (span) {
      span.endTime = new Date();
      span.status = status;
      this.activeSpans.delete(spanId);
    }
  }

  addTag(spanId: string, key: string, value: string): void {
    const span = this.activeSpans.get(spanId);
    if (span) {
      span.tags[key] = value;
    }
  }

  log(spanId: string, level: SpanLog['level'], message: string): void {
    const span = this.activeSpans.get(spanId);
    if (span) {
      span.logs.push({
        timestamp: new Date(),
        level,
        message,
      });
    }
  }

  getTrace(traceId: string): Span[] {
    return this.traces.get(traceId) || [];
  }

  getSpanTree(traceId: string): SpanNode | null {
    const spans = this.traces.get(traceId);
    if (!spans || spans.length === 0) return null;

    // Find root span
    const root = spans.find(s => !s.parentSpanId);
    if (!root) return null;

    return this.buildTree(root, spans);
  }

  private buildTree(span: Span, allSpans: Span[]): SpanNode {
    const children = allSpans
      .filter(s => s.parentSpanId === span.spanId)
      .map(s => this.buildTree(s, allSpans));

    return {
      span,
      children,
      duration: span.endTime
        ? span.endTime.getTime() - span.startTime.getTime()
        : Date.now() - span.startTime.getTime(),
    };
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substring(2, 10)}`;
  }
}

interface SpanNode {
  span: Span;
  children: SpanNode[];
  duration: number;
}

// ============================================
// 5. Alert Manager
// ============================================

type AlertHandler = (alert: Alert) => void;

class AlertManager {
  private alerts: Alert[] = [];
  private rules: AlertRule[] = [];
  private handlers: AlertHandler[] = [];

  addRule(rule: AlertRule): void {
    this.rules.push(rule);
  }

  addHandler(handler: AlertHandler): void {
    this.handlers.push(handler);
  }

  evaluate(metrics: MetricsCollector, health: HealthMonitor): void {
    for (const rule of this.rules) {
      const shouldAlert = rule.condition(metrics, health);

      if (shouldAlert) {
        const existingAlert = this.alerts.find(a =>
          a.source === rule.name && !a.resolvedAt
        );

        if (!existingAlert) {
          this.createAlert(rule);
        }
      } else {
        // Resolve existing alert
        const existingAlert = this.alerts.find(a =>
          a.source === rule.name && !a.resolvedAt
        );

        if (existingAlert) {
          existingAlert.resolvedAt = new Date();
        }
      }
    }
  }

  private createAlert(rule: AlertRule): void {
    const alert: Alert = {
      id: `ALERT-${Date.now()}`,
      severity: rule.severity,
      title: rule.name,
      message: rule.message,
      source: rule.name,
      timestamp: new Date(),
      acknowledged: false,
    };

    this.alerts.push(alert);

    // Notify handlers
    for (const handler of this.handlers) {
      handler(alert);
    }

    console.log(`🚨 Alert: [${alert.severity}] ${alert.title}`);
  }

  acknowledgeAlert(alertId: string): void {
    const alert = this.alerts.find(a => a.id === alertId);
    if (alert) {
      alert.acknowledged = true;
    }
  }

  getActiveAlerts(): Alert[] {
    return this.alerts.filter(a => !a.resolvedAt);
  }

  getAlertHistory(): Alert[] {
    return [...this.alerts];
  }
}

interface AlertRule {
  name: string;
  severity: Alert['severity'];
  message: string;
  condition: (metrics: MetricsCollector, health: HealthMonitor) => boolean;
}

// ============================================
// 6. Dashboard
// ============================================

class MonitoringDashboard {
  constructor(
    private health: HealthMonitor,
    private metrics: MetricsCollector,
    private tracer: DistributedTracer,
    private alerts: AlertManager
  ) {}

  generateReport(): DashboardReport {
    const allHealth = this.health.getAllHealth();
    const activeAlerts = this.alerts.getActiveAlerts();

    return {
      timestamp: new Date(),
      summary: {
        totalAgents: allHealth.length,
        healthyAgents: allHealth.filter(a => a.status === 'healthy').length,
        unhealthyAgents: allHealth.filter(a => a.status === 'unhealthy').length,
        activeAlerts: activeAlerts.length,
        criticalAlerts: activeAlerts.filter(a => a.severity === 'critical').length,
      },
      agents: allHealth.map(a => ({
        id: a.agentId,
        status: a.status,
        uptime: a.uptime,
        lastHeartbeat: a.lastHeartbeat,
      })),
      metrics: {
        tasksPerSecond: this.metrics.getRate('tasks_completed'),
        avgDuration: this.metrics.getAggregation('task_duration')?.sum /
          (this.metrics.getAggregation('task_duration')?.count || 1) || 0,
        p95Duration: this.metrics.getPercentile('task_duration', 95),
        errorRate: this.calculateErrorRate(),
      },
      alerts: activeAlerts,
    };
  }

  private calculateErrorRate(): number {
    const total = this.metrics.getAggregation('tasks_completed')?.count || 0;
    const errors = this.metrics.getAggregation('tasks_failed')?.count || 0;

    if (total === 0) return 0;
    return errors / total;
  }

  printReport(): void {
    const report = this.generateReport();

    console.log('\n' + '='.repeat(50));
    console.log('📊 MONITORING DASHBOARD');
    console.log('='.repeat(50));

    console.log('\n📈 Summary:');
    console.log(`   Agents: ${report.summary.healthyAgents}/${report.summary.totalAgents} healthy`);
    console.log(`   Alerts: ${report.summary.activeAlerts} active (${report.summary.criticalAlerts} critical)`);

    console.log('\n⚡ Performance:');
    console.log(`   Throughput: ${report.metrics.tasksPerSecond.toFixed(2)} tasks/sec`);
    console.log(`   Avg Duration: ${report.metrics.avgDuration.toFixed(0)}ms`);
    console.log(`   P95 Duration: ${report.metrics.p95Duration.toFixed(0)}ms`);
    console.log(`   Error Rate: ${(report.metrics.errorRate * 100).toFixed(2)}%`);

    if (report.alerts.length > 0) {
      console.log('\n🚨 Active Alerts:');
      for (const alert of report.alerts) {
        console.log(`   [${alert.severity}] ${alert.title}`);
      }
    }
  }
}

interface DashboardReport {
  timestamp: Date;
  summary: {
    totalAgents: number;
    healthyAgents: number;
    unhealthyAgents: number;
    activeAlerts: number;
    criticalAlerts: number;
  };
  agents: { id: string; status: string; uptime: number; lastHeartbeat: Date }[];
  metrics: {
    tasksPerSecond: number;
    avgDuration: number;
    p95Duration: number;
    errorRate: number;
  };
  alerts: Alert[];
}

// ============================================
// 7. Example Usage
// ============================================

async function exampleMonitoring() {
  console.log('='.repeat(50));
  console.log('👁️ MULTI-AGENT MONITORING');
  console.log('='.repeat(50));

  // Create monitoring components
  const health = new HealthMonitor();
  const metrics = new MetricsCollector();
  const tracer = new DistributedTracer();
  const alerts = new AlertManager();

  // Register agents
  health.registerAgent('agent-1');
  health.registerAgent('agent-2');
  health.registerAgent('agent-3');

  // Record heartbeats
  health.recordHeartbeat('agent-1');
  health.recordHeartbeat('agent-2');
  // agent-3 misses heartbeat

  // Record health checks
  health.recordHealthCheck('agent-1', { name: 'memory', status: 'pass', timestamp: new Date() });
  health.recordHealthCheck('agent-2', { name: 'memory', status: 'warn', message: 'High usage', timestamp: new Date() });

  // Record metrics
  for (let i = 0; i < 100; i++) {
    metrics.record('tasks_completed', 1, { agent: `agent-${(i % 3) + 1}` });
    metrics.record('task_duration', 100 + Math.random() * 200, { agent: `agent-${(i % 3) + 1}` });
  }
  metrics.record('tasks_failed', 5, {});

  // Create trace
  const trace = tracer.startTrace('test_execution', 'agent-1');
  tracer.addTag(trace.spanId, 'test_suite', 'smoke');

  const childSpan = tracer.startSpan(trace.traceId, 'run_test', 'agent-1', trace.spanId);
  tracer.log(childSpan.spanId, 'info', 'Starting test');
  tracer.endSpan(childSpan.spanId, 'completed');
  tracer.endSpan(trace.spanId, 'completed');

  // Setup alerts
  alerts.addRule({
    name: 'High Error Rate',
    severity: 'critical',
    message: 'Error rate exceeds 10%',
    condition: (m) => {
      const total = m.getAggregation('tasks_completed')?.count || 0;
      const errors = m.getAggregation('tasks_failed')?.count || 0;
      return total > 0 && (errors / total) > 0.1;
    },
  });

  alerts.addRule({
    name: 'Unhealthy Agents',
    severity: 'warning',
    message: 'One or more agents are unhealthy',
    condition: (_, h) => h.getUnhealthyAgents().length > 0,
  });

  alerts.addHandler(alert => {
    console.log(`📧 Alert notification: ${alert.title}`);
  });

  // Evaluate alerts
  alerts.evaluate(metrics, health);

  // Generate dashboard
  const dashboard = new MonitoringDashboard(health, metrics, tracer, alerts);
  dashboard.printReport();

  // Show trace
  console.log('\n🔍 Trace Tree:');
  const tree = tracer.getSpanTree(trace.traceId);
  if (tree) {
    console.log(`   ${tree.span.operationName} (${tree.duration}ms)`);
    for (const child of tree.children) {
      console.log(`   └─ ${child.span.operationName} (${child.duration}ms)`);
    }
  }
}

/**
 * EXERCISE:
 * 1. Add metric exporters (Prometheus, StatsD)
 * 2. Implement log aggregation
 * 3. Create custom dashboards
 * 4. Add anomaly detection
 * 5. Implement SLA tracking
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you handle high-cardinality metrics?
 * A1: Use sampling, pre-aggregation, and limit
 *     tag combinations. Store raw data in time-series
 *     databases optimized for this use case.
 *
 * Q2: How do you correlate logs across agents?
 * A2: Use trace IDs and span IDs in all log entries,
 *     implement structured logging, and use
 *     centralized log aggregation.
 */

/**
 * LEARNING:
 * - Health checks detect agent issues
 * - Metrics enable performance analysis
 * - Tracing shows request flow
 * - Alerts enable proactive response
 *
 * ONE LINER:
 * "Monitoring: Eyes on every agent, always."
 */

export { HealthMonitor, MetricsCollector, DistributedTracer, AlertManager, MonitoringDashboard };
