/**
 * Lab 1226: Alerting for Test Automation
 *
 * CONCEPT:
 * Alerting notifies teams when test metrics exceed thresholds.
 * Effective alerting catches issues early without causing alert
 * fatigue from too many false positives.
 *
 * BULLET POINTS:
 * - Alert rules and thresholds
 * - Notification channels (Slack, PagerDuty)
 * - Alert severity levels
 * - Avoiding alert fatigue
 * - Runbooks for alerts
 *
 * EXAMPLES:
 * - Alert on failure rate > 10%
 * - Alert on test duration spike
 * - Alert on zero tests running
 */

// ============================================
// 1. Alert Rule Definition
// ============================================

type AlertSeverity = 'critical' | 'warning' | 'info';

interface AlertRule {
  name: string;
  expr: string;
  for: string;
  severity: AlertSeverity;
  summary: string;
  description: string;
  runbook?: string;
}

const TEST_ALERT_RULES: AlertRule[] = [
  {
    name: 'HighTestFailureRate',
    expr: 'sum(rate(playwright_tests_total{status="failed"}[5m])) / sum(rate(playwright_tests_total[5m])) > 0.1',
    for: '5m',
    severity: 'critical',
    summary: 'Test failure rate is above 10%',
    description: 'Test failure rate has been above 10% for 5 minutes.',
    runbook: 'https://wiki.example.com/runbooks/high-test-failure',
  },
  {
    name: 'SlowTests',
    expr: 'histogram_quantile(0.95, rate(playwright_test_duration_seconds_bucket[5m])) > 60',
    for: '10m',
    severity: 'warning',
    summary: 'Tests are running slowly',
    description: 'P95 test duration is above 60 seconds.',
  },
  {
    name: 'NoTestsRunning',
    expr: 'sum(playwright_tests_running) == 0 and hour() >= 9 and hour() <= 17',
    for: '30m',
    severity: 'warning',
    summary: 'No tests running during business hours',
    description: 'No tests have run for 30 minutes during business hours.',
  },
];

// ============================================
// 2. Prometheus Alertmanager Config
// ============================================

const ALERTMANAGER_CONFIG = `
# alertmanager.yml
global:
  slack_api_url: 'https://hooks.slack.com/services/xxx/yyy/zzz'

route:
  receiver: 'default'
  group_by: ['alertname', 'severity']
  group_wait: 30s
  group_interval: 5m
  repeat_interval: 4h
  routes:
    - match:
        severity: critical
      receiver: 'pagerduty'
    - match:
        severity: warning
      receiver: 'slack'

receivers:
  - name: 'default'
    slack_configs:
      - channel: '#test-alerts'
        title: '{{ .GroupLabels.alertname }}'
        text: '{{ .CommonAnnotations.summary }}'

  - name: 'slack'
    slack_configs:
      - channel: '#test-alerts'
        send_resolved: true

  - name: 'pagerduty'
    pagerduty_configs:
      - service_key: 'your-pagerduty-key'
        severity: '{{ .CommonLabels.severity }}'
`;

// ============================================
// 3. Alert Manager Class
// ============================================

interface AlertNotification {
  rule: AlertRule;
  value: number;
  timestamp: Date;
  status: 'firing' | 'resolved';
}

class AlertManager {
  private rules: AlertRule[] = [];
  private activeAlerts: Map<string, AlertNotification> = new Map();
  private notificationHandlers: Map<AlertSeverity, (alert: AlertNotification) => void> = new Map();

  addRule(rule: AlertRule): void {
    this.rules.push(rule);
  }

  setNotificationHandler(severity: AlertSeverity, handler: (alert: AlertNotification) => void): void {
    this.notificationHandlers.set(severity, handler);
  }

  // Check if alert should fire
  checkAlert(ruleName: string, value: number, threshold: number): void {
    const rule = this.rules.find(r => r.name === ruleName);
    if (!rule) return;

    const isViolation = value > threshold;
    const existingAlert = this.activeAlerts.get(ruleName);

    if (isViolation && !existingAlert) {
      // Fire new alert
      const notification: AlertNotification = {
        rule,
        value,
        timestamp: new Date(),
        status: 'firing',
      };
      this.activeAlerts.set(ruleName, notification);
      this.notify(notification);
    } else if (!isViolation && existingAlert) {
      // Resolve alert
      existingAlert.status = 'resolved';
      this.notify(existingAlert);
      this.activeAlerts.delete(ruleName);
    }
  }

  private notify(alert: AlertNotification): void {
    const handler = this.notificationHandlers.get(alert.rule.severity);
    if (handler) {
      handler(alert);
    }
  }

  getActiveAlerts(): AlertNotification[] {
    return Array.from(this.activeAlerts.values());
  }
}

// ============================================
// 4. Slack Notification
// ============================================

const SLACK_ALERT_TEMPLATE = {
  blocks: [
    {
      type: 'header',
      text: { type: 'plain_text', text: '🚨 Test Alert: {{alertname}}' },
    },
    {
      type: 'section',
      fields: [
        { type: 'mrkdwn', text: '*Severity:*\n{{severity}}' },
        { type: 'mrkdwn', text: '*Status:*\n{{status}}' },
      ],
    },
    {
      type: 'section',
      text: { type: 'mrkdwn', text: '*Summary:*\n{{summary}}' },
    },
    {
      type: 'actions',
      elements: [
        {
          type: 'button',
          text: { type: 'plain_text', text: 'View Dashboard' },
          url: '{{dashboard_url}}',
        },
        {
          type: 'button',
          text: { type: 'plain_text', text: 'View Runbook' },
          url: '{{runbook_url}}',
        },
      ],
    },
  ],
};

// ============================================
// 5. Example Usage
// ============================================

function exampleAlerting(): void {
  console.log('='.repeat(50));
  console.log('🚨 ALERTING FOR TEST AUTOMATION');
  console.log('='.repeat(50));

  // Create alert manager
  const alertManager = new AlertManager();

  // Add rules
  TEST_ALERT_RULES.forEach(rule => alertManager.addRule(rule));

  // Set handlers
  alertManager.setNotificationHandler('critical', alert => {
    console.log(`🔴 CRITICAL: ${alert.rule.summary}`);
  });
  alertManager.setNotificationHandler('warning', alert => {
    console.log(`🟡 WARNING: ${alert.rule.summary}`);
  });

  // Simulate alerts
  console.log('\n1️⃣ Simulating Alerts:\n');
  alertManager.checkAlert('HighTestFailureRate', 0.15, 0.1);
  alertManager.checkAlert('SlowTests', 45, 60);

  // Show active alerts
  console.log('\n2️⃣ Active Alerts:\n');
  alertManager.getActiveAlerts().forEach(alert => {
    console.log(`   ${alert.rule.name}: ${alert.status}`);
  });

  // Alert rules
  console.log('\n3️⃣ Alert Rules:\n');
  TEST_ALERT_RULES.forEach(rule => {
    console.log(`   ${rule.name} (${rule.severity})`);
    console.log(`     ${rule.summary}\n`);
  });
}

// Run example
exampleAlerting();

/**
 * EXERCISE:
 * 1. Define alert rules for your tests
 * 2. Configure Alertmanager
 * 3. Set up Slack notifications
 * 4. Create runbooks for alerts
 * 5. Test alert firing and resolution
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you avoid alert fatigue?
 * A1: Set appropriate thresholds. Use 'for' duration
 *     to avoid flapping. Group related alerts.
 *     Only alert on actionable issues.
 *
 * Q2: What makes a good alert?
 * A2: Clear summary, actionable description,
 *     appropriate severity, runbook link,
 *     and context (dashboard link).
 */

/**
 * LEARNING:
 * - Alerts notify on threshold violations
 * - Severity determines notification channel
 * - Runbooks provide resolution steps
 * - Avoid alert fatigue with proper thresholds
 *
 * ONE LINER:
 * "Good alerts wake you up for the right reasons."
 */

export { AlertManager, TEST_ALERT_RULES, ALERTMANAGER_CONFIG };
