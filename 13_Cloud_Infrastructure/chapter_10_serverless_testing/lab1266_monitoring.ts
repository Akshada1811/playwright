/**
 * Lab 1266: Serverless Monitoring and Observability
 *
 * CONCEPT:
 * Monitoring serverless applications requires tracking invocations,
 * errors, duration, cold starts, and costs. CloudWatch, X-Ray,
 * and third-party tools provide observability.
 *
 * BULLET POINTS:
 * - CloudWatch metrics and logs
 * - X-Ray distributed tracing
 * - Custom metrics
 * - Alerting and dashboards
 * - Cost monitoring
 *
 * EXAMPLES:
 * - Lambda metrics dashboard
 * - Error rate alerting
 * - Performance tracking
 */

// ============================================
// 1. Serverless Metrics
// ============================================

interface LambdaMetrics {
  functionName: string;
  invocations: number;
  errors: number;
  duration: { avg: number; p95: number; max: number };
  throttles: number;
  concurrentExecutions: number;
  coldStarts: number;
}

interface CostMetrics {
  functionName: string;
  invocations: number;
  gbSeconds: number;
  estimatedCost: number;
}

// ============================================
// 2. Serverless Monitor
// ============================================

class ServerlessMonitor {
  private metrics: Map<string, LambdaMetrics> = new Map();
  private invocationLog: { functionName: string; duration: number; error: boolean; coldStart: boolean; timestamp: Date }[] = [];

  // Record invocation
  recordInvocation(
    functionName: string,
    duration: number,
    error: boolean = false,
    coldStart: boolean = false
  ): void {
    this.invocationLog.push({
      functionName,
      duration,
      error,
      coldStart,
      timestamp: new Date(),
    });
  }

  // Calculate metrics for function
  calculateMetrics(functionName: string): LambdaMetrics {
    const invocations = this.invocationLog.filter(i => i.functionName === functionName);
    const durations = invocations.map(i => i.duration).sort((a, b) => a - b);
    const errors = invocations.filter(i => i.error).length;
    const coldStarts = invocations.filter(i => i.coldStart).length;

    const avg = durations.length ? durations.reduce((a, b) => a + b, 0) / durations.length : 0;
    const p95Index = Math.floor(durations.length * 0.95);
    const p95 = durations[p95Index] || 0;
    const max = durations[durations.length - 1] || 0;

    const metrics: LambdaMetrics = {
      functionName,
      invocations: invocations.length,
      errors,
      duration: { avg, p95, max },
      throttles: 0,
      concurrentExecutions: Math.floor(Math.random() * 10) + 1,
      coldStarts,
    };

    this.metrics.set(functionName, metrics);
    return metrics;
  }

  // Calculate cost
  calculateCost(functionName: string, memoryMB: number = 128): CostMetrics {
    const invocations = this.invocationLog.filter(i => i.functionName === functionName);
    const totalDurationMs = invocations.reduce((sum, i) => sum + i.duration, 0);
    const gbSeconds = (memoryMB / 1024) * (totalDurationMs / 1000);

    // AWS Lambda pricing (approximate)
    const pricePerGbSecond = 0.0000166667;
    const pricePerRequest = 0.0000002;
    const estimatedCost = (gbSeconds * pricePerGbSecond) + (invocations.length * pricePerRequest);

    return {
      functionName,
      invocations: invocations.length,
      gbSeconds,
      estimatedCost,
    };
  }

  // Check alerts
  checkAlerts(functionName: string, thresholds: {
    errorRatePercent?: number;
    p95DurationMs?: number;
    coldStartPercent?: number;
  }): { alerts: string[]; healthy: boolean } {
    const metrics = this.calculateMetrics(functionName);
    const alerts: string[] = [];

    const errorRate = metrics.invocations > 0 ? (metrics.errors / metrics.invocations) * 100 : 0;
    const coldStartRate = metrics.invocations > 0 ? (metrics.coldStarts / metrics.invocations) * 100 : 0;

    if (thresholds.errorRatePercent && errorRate > thresholds.errorRatePercent) {
      alerts.push(`Error rate ${errorRate.toFixed(1)}% exceeds ${thresholds.errorRatePercent}%`);
    }

    if (thresholds.p95DurationMs && metrics.duration.p95 > thresholds.p95DurationMs) {
      alerts.push(`P95 duration ${metrics.duration.p95}ms exceeds ${thresholds.p95DurationMs}ms`);
    }

    if (thresholds.coldStartPercent && coldStartRate > thresholds.coldStartPercent) {
      alerts.push(`Cold start rate ${coldStartRate.toFixed(1)}% exceeds ${thresholds.coldStartPercent}%`);
    }

    return { alerts, healthy: alerts.length === 0 };
  }

  // Generate dashboard data
  generateDashboard(functionName: string): string {
    const metrics = this.calculateMetrics(functionName);
    const cost = this.calculateCost(functionName);

    let dashboard = '\n' + '═'.repeat(50) + '\n';
    dashboard += `📊 ${functionName} Dashboard\n`;
    dashboard += '═'.repeat(50) + '\n\n';

    dashboard += '📈 Invocations\n';
    dashboard += `   Total: ${metrics.invocations}\n`;
    dashboard += `   Errors: ${metrics.errors} (${((metrics.errors / metrics.invocations) * 100 || 0).toFixed(1)}%)\n`;
    dashboard += `   Cold Starts: ${metrics.coldStarts}\n\n`;

    dashboard += '⏱️ Duration\n';
    dashboard += `   Avg: ${metrics.duration.avg.toFixed(0)}ms\n`;
    dashboard += `   P95: ${metrics.duration.p95.toFixed(0)}ms\n`;
    dashboard += `   Max: ${metrics.duration.max.toFixed(0)}ms\n\n`;

    dashboard += '💰 Cost\n';
    dashboard += `   GB-Seconds: ${cost.gbSeconds.toFixed(4)}\n`;
    dashboard += `   Estimated: $${cost.estimatedCost.toFixed(6)}\n`;

    return dashboard;
  }
}

// ============================================
// 3. Example Usage
// ============================================

function exampleServerlessMonitoring(): void {
  console.log('='.repeat(50));
  console.log('📊 SERVERLESS MONITORING');
  console.log('='.repeat(50));

  const monitor = new ServerlessMonitor();

  // Simulate invocations
  console.log('\n1️⃣ Recording Invocations:\n');
  const functions = ['user-api', 'order-processor'];

  for (let i = 0; i < 20; i++) {
    const fn = functions[i % 2];
    const duration = Math.floor(Math.random() * 200) + 50;
    const error = Math.random() < 0.1;
    const coldStart = i < 2;

    monitor.recordInvocation(fn, duration, error, coldStart);
  }
  console.log('   Recorded 20 invocations');

  // Show dashboard
  console.log(monitor.generateDashboard('user-api'));

  // Check alerts
  console.log('2️⃣ Alert Check:\n');
  const alertResult = monitor.checkAlerts('user-api', {
    errorRatePercent: 5,
    p95DurationMs: 500,
    coldStartPercent: 20,
  });

  if (alertResult.healthy) {
    console.log('   ✅ All metrics within thresholds');
  } else {
    alertResult.alerts.forEach(alert => console.log(`   ⚠️ ${alert}`));
  }
}

// Run example
exampleServerlessMonitoring();

/**
 * EXERCISE:
 * 1. Set up CloudWatch dashboards
 * 2. Configure error rate alerts
 * 3. Implement custom metrics
 * 4. Set up X-Ray tracing
 * 5. Monitor costs
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What metrics should you monitor for Lambda?
 * A1: Invocations, errors, duration (avg, p95, max), throttles,
 *     concurrent executions, cold starts, and cost.
 *
 * Q2: How do you set up alerting for serverless?
 * A2: Use CloudWatch Alarms on metrics like error rate > 1%,
 *     p95 duration > threshold, throttles > 0.
 */

/**
 * LEARNING:
 * - Monitor invocations, errors, and duration
 * - Track cold starts and their impact
 * - Set up alerts for anomalies
 * - Monitor costs to avoid surprises
 *
 * ONE LINER:
 * "Serverless monitoring: See the invisible."
 */

export { ServerlessMonitor };
