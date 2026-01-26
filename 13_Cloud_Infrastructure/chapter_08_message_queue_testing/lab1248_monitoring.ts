/**
 * Lab 1248: Message Queue Monitoring
 *
 * CONCEPT:
 * Monitoring message queues ensures healthy message flow, detects
 * backlogs, and alerts on failures. Testing monitoring verifies
 * metrics are accurate and alerts trigger correctly.
 *
 * BULLET POINTS:
 * - Queue depth monitoring
 * - Consumer lag tracking
 * - Throughput metrics
 * - Error rate monitoring
 * - Alert configuration
 *
 * EXAMPLES:
 * - Queue health dashboard
 * - Consumer lag alerts
 * - Throughput trending
 */

// ============================================
// 1. Queue Metrics
// ============================================

interface QueueMetrics {
  queueName: string;
  timestamp: Date;
  messagesAvailable: number;
  messagesInFlight: number;
  messagesDelayed: number;
  oldestMessageAge: number; // seconds
  publishRate: number; // messages/second
  consumeRate: number; // messages/second
  errorRate: number; // errors/second
}

interface ConsumerMetrics {
  consumerId: string;
  queueName: string;
  messagesProcessed: number;
  messagesErrored: number;
  avgProcessingTime: number; // ms
  lastHeartbeat: Date;
}

// ============================================
// 2. Queue Monitor
// ============================================

class QueueMonitor {
  private metrics: QueueMetrics[] = [];
  private consumerMetrics: Map<string, ConsumerMetrics> = new Map();
  private alerts: { name: string; triggered: boolean; value: number }[] = [];

  // Record queue metrics
  recordMetrics(metrics: QueueMetrics): void {
    this.metrics.push(metrics);
    console.log(`📊 Recorded metrics for ${metrics.queueName}`);

    // Check alert conditions
    this.checkAlerts(metrics);
  }

  // Record consumer metrics
  recordConsumerMetrics(metrics: ConsumerMetrics): void {
    this.consumerMetrics.set(metrics.consumerId, metrics);
  }

  // Check alert conditions
  private checkAlerts(metrics: QueueMetrics): void {
    // High queue depth
    if (metrics.messagesAvailable > 1000) {
      this.triggerAlert('High Queue Depth', metrics.messagesAvailable);
    }

    // Old messages
    if (metrics.oldestMessageAge > 300) { // 5 minutes
      this.triggerAlert('Old Messages', metrics.oldestMessageAge);
    }

    // High error rate
    if (metrics.errorRate > 0.1) { // 10%
      this.triggerAlert('High Error Rate', metrics.errorRate);
    }

    // Consumer lag (publish > consume)
    if (metrics.publishRate > metrics.consumeRate * 1.5) {
      this.triggerAlert('Consumer Lag', metrics.publishRate - metrics.consumeRate);
    }
  }

  // Trigger alert
  private triggerAlert(name: string, value: number): void {
    console.log(`🚨 ALERT: ${name} (value: ${value})`);
    this.alerts.push({ name, triggered: true, value });
  }

  // Get current queue health
  getQueueHealth(queueName: string): 'healthy' | 'warning' | 'critical' {
    const latest = this.metrics
      .filter(m => m.queueName === queueName)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())[0];

    if (!latest) return 'healthy';

    if (latest.messagesAvailable > 5000 || latest.errorRate > 0.2) {
      return 'critical';
    }
    if (latest.messagesAvailable > 1000 || latest.errorRate > 0.05) {
      return 'warning';
    }
    return 'healthy';
  }

  // Get consumer health
  getConsumerHealth(consumerId: string): 'healthy' | 'unhealthy' | 'dead' {
    const metrics = this.consumerMetrics.get(consumerId);
    if (!metrics) return 'dead';

    const timeSinceHeartbeat = Date.now() - metrics.lastHeartbeat.getTime();
    if (timeSinceHeartbeat > 60000) return 'dead'; // 1 minute
    if (timeSinceHeartbeat > 30000) return 'unhealthy';
    return 'healthy';
  }

  // Get alerts
  getAlerts(): { name: string; triggered: boolean; value: number }[] {
    return [...this.alerts];
  }

  // Generate health report
  generateReport(): string {
    let report = '\n' + '='.repeat(50) + '\n';
    report += '📊 QUEUE MONITORING REPORT\n';
    report += '='.repeat(50) + '\n\n';

    // Latest metrics per queue
    const queues = new Set(this.metrics.map(m => m.queueName));
    for (const queue of queues) {
      const latest = this.metrics
        .filter(m => m.queueName === queue)
        .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())[0];

      const health = this.getQueueHealth(queue);
      const icon = health === 'healthy' ? '✅' : health === 'warning' ? '⚠️' : '❌';

      report += `${icon} ${queue} [${health}]\n`;
      report += `   Messages: ${latest.messagesAvailable} available, ${latest.messagesInFlight} in-flight\n`;
      report += `   Rates: ${latest.publishRate}/s in, ${latest.consumeRate}/s out\n\n`;
    }

    // Alerts
    if (this.alerts.length > 0) {
      report += 'ALERTS:\n';
      this.alerts.forEach(alert => {
        report += `   🚨 ${alert.name}: ${alert.value}\n`;
      });
    }

    return report;
  }
}

// ============================================
// 3. Monitoring Dashboard Metrics
// ============================================

interface DashboardMetric {
  name: string;
  query: string;
  alertThreshold: number;
  unit: string;
}

const MQ_DASHBOARD_METRICS: DashboardMetric[] = [
  {
    name: 'Queue Depth',
    query: 'sum(queue_messages_available) by (queue)',
    alertThreshold: 1000,
    unit: 'messages',
  },
  {
    name: 'Consumer Lag',
    query: 'sum(queue_publish_rate - queue_consume_rate) by (queue)',
    alertThreshold: 100,
    unit: 'messages/s',
  },
  {
    name: 'Processing Time P99',
    query: 'histogram_quantile(0.99, consumer_processing_time)',
    alertThreshold: 5000,
    unit: 'ms',
  },
  {
    name: 'Error Rate',
    query: 'sum(rate(consumer_errors_total[5m])) / sum(rate(consumer_messages_total[5m]))',
    alertThreshold: 0.05,
    unit: '%',
  },
];

// ============================================
// 4. Example Usage
// ============================================

function exampleQueueMonitoring(): void {
  console.log('='.repeat(50));
  console.log('📊 MESSAGE QUEUE MONITORING');
  console.log('='.repeat(50));

  const monitor = new QueueMonitor();

  // Record metrics
  console.log('\n1️⃣ Recording Metrics:\n');

  monitor.recordMetrics({
    queueName: 'orders-queue',
    timestamp: new Date(),
    messagesAvailable: 150,
    messagesInFlight: 10,
    messagesDelayed: 5,
    oldestMessageAge: 30,
    publishRate: 50,
    consumeRate: 45,
    errorRate: 0.02,
  });

  monitor.recordMetrics({
    queueName: 'notifications-queue',
    timestamp: new Date(),
    messagesAvailable: 2500, // High - will trigger alert
    messagesInFlight: 50,
    messagesDelayed: 0,
    oldestMessageAge: 120,
    publishRate: 100,
    consumeRate: 40, // Lag - will trigger alert
    errorRate: 0.01,
  });

  // Dashboard metrics
  console.log('\n2️⃣ Dashboard Metrics:\n');
  MQ_DASHBOARD_METRICS.slice(0, 3).forEach(metric => {
    console.log(`   ${metric.name}`);
    console.log(`     Alert: > ${metric.alertThreshold} ${metric.unit}`);
  });

  // Report
  console.log(monitor.generateReport());
}

// Run example
exampleQueueMonitoring();

/**
 * EXERCISE:
 * 1. Set up queue monitoring
 * 2. Configure alert thresholds
 * 3. Test alert triggering
 * 4. Build monitoring dashboard
 * 5. Test consumer health checks
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What metrics are most important for MQ monitoring?
 * A1: Queue depth, consumer lag, processing time, error rate.
 *     These indicate health and performance issues.
 *
 * Q2: How do you detect consumer failures?
 * A2: Heartbeat monitoring, processing rate drops, error rate
 *     spikes, queue depth increases.
 */

/**
 * LEARNING:
 * - Monitor queue depth and consumer lag
 * - Set alerts for abnormal conditions
 * - Track processing time and error rates
 * - Use dashboards for visibility
 *
 * ONE LINER:
 * "Queue monitoring: See the flow, catch the problems."
 */

export { QueueMonitor, MQ_DASHBOARD_METRICS };
