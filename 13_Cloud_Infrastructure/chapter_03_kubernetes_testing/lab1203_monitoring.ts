/**
 * Lab 1203: Kubernetes Monitoring for Test Infrastructure
 *
 * CONCEPT:
 * Monitoring test infrastructure in Kubernetes involves collecting metrics,
 * logs, and traces. Prometheus, Grafana, and Loki form the standard
 * observability stack for K8s test environments.
 *
 * BULLET POINTS:
 * - Prometheus for metrics
 * - Grafana for visualization
 * - Loki for logs
 * - Custom test metrics
 * - Alerting on test failures
 *
 * EXAMPLES:
 * - Test execution dashboards
 * - Resource usage monitoring
 * - Alert on test failures
 */

// ============================================
// 1. Prometheus Metrics
// ============================================

const PROMETHEUS_SERVICEMONITOR_YAML = `
# ServiceMonitor for test runner metrics
apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: playwright-runner-metrics
  namespace: test-automation
  labels:
    release: prometheus
spec:
  selector:
    matchLabels:
      app: playwright-runner
  endpoints:
    - port: metrics
      interval: 30s
      path: /metrics
`;

// Custom metrics for test automation
interface TestMetrics {
  testsTotal: number;
  testsPassed: number;
  testsFailed: number;
  testsSkipped: number;
  testDurationSeconds: number;
  testQueueLength: number;
  activeRunners: number;
}

// ============================================
// 2. Grafana Dashboard
// ============================================

const GRAFANA_DASHBOARD_JSON = {
  title: 'Playwright Test Dashboard',
  panels: [
    {
      title: 'Test Results',
      type: 'stat',
      targets: [
        { expr: 'sum(playwright_tests_total{status="passed"})' },
        { expr: 'sum(playwright_tests_total{status="failed"})' },
      ],
    },
    {
      title: 'Test Duration',
      type: 'graph',
      targets: [
        { expr: 'histogram_quantile(0.95, playwright_test_duration_seconds_bucket)' },
      ],
    },
    {
      title: 'Active Runners',
      type: 'gauge',
      targets: [
        { expr: 'count(kube_pod_status_phase{namespace="test-automation",phase="Running"})' },
      ],
    },
    {
      title: 'Resource Usage',
      type: 'graph',
      targets: [
        { expr: 'sum(container_memory_usage_bytes{namespace="test-automation"})' },
        { expr: 'sum(container_cpu_usage_seconds_total{namespace="test-automation"})' },
      ],
    },
  ],
};

// ============================================
// 3. Prometheus Alert Rules
// ============================================

const PROMETHEUS_ALERTS_YAML = `
# PrometheusRule for test alerts
apiVersion: monitoring.coreos.com/v1
kind: PrometheusRule
metadata:
  name: playwright-test-alerts
  namespace: test-automation
spec:
  groups:
    - name: playwright-tests
      rules:
        # Alert on high failure rate
        - alert: HighTestFailureRate
          expr: |
            sum(rate(playwright_tests_total{status="failed"}[5m])) /
            sum(rate(playwright_tests_total[5m])) > 0.1
          for: 5m
          labels:
            severity: warning
          annotations:
            summary: "High test failure rate detected"
            description: "Test failure rate is above 10% for 5 minutes"

        # Alert on test queue backup
        - alert: TestQueueBackup
          expr: playwright_test_queue_length > 100
          for: 10m
          labels:
            severity: warning
          annotations:
            summary: "Test queue is backing up"
            description: "More than 100 tests waiting in queue"

        # Alert on runner pod failures
        - alert: TestRunnerPodFailure
          expr: |
            kube_pod_status_phase{namespace="test-automation",phase="Failed"} > 0
          for: 2m
          labels:
            severity: critical
          annotations:
            summary: "Test runner pod failed"
`;

// ============================================
// 4. Monitoring Manager
// ============================================

class MonitoringManager {
  private namespace: string;

  constructor(namespace: string = 'test-automation') {
    this.namespace = namespace;
  }

  // Get pod metrics
  getPodMetricsCommand(): string {
    return `kubectl top pods -n ${this.namespace}`;
  }

  // Get pod logs
  getPodLogsCommand(podName: string, tail: number = 100): string {
    return `kubectl logs ${podName} -n ${this.namespace} --tail=${tail}`;
  }

  // Stream pod logs
  streamLogsCommand(labelSelector: string): string {
    return `kubectl logs -l ${labelSelector} -n ${this.namespace} -f`;
  }

  // Get events
  getEventsCommand(): string {
    return `kubectl get events -n ${this.namespace} --sort-by='.lastTimestamp'`;
  }

  // Port-forward to Grafana
  portForwardGrafanaCommand(): string {
    return `kubectl port-forward svc/grafana 3000:80 -n monitoring`;
  }

  // Query Prometheus
  queryPrometheusCommand(query: string): string {
    return `curl -s "http://prometheus:9090/api/v1/query?query=${encodeURIComponent(query)}"`;
  }
}

// ============================================
// 5. Custom Metrics Exporter
// ============================================

const METRICS_EXPORTER_CODE = `
// metrics-exporter.ts - Custom Prometheus metrics
import { Registry, Counter, Histogram, Gauge } from 'prom-client';

const register = new Registry();

// Test counters
const testsTotal = new Counter({
  name: 'playwright_tests_total',
  help: 'Total number of tests executed',
  labelNames: ['status', 'browser', 'suite'],
  registers: [register],
});

// Test duration histogram
const testDuration = new Histogram({
  name: 'playwright_test_duration_seconds',
  help: 'Test execution duration in seconds',
  labelNames: ['browser', 'suite'],
  buckets: [1, 5, 10, 30, 60, 120, 300],
  registers: [register],
});

// Queue length gauge
const queueLength = new Gauge({
  name: 'playwright_test_queue_length',
  help: 'Number of tests waiting in queue',
  registers: [register],
});

// Export metrics endpoint
export function getMetrics(): Promise<string> {
  return register.metrics();
}
`;

// ============================================
// 6. Example Usage
// ============================================

function exampleMonitoring(): void {
  console.log('='.repeat(50));
  console.log('📊 KUBERNETES MONITORING');
  console.log('='.repeat(50));

  // Monitoring stack
  console.log('\n1️⃣ Observability Stack:\n');
  console.log('   Prometheus: Metrics collection');
  console.log('   Grafana: Visualization');
  console.log('   Loki: Log aggregation');
  console.log('   Alertmanager: Alerting');

  // Commands
  console.log('\n2️⃣ Monitoring Commands:\n');
  const manager = new MonitoringManager();
  console.log(`   Pod metrics: ${manager.getPodMetricsCommand()}`);
  console.log(`   Pod logs: ${manager.getPodLogsCommand('playwright-runner-xxx')}`);
  console.log(`   Events: ${manager.getEventsCommand()}`);

  // Dashboard panels
  console.log('\n3️⃣ Dashboard Panels:\n');
  GRAFANA_DASHBOARD_JSON.panels.forEach(panel => {
    console.log(`   ${panel.title} (${panel.type})`);
  });

  // Alerts
  console.log('\n4️⃣ Alert Rules:\n');
  console.log('   • HighTestFailureRate (>10% failures)');
  console.log('   • TestQueueBackup (>100 queued)');
  console.log('   • TestRunnerPodFailure');
}

// Run example
exampleMonitoring();

/**
 * EXERCISE:
 * 1. Deploy Prometheus and Grafana
 * 2. Create custom test metrics
 * 3. Build Grafana dashboard
 * 4. Configure alert rules
 * 5. Set up log aggregation
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you expose custom metrics from test runners?
 * A1: Use prom-client library to create metrics.
 *     Expose /metrics endpoint in your application.
 *     Configure ServiceMonitor to scrape metrics.
 *
 * Q2: How do you alert on test failures?
 * A2: Create PrometheusRule with failure rate expression.
 *     Configure Alertmanager for notifications.
 *     Integrate with Slack, PagerDuty, etc.
 */

/**
 * LEARNING:
 * - Prometheus collects metrics from K8s
 * - Grafana visualizes metrics and logs
 * - Custom metrics enable test-specific monitoring
 * - Alerts enable proactive issue detection
 *
 * ONE LINER:
 * "Monitoring: See your tests, understand your infrastructure."
 */

export { MonitoringManager, GRAFANA_DASHBOARD_JSON, PROMETHEUS_ALERTS_YAML };
