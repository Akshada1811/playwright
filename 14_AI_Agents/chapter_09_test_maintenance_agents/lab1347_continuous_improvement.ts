/**
 * Lab 1347: Continuous Test Improvement
 *
 * CONCEPT:
 * Continuous improvement tracks test suite health over time and
 * identifies opportunities for enhancement. An AI agent monitors
 * metrics, detects trends, and suggests improvements.
 *
 * BULLET POINTS:
 * - Metrics tracking: Monitor key indicators
 * - Trend analysis: Detect patterns over time
 * - Recommendations: Suggest improvements
 * - Automation: Apply improvements automatically
 * - Reporting: Track improvement progress
 *
 * EXAMPLES:
 * - Identify flaky tests for fixing
 * - Suggest test coverage improvements
 * - Recommend performance optimizations
 */

// ============================================
// 1. Metrics Types
// ============================================

interface TestMetrics {
  timestamp: Date;
  totalTests: number;
  passRate: number;
  avgDuration: number;
  flakyTests: number;
  coverage: number;
  maintainabilityScore: number;
}

interface MetricsTrend {
  metric: string;
  direction: 'improving' | 'declining' | 'stable';
  changePercent: number;
  dataPoints: number[];
}

interface ImprovementRecommendation {
  id: string;
  category: ImprovementCategory;
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  impact: string;
  effort: string;
  actions: string[];
}

type ImprovementCategory =
  | 'reliability'
  | 'performance'
  | 'coverage'
  | 'maintainability'
  | 'efficiency';

// ============================================
// 2. Metrics Collector
// ============================================

class MetricsCollector {
  private history: TestMetrics[] = [];

  // Record metrics snapshot
  record(metrics: TestMetrics): void {
    this.history.push(metrics);

    // Keep last 90 days
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 90);
    this.history = this.history.filter(m => m.timestamp >= cutoff);
  }

  // Get metrics history
  getHistory(days: number = 30): TestMetrics[] {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    return this.history.filter(m => m.timestamp >= cutoff);
  }

  // Calculate current metrics from test results
  calculateMetrics(results: TestResult[]): TestMetrics {
    const passed = results.filter(r => r.status === 'passed').length;
    const durations = results.map(r => r.duration);
    const flakyCount = results.filter(r => r.flaky).length;

    return {
      timestamp: new Date(),
      totalTests: results.length,
      passRate: results.length > 0 ? (passed / results.length) * 100 : 0,
      avgDuration: durations.length > 0 ? durations.reduce((a, b) => a + b, 0) / durations.length : 0,
      flakyTests: flakyCount,
      coverage: 0, // Would come from coverage tool
      maintainabilityScore: 0, // Would come from code analysis
    };
  }
}

interface TestResult {
  name: string;
  status: 'passed' | 'failed' | 'skipped';
  duration: number;
  flaky: boolean;
}

// ============================================
// 3. Trend Analyzer
// ============================================

class TrendAnalyzer {
  // Analyze trends in metrics
  analyzeTrends(history: TestMetrics[]): MetricsTrend[] {
    if (history.length < 2) return [];

    const trends: MetricsTrend[] = [];

    // Analyze each metric
    trends.push(this.analyzeMetric('passRate', history.map(h => h.passRate)));
    trends.push(this.analyzeMetric('avgDuration', history.map(h => h.avgDuration)));
    trends.push(this.analyzeMetric('flakyTests', history.map(h => h.flakyTests)));
    trends.push(this.analyzeMetric('totalTests', history.map(h => h.totalTests)));

    return trends;
  }

  private analyzeMetric(name: string, values: number[]): MetricsTrend {
    const recent = values.slice(-7);
    const older = values.slice(-14, -7);

    const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
    const olderAvg = older.length > 0 ? older.reduce((a, b) => a + b, 0) / older.length : recentAvg;

    const changePercent = olderAvg !== 0 ? ((recentAvg - olderAvg) / olderAvg) * 100 : 0;

    let direction: 'improving' | 'declining' | 'stable';

    // For some metrics, lower is better
    const lowerIsBetter = ['avgDuration', 'flakyTests'];

    if (Math.abs(changePercent) < 5) {
      direction = 'stable';
    } else if (lowerIsBetter.includes(name)) {
      direction = changePercent < 0 ? 'improving' : 'declining';
    } else {
      direction = changePercent > 0 ? 'improving' : 'declining';
    }

    return {
      metric: name,
      direction,
      changePercent,
      dataPoints: values,
    };
  }
}

// ============================================
// 4. Recommendation Engine
// ============================================

class RecommendationEngine {
  // Generate recommendations based on metrics and trends
  generateRecommendations(
    metrics: TestMetrics,
    trends: MetricsTrend[]
  ): ImprovementRecommendation[] {
    const recommendations: ImprovementRecommendation[] = [];

    // Check pass rate
    if (metrics.passRate < 95) {
      recommendations.push({
        id: 'improve-pass-rate',
        category: 'reliability',
        priority: metrics.passRate < 80 ? 'high' : 'medium',
        title: 'Improve Test Pass Rate',
        description: `Current pass rate is ${metrics.passRate.toFixed(1)}%, below target of 95%`,
        impact: 'High - Unreliable tests reduce confidence in releases',
        effort: 'Medium - Requires investigation and fixes',
        actions: [
          'Identify and fix consistently failing tests',
          'Review test environment stability',
          'Check for race conditions in tests',
          'Verify test data consistency',
        ],
      });
    }

    // Check flaky tests
    if (metrics.flakyTests > 0) {
      recommendations.push({
        id: 'fix-flaky-tests',
        category: 'reliability',
        priority: metrics.flakyTests > 5 ? 'high' : 'medium',
        title: 'Fix Flaky Tests',
        description: `${metrics.flakyTests} flaky tests detected`,
        impact: 'High - Flaky tests waste time and reduce trust',
        effort: 'Medium - Each flaky test needs individual analysis',
        actions: [
          'Quarantine flaky tests temporarily',
          'Add proper waits and assertions',
          'Isolate test data',
          'Review async operations',
        ],
      });
    }

    // Check duration trend
    const durationTrend = trends.find(t => t.metric === 'avgDuration');
    if (durationTrend && durationTrend.direction === 'declining' && durationTrend.changePercent > 20) {
      recommendations.push({
        id: 'optimize-duration',
        category: 'performance',
        priority: 'medium',
        title: 'Optimize Test Duration',
        description: `Test duration increased by ${durationTrend.changePercent.toFixed(1)}%`,
        impact: 'Medium - Slower feedback loop',
        effort: 'Low to Medium - Depends on root cause',
        actions: [
          'Profile slow tests',
          'Optimize test setup/teardown',
          'Use parallel execution',
          'Review unnecessary waits',
        ],
      });
    }

    // Check test growth
    const testCountTrend = trends.find(t => t.metric === 'totalTests');
    if (testCountTrend && testCountTrend.direction === 'stable') {
      recommendations.push({
        id: 'increase-coverage',
        category: 'coverage',
        priority: 'low',
        title: 'Increase Test Coverage',
        description: 'Test count has been stable - consider adding new tests',
        impact: 'Medium - Better coverage catches more bugs',
        effort: 'Medium - Requires identifying gaps',
        actions: [
          'Review code coverage reports',
          'Identify untested features',
          'Add edge case tests',
          'Consider mutation testing',
        ],
      });
    }

    return recommendations.sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  }
}

// ============================================
// 5. Improvement Tracker
// ============================================

class ImprovementTracker {
  private improvements: TrackedImprovement[] = [];

  // Track an improvement
  track(recommendation: ImprovementRecommendation): string {
    const id = `imp-${Date.now()}`;
    this.improvements.push({
      id,
      recommendation,
      status: 'pending',
      createdAt: new Date(),
      completedAt: null,
      notes: [],
    });
    return id;
  }

  // Update improvement status
  updateStatus(id: string, status: ImprovementStatus, note?: string): void {
    const improvement = this.improvements.find(i => i.id === id);
    if (improvement) {
      improvement.status = status;
      if (status === 'completed') {
        improvement.completedAt = new Date();
      }
      if (note) {
        improvement.notes.push({ date: new Date(), text: note });
      }
    }
  }

  // Get improvement report
  getReport(): ImprovementReport {
    const completed = this.improvements.filter(i => i.status === 'completed');
    const inProgress = this.improvements.filter(i => i.status === 'in-progress');
    const pending = this.improvements.filter(i => i.status === 'pending');

    return {
      total: this.improvements.length,
      completed: completed.length,
      inProgress: inProgress.length,
      pending: pending.length,
      completionRate: this.improvements.length > 0
        ? (completed.length / this.improvements.length) * 100
        : 0,
      improvements: this.improvements,
    };
  }
}

interface TrackedImprovement {
  id: string;
  recommendation: ImprovementRecommendation;
  status: ImprovementStatus;
  createdAt: Date;
  completedAt: Date | null;
  notes: { date: Date; text: string }[];
}

type ImprovementStatus = 'pending' | 'in-progress' | 'completed' | 'cancelled';

interface ImprovementReport {
  total: number;
  completed: number;
  inProgress: number;
  pending: number;
  completionRate: number;
  improvements: TrackedImprovement[];
}

// ============================================
// 6. Continuous Improvement System
// ============================================

class ContinuousImprovementSystem {
  private collector: MetricsCollector;
  private analyzer: TrendAnalyzer;
  private recommender: RecommendationEngine;
  private tracker: ImprovementTracker;

  constructor() {
    this.collector = new MetricsCollector();
    this.analyzer = new TrendAnalyzer();
    this.recommender = new RecommendationEngine();
    this.tracker = new ImprovementTracker();
  }

  // Run improvement analysis
  analyze(results: TestResult[]): AnalysisResult {
    // Calculate current metrics
    const metrics = this.collector.calculateMetrics(results);
    this.collector.record(metrics);

    // Analyze trends
    const history = this.collector.getHistory(30);
    const trends = this.analyzer.analyzeTrends(history);

    // Generate recommendations
    const recommendations = this.recommender.generateRecommendations(metrics, trends);

    return {
      metrics,
      trends,
      recommendations,
      report: this.tracker.getReport(),
    };
  }

  // Track a recommendation
  trackRecommendation(rec: ImprovementRecommendation): string {
    return this.tracker.track(rec);
  }
}

interface AnalysisResult {
  metrics: TestMetrics;
  trends: MetricsTrend[];
  recommendations: ImprovementRecommendation[];
  report: ImprovementReport;
}

// ============================================
// 7. Example Usage
// ============================================

function exampleContinuousImprovement() {
  console.log('='.repeat(50));
  console.log('📈 CONTINUOUS IMPROVEMENT');
  console.log('='.repeat(50));

  const system = new ContinuousImprovementSystem();

  // Simulate test results
  const results: TestResult[] = [
    { name: 'login test', status: 'passed', duration: 5000, flaky: false },
    { name: 'signup test', status: 'passed', duration: 8000, flaky: false },
    { name: 'checkout test', status: 'failed', duration: 12000, flaky: false },
    { name: 'search test', status: 'passed', duration: 3000, flaky: true },
    { name: 'profile test', status: 'passed', duration: 4000, flaky: false },
  ];

  const analysis = system.analyze(results);

  console.log('\n📊 Current Metrics:');
  console.log(`   Total Tests: ${analysis.metrics.totalTests}`);
  console.log(`   Pass Rate: ${analysis.metrics.passRate.toFixed(1)}%`);
  console.log(`   Avg Duration: ${(analysis.metrics.avgDuration / 1000).toFixed(1)}s`);
  console.log(`   Flaky Tests: ${analysis.metrics.flakyTests}`);

  console.log('\n📈 Trends:');
  analysis.trends.forEach(t => {
    const icon = t.direction === 'improving' ? '✅' : t.direction === 'declining' ? '⚠️' : '➡️';
    console.log(`   ${icon} ${t.metric}: ${t.direction} (${t.changePercent.toFixed(1)}%)`);
  });

  console.log('\n💡 Recommendations:');
  analysis.recommendations.forEach((r, i) => {
    const icon = r.priority === 'high' ? '🔴' : r.priority === 'medium' ? '🟡' : '🟢';
    console.log(`\n   ${i + 1}. ${icon} ${r.title}`);
    console.log(`      ${r.description}`);
    console.log(`      Actions:`);
    r.actions.slice(0, 2).forEach(a => console.log(`        - ${a}`));
  });
}

/**
 * EXERCISE:
 * 1. Add machine learning for trend prediction
 * 2. Implement automated improvement application
 * 3. Create improvement dashboard
 * 4. Add team notifications
 * 5. Implement A/B testing for improvements
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you prioritize improvements?
 * A1: By impact (reliability > performance > coverage),
 *     effort (quick wins first), and business priority
 *     (critical paths first).
 *
 * Q2: How do you measure improvement success?
 * A2: Track metrics before and after, use statistical
 *     significance tests, and monitor for regressions.
 */

/**
 * LEARNING:
 * - Metrics drive improvement decisions
 * - Trends reveal patterns over time
 * - Recommendations guide action
 * - Tracking ensures follow-through
 *
 * ONE LINER:
 * "Continuous improvement: Small steps, big results."
 */

export { ContinuousImprovementSystem, MetricsCollector, TrendAnalyzer };
