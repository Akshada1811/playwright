/**
 * Lab 1225: Grafana Dashboards for Test Automation
 *
 * CONCEPT:
 * Grafana is a visualization platform that creates dashboards from
 * metrics data. For test automation, it provides real-time visibility
 * into test health, trends, and performance.
 *
 * BULLET POINTS:
 * - Dashboard design principles
 * - Panel types (Graph, Stat, Table)
 * - Variables and templating
 * - Annotations for events
 * - Dashboard as code
 *
 * EXAMPLES:
 * - Test execution dashboard
 * - Performance trends
 * - Failure analysis
 */

// ============================================
// 1. Dashboard Panel Types
// ============================================

interface GrafanaPanel {
  id: number;
  type: string;
  title: string;
  gridPos: { x: number; y: number; w: number; h: number };
  targets: { expr: string; legendFormat?: string }[];
}

// Stat panel for single values
const STAT_PANEL: GrafanaPanel = {
  id: 1,
  type: 'stat',
  title: 'Test Pass Rate',
  gridPos: { x: 0, y: 0, w: 6, h: 4 },
  targets: [
    {
      expr: 'sum(playwright_tests_total{status="passed"}) / sum(playwright_tests_total) * 100',
      legendFormat: 'Pass Rate %',
    },
  ],
};

// Time series for trends
const TIMESERIES_PANEL: GrafanaPanel = {
  id: 2,
  type: 'timeseries',
  title: 'Test Duration Over Time',
  gridPos: { x: 0, y: 4, w: 12, h: 8 },
  targets: [
    {
      expr: 'histogram_quantile(0.50, rate(playwright_test_duration_seconds_bucket[5m]))',
      legendFormat: 'p50',
    },
    {
      expr: 'histogram_quantile(0.95, rate(playwright_test_duration_seconds_bucket[5m]))',
      legendFormat: 'p95',
    },
  ],
};

// Table for details
const TABLE_PANEL: GrafanaPanel = {
  id: 3,
  type: 'table',
  title: 'Failed Tests',
  gridPos: { x: 0, y: 12, w: 24, h: 6 },
  targets: [
    {
      expr: 'playwright_tests_total{status="failed"}',
    },
  ],
};

// ============================================
// 2. Dashboard JSON Structure
// ============================================

interface GrafanaDashboard {
  title: string;
  uid: string;
  tags: string[];
  timezone: string;
  refresh: string;
  panels: GrafanaPanel[];
  templating: { list: object[] };
}

const TEST_DASHBOARD: GrafanaDashboard = {
  title: 'Playwright Test Dashboard',
  uid: 'playwright-tests',
  tags: ['testing', 'playwright', 'automation'],
  timezone: 'browser',
  refresh: '30s',
  panels: [STAT_PANEL, TIMESERIES_PANEL, TABLE_PANEL],
  templating: {
    list: [
      {
        name: 'environment',
        type: 'custom',
        options: [
          { text: 'Production', value: 'prod' },
          { text: 'Staging', value: 'staging' },
          { text: 'Development', value: 'dev' },
        ],
      },
    ],
  },
};

// ============================================
// 3. Dashboard Builder
// ============================================

class DashboardBuilder {
  private dashboard: GrafanaDashboard;
  private panelId: number = 1;

  constructor(title: string, uid: string) {
    this.dashboard = {
      title,
      uid,
      tags: [],
      timezone: 'browser',
      refresh: '30s',
      panels: [],
      templating: { list: [] },
    };
  }

  addStatPanel(title: string, query: string, x: number, y: number): this {
    this.dashboard.panels.push({
      id: this.panelId++,
      type: 'stat',
      title,
      gridPos: { x, y, w: 6, h: 4 },
      targets: [{ expr: query }],
    });
    return this;
  }

  addTimeSeriesPanel(
    title: string,
    queries: { expr: string; legend: string }[],
    x: number,
    y: number
  ): this {
    this.dashboard.panels.push({
      id: this.panelId++,
      type: 'timeseries',
      title,
      gridPos: { x, y, w: 12, h: 8 },
      targets: queries.map(q => ({ expr: q.expr, legendFormat: q.legend })),
    });
    return this;
  }

  addTag(tag: string): this {
    this.dashboard.tags.push(tag);
    return this;
  }

  build(): GrafanaDashboard {
    return this.dashboard;
  }

  toJSON(): string {
    return JSON.stringify(this.dashboard, null, 2);
  }
}

// ============================================
// 4. Key Metrics for Test Dashboard
// ============================================

const TEST_DASHBOARD_METRICS = {
  overview: [
    { name: 'Total Tests', query: 'sum(playwright_tests_total)' },
    { name: 'Pass Rate', query: 'sum(rate(playwright_tests_total{status="passed"}[1h])) / sum(rate(playwright_tests_total[1h])) * 100' },
    { name: 'Failed Tests', query: 'sum(playwright_tests_total{status="failed"})' },
    { name: 'Avg Duration', query: 'avg(playwright_test_duration_seconds)' },
  ],
  trends: [
    { name: 'Tests per Hour', query: 'sum(rate(playwright_tests_total[1h])) * 3600' },
    { name: 'Failure Rate', query: 'sum(rate(playwright_tests_total{status="failed"}[1h])) / sum(rate(playwright_tests_total[1h])) * 100' },
  ],
  performance: [
    { name: 'p50 Duration', query: 'histogram_quantile(0.50, rate(playwright_test_duration_seconds_bucket[5m]))' },
    { name: 'p95 Duration', query: 'histogram_quantile(0.95, rate(playwright_test_duration_seconds_bucket[5m]))' },
    { name: 'p99 Duration', query: 'histogram_quantile(0.99, rate(playwright_test_duration_seconds_bucket[5m]))' },
  ],
};

// ============================================
// 5. Example Usage
// ============================================

function exampleGrafana(): void {
  console.log('='.repeat(50));
  console.log('📈 GRAFANA DASHBOARDS FOR TEST AUTOMATION');
  console.log('='.repeat(50));

  // Build dashboard
  const dashboard = new DashboardBuilder('My Test Dashboard', 'my-tests')
    .addTag('playwright')
    .addStatPanel('Pass Rate', TEST_DASHBOARD_METRICS.overview[1].query, 0, 0)
    .addStatPanel('Failed Tests', TEST_DASHBOARD_METRICS.overview[2].query, 6, 0)
    .addTimeSeriesPanel(
      'Duration Percentiles',
      [
        { expr: TEST_DASHBOARD_METRICS.performance[0].query, legend: 'p50' },
        { expr: TEST_DASHBOARD_METRICS.performance[1].query, legend: 'p95' },
      ],
      0,
      4
    )
    .build();

  console.log('\n1️⃣ Dashboard Structure:\n');
  console.log(`   Title: ${dashboard.title}`);
  console.log(`   Panels: ${dashboard.panels.length}`);
  console.log(`   Tags: ${dashboard.tags.join(', ')}`);

  console.log('\n2️⃣ Key Metrics:\n');
  TEST_DASHBOARD_METRICS.overview.forEach(m => {
    console.log(`   ${m.name}`);
  });

  console.log('\n3️⃣ Panel Types:\n');
  console.log('   • Stat: Single value (pass rate, count)');
  console.log('   • Time Series: Trends over time');
  console.log('   • Table: Detailed data');
}

// Run example
exampleGrafana();

/**
 * EXERCISE:
 * 1. Create test dashboard in Grafana
 * 2. Add stat panels for key metrics
 * 3. Add time series for trends
 * 4. Configure variables for filtering
 * 5. Set up dashboard refresh
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What panels should a test dashboard have?
 * A1: Stat panels for pass rate, failed count.
 *     Time series for duration trends.
 *     Table for failed test details.
 *     Heatmap for test timing patterns.
 *
 * Q2: How do you make dashboards reusable?
 * A2: Use variables for environment, time range.
 *     Export as JSON for version control.
 *     Use templating for dynamic queries.
 */

/**
 * LEARNING:
 * - Grafana visualizes Prometheus metrics
 * - Stat, Time Series, Table are key panels
 * - Variables enable filtering
 * - Dashboard as code enables versioning
 *
 * ONE LINER:
 * "Grafana: A picture is worth a thousand test results."
 */

export { DashboardBuilder, TEST_DASHBOARD, TEST_DASHBOARD_METRICS };
