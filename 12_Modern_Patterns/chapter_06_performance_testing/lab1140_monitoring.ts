/**
 * Lab 1140: Performance Monitoring
 *
 * CONCEPT:
 * Performance monitoring tracks real user metrics (RUM) and synthetic
 * tests in production. Detect regressions, set up alerts, and track
 * trends to maintain optimal performance.
 *
 * BULLET POINTS:
 * - Real User Monitoring (RUM)
 * - Synthetic monitoring
 * - Alerting strategies
 * - Dashboards
 * - Trend analysis
 *
 * EXAMPLES:
 * - RUM implementation
 * - Synthetic tests
 * - Alert configuration
 */

// ============================================
// 1. Monitoring Types
// ============================================

interface MonitoringType {
  name: string;
  description: string;
  pros: string[];
  cons: string[];
}

const MONITORING_TYPES: MonitoringType[] = [
  {
    name: 'Real User Monitoring (RUM)',
    description: 'Collects performance data from actual users',
    pros: ['Real-world data', 'Diverse conditions', 'Actual user experience'],
    cons: ['Requires traffic', 'Privacy concerns', 'Variable data'],
  },
  {
    name: 'Synthetic Monitoring',
    description: 'Automated tests from controlled environments',
    pros: ['Consistent baseline', 'No traffic needed', 'Proactive detection'],
    cons: ['Not real conditions', 'Limited coverage', 'Maintenance overhead'],
  },
];

// ============================================
// 2. RUM Implementation
// ============================================

interface PerformanceEntry {
  name: string;
  value: number;
  timestamp: number;
  url: string;
  userAgent: string;
}

class RealUserMonitor {
  private entries: PerformanceEntry[] = [];
  private endpoint: string;

  constructor(endpoint: string) {
    this.endpoint = endpoint;
  }

  // Initialize RUM
  init(): string {
    return `
      // Initialize RUM
      const rum = {
        entries: [],

        // Capture Core Web Vitals
        captureWebVitals() {
          // LCP
          new PerformanceObserver((list) => {
            const entries = list.getEntries();
            const lcp = entries[entries.length - 1];
            this.send('LCP', lcp.startTime);
          }).observe({ type: 'largest-contentful-paint', buffered: true });

          // CLS
          let clsValue = 0;
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              if (!entry.hadRecentInput) {
                clsValue += entry.value;
              }
            }
            this.send('CLS', clsValue);
          }).observe({ type: 'layout-shift', buffered: true });

          // FID
          new PerformanceObserver((list) => {
            const fid = list.getEntries()[0];
            this.send('FID', fid.processingStart - fid.startTime);
          }).observe({ type: 'first-input', buffered: true });
        },

        // Send data to endpoint
        send(name, value) {
          const entry = {
            name,
            value,
            timestamp: Date.now(),
            url: window.location.href,
            userAgent: navigator.userAgent,
          };

          // Use sendBeacon for reliability
          navigator.sendBeacon('${this.endpoint}', JSON.stringify(entry));
        },
      };

      rum.captureWebVitals();
    `;
  }

  // Process received entry
  processEntry(entry: PerformanceEntry): void {
    this.entries.push(entry);
  }

  // Calculate percentiles
  getPercentile(metric: string, percentile: number): number {
    const values = this.entries
      .filter(e => e.name === metric)
      .map(e => e.value)
      .sort((a, b) => a - b);

    if (values.length === 0) return 0;

    const index = Math.ceil((percentile / 100) * values.length) - 1;
    return values[index];
  }

  // Get summary
  getSummary(): Record<string, { p50: number; p75: number; p95: number }> {
    const metrics = ['LCP', 'CLS', 'FID'];
    const summary: Record<string, { p50: number; p75: number; p95: number }> = {};

    metrics.forEach(metric => {
      summary[metric] = {
        p50: this.getPercentile(metric, 50),
        p75: this.getPercentile(metric, 75),
        p95: this.getPercentile(metric, 95),
      };
    });

    return summary;
  }
}

// ============================================
// 3. Synthetic Monitor
// ============================================

interface SyntheticTest {
  name: string;
  url: string;
  frequency: string;
  locations: string[];
  assertions: { metric: string; threshold: number }[];
}

class SyntheticMonitor {
  private tests: SyntheticTest[] = [];

  // Add test
  addTest(test: SyntheticTest): void {
    this.tests.push(test);
  }

  // Generate test configuration
  generateConfig(): string {
    return JSON.stringify({
      tests: this.tests.map(t => ({
        name: t.name,
        url: t.url,
        frequency: t.frequency,
        locations: t.locations,
        assertions: t.assertions,
      })),
    }, null, 2);
  }
}

// ============================================
// 4. Alert Configuration
// ============================================

interface AlertRule {
  metric: string;
  condition: 'above' | 'below';
  threshold: number;
  duration: string;
  severity: 'critical' | 'warning' | 'info';
  channels: string[];
}

const ALERT_RULES: AlertRule[] = [
  {
    metric: 'LCP_p75',
    condition: 'above',
    threshold: 2500,
    duration: '5m',
    severity: 'critical',
    channels: ['slack', 'pagerduty'],
  },
  {
    metric: 'CLS_p75',
    condition: 'above',
    threshold: 0.1,
    duration: '5m',
    severity: 'warning',
    channels: ['slack'],
  },
  {
    metric: 'error_rate',
    condition: 'above',
    threshold: 1,
    duration: '1m',
    severity: 'critical',
    channels: ['slack', 'pagerduty', 'email'],
  },
];

// ============================================
// 5. Popular Monitoring Tools
// ============================================

interface MonitoringTool {
  name: string;
  type: 'RUM' | 'Synthetic' | 'Both';
  features: string[];
}

const MONITORING_TOOLS: MonitoringTool[] = [
  { name: 'Google Analytics 4', type: 'RUM', features: ['Web Vitals', 'Free', 'Easy setup'] },
  { name: 'New Relic', type: 'Both', features: ['Full stack', 'APM', 'Alerting'] },
  { name: 'Datadog', type: 'Both', features: ['RUM', 'Synthetic', 'Dashboards'] },
  { name: 'Sentry', type: 'RUM', features: ['Error tracking', 'Performance', 'Free tier'] },
  { name: 'SpeedCurve', type: 'Synthetic', features: ['Filmstrips', 'Budgets', 'Comparisons'] },
  { name: 'Calibre', type: 'Synthetic', features: ['Budgets', 'Slack alerts', 'CI integration'] },
];

// ============================================
// 6. Example Usage
// ============================================

function examplePerformanceMonitoring(): void {
  console.log('='.repeat(60));
  console.log('📈 PERFORMANCE MONITORING');
  console.log('='.repeat(60));

  // 1. Monitoring types
  console.log('\n1️⃣ Monitoring Types:\n');
  MONITORING_TYPES.forEach(t => {
    console.log(`   ${t.name}`);
    console.log(`      ${t.description}`);
    console.log(`      Pros: ${t.pros.slice(0, 2).join(', ')}`);
  });

  // 2. RUM setup
  console.log('\n2️⃣ RUM Setup:\n');
  console.log('   const rum = new RealUserMonitor("/api/rum");');
  console.log('   // Inject rum.init() script into pages');
  console.log('   // Process entries on server');

  // 3. Alert rules
  console.log('\n3️⃣ Alert Rules:\n');
  ALERT_RULES.forEach(r => {
    console.log(`   ${r.metric} ${r.condition} ${r.threshold} for ${r.duration} → ${r.severity}`);
  });

  // 4. Tools
  console.log('\n4️⃣ Popular Tools:\n');
  MONITORING_TOOLS.slice(0, 4).forEach(t => {
    console.log(`   ${t.name} (${t.type}): ${t.features.slice(0, 2).join(', ')}`);
  });

  // 5. Best practices
  console.log('\n5️⃣ Best Practices:\n');
  console.log('   - Use both RUM and synthetic');
  console.log('   - Set up alerts for p75, not average');
  console.log('   - Track trends over time');
  console.log('   - Correlate with deployments');
}

// Run example
examplePerformanceMonitoring();

/**
 * EXERCISE:
 * 1. Set up RUM on your site
 * 2. Configure synthetic tests
 * 3. Create alert rules
 * 4. Build a dashboard
 * 5. Set up deployment markers
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: RUM vs Synthetic - which is better?
 * A1: Use both. RUM shows real user experience
 *     but needs traffic. Synthetic provides
 *     consistent baseline and proactive detection.
 *
 * Q2: What percentile should I alert on?
 * A2: Alert on p75 or p95, not average. Averages
 *     hide outliers. p75 represents the experience
 *     of 75% of your users.
 */

/**
 * LEARNING:
 * - Combine RUM and synthetic monitoring
 * - Alert on percentiles, not averages
 * - Track trends over time
 * - Correlate with deployments
 *
 * ONE LINER:
 * "You can't fix what you can't see - monitor performance continuously."
 */

export { RealUserMonitor, SyntheticMonitor, MONITORING_TOOLS, ALERT_RULES };
