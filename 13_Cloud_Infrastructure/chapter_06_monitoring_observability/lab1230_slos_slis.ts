/**
 * Lab 1230: SLOs and SLIs for Test Automation
 *
 * CONCEPT:
 * Service Level Objectives (SLOs) and Service Level Indicators (SLIs)
 * define and measure reliability. Applying these concepts to test
 * automation ensures consistent quality and helps prioritize improvements.
 *
 * BULLET POINTS:
 * - SLI: Measurable indicator (e.g., test pass rate)
 * - SLO: Target for SLI (e.g., 99% pass rate)
 * - Error Budget: Allowable failures before action
 * - Test reliability metrics
 * - Alerting on SLO violations
 *
 * EXAMPLES:
 * - Test pass rate SLO
 * - Test execution time SLO
 * - Flakiness rate monitoring
 */

// ============================================
// 1. SLI Definitions
// ============================================

interface SLIDefinition {
  name: string;
  description: string;
  formula: string;
  unit: string;
  goodDirection: 'higher' | 'lower';
}

const TEST_SLIS: SLIDefinition[] = [
  {
    name: 'Test Pass Rate',
    description: 'Percentage of tests that pass',
    formula: 'passed_tests / total_tests * 100',
    unit: '%',
    goodDirection: 'higher',
  },
  {
    name: 'Test Execution Time',
    description: 'Time to run test suite',
    formula: 'end_time - start_time',
    unit: 'minutes',
    goodDirection: 'lower',
  },
  {
    name: 'Flakiness Rate',
    description: 'Percentage of tests that are flaky',
    formula: 'flaky_tests / total_tests * 100',
    unit: '%',
    goodDirection: 'lower',
  },
  {
    name: 'Test Coverage',
    description: 'Code covered by tests',
    formula: 'covered_lines / total_lines * 100',
    unit: '%',
    goodDirection: 'higher',
  },
  {
    name: 'Mean Time to Detect (MTTD)',
    description: 'Time from bug introduction to test failure',
    formula: 'detection_time - introduction_time',
    unit: 'hours',
    goodDirection: 'lower',
  },
];

// ============================================
// 2. SLO Configuration
// ============================================

interface SLOConfig {
  sliName: string;
  target: number;
  window: string; // e.g., '7d', '30d'
  alertThreshold: number; // Alert when below this
}

const TEST_SLOS: SLOConfig[] = [
  {
    sliName: 'Test Pass Rate',
    target: 99.0,
    window: '7d',
    alertThreshold: 98.0,
  },
  {
    sliName: 'Test Execution Time',
    target: 30, // minutes
    window: '24h',
    alertThreshold: 45,
  },
  {
    sliName: 'Flakiness Rate',
    target: 1.0, // max 1% flaky
    window: '7d',
    alertThreshold: 2.0,
  },
];

// ============================================
// 3. SLO Tracker
// ============================================

interface SLIDataPoint {
  timestamp: Date;
  value: number;
}

class SLOTracker {
  private data: Map<string, SLIDataPoint[]> = new Map();
  private slos: SLOConfig[];

  constructor(slos: SLOConfig[]) {
    this.slos = slos;
  }

  // Record SLI value
  recordSLI(sliName: string, value: number): void {
    const points = this.data.get(sliName) || [];
    points.push({ timestamp: new Date(), value });
    this.data.set(sliName, points);
  }

  // Calculate SLI over window
  calculateSLI(sliName: string, windowMs: number): number | null {
    const points = this.data.get(sliName) || [];
    const cutoff = Date.now() - windowMs;

    const windowPoints = points.filter(p => p.timestamp.getTime() > cutoff);
    if (windowPoints.length === 0) return null;

    const sum = windowPoints.reduce((acc, p) => acc + p.value, 0);
    return sum / windowPoints.length;
  }

  // Check SLO compliance
  checkSLOCompliance(sliName: string): {
    compliant: boolean;
    current: number | null;
    target: number;
    margin: number;
  } {
    const slo = this.slos.find(s => s.sliName === sliName);
    if (!slo) throw new Error(`Unknown SLO: ${sliName}`);

    const windowMs = this.parseWindow(slo.window);
    const current = this.calculateSLI(sliName, windowMs);

    const sli = TEST_SLIS.find(s => s.name === sliName);
    const compliant = current !== null && (
      sli?.goodDirection === 'higher'
        ? current >= slo.target
        : current <= slo.target
    );

    return {
      compliant,
      current,
      target: slo.target,
      margin: current !== null ? current - slo.target : 0,
    };
  }

  private parseWindow(window: string): number {
    const match = window.match(/^(\d+)(h|d)$/);
    if (!match) return 7 * 24 * 60 * 60 * 1000; // default 7 days

    const [, num, unit] = match;
    const hours = unit === 'd' ? parseInt(num) * 24 : parseInt(num);
    return hours * 60 * 60 * 1000;
  }

  // Calculate error budget
  calculateErrorBudget(sliName: string): {
    total: number;
    consumed: number;
    remaining: number;
    percentConsumed: number;
  } {
    const slo = this.slos.find(s => s.sliName === sliName);
    if (!slo) throw new Error(`Unknown SLO: ${sliName}`);

    const windowMs = this.parseWindow(slo.window);
    const current = this.calculateSLI(sliName, windowMs);

    // For 99% SLO, error budget is 1%
    const total = 100 - slo.target;
    const consumed = current !== null ? Math.max(0, slo.target - current) : 0;
    const remaining = total - consumed;

    return {
      total,
      consumed,
      remaining,
      percentConsumed: (consumed / total) * 100,
    };
  }

  // Generate report
  generateReport(): string {
    let report = '\n' + '='.repeat(60) + '\n';
    report += '📊 SLO COMPLIANCE REPORT\n';
    report += '='.repeat(60) + '\n\n';

    for (const slo of this.slos) {
      const compliance = this.checkSLOCompliance(slo.sliName);
      const budget = this.calculateErrorBudget(slo.sliName);

      const icon = compliance.compliant ? '✅' : '❌';
      report += `${icon} ${slo.sliName}\n`;
      report += `   Current: ${compliance.current?.toFixed(2) ?? 'N/A'}\n`;
      report += `   Target: ${slo.target} (${slo.window})\n`;
      report += `   Error Budget: ${budget.remaining.toFixed(2)}% remaining\n\n`;
    }

    return report;
  }
}

// ============================================
// 4. Example Usage
// ============================================

function exampleSLOsSLIs(): void {
  console.log('='.repeat(50));
  console.log('📊 SLOs AND SLIs FOR TESTING');
  console.log('='.repeat(50));

  // SLI definitions
  console.log('\n1️⃣ Test SLI Definitions:\n');
  TEST_SLIS.slice(0, 3).forEach(sli => {
    console.log(`   ${sli.name}`);
    console.log(`     ${sli.description}`);
    console.log(`     Formula: ${sli.formula}`);
  });

  // SLO tracker demo
  console.log('\n2️⃣ SLO Tracking Demo:\n');
  const tracker = new SLOTracker(TEST_SLOS);

  // Simulate data points
  tracker.recordSLI('Test Pass Rate', 99.5);
  tracker.recordSLI('Test Pass Rate', 99.2);
  tracker.recordSLI('Test Pass Rate', 98.8);
  tracker.recordSLI('Flakiness Rate', 0.5);

  console.log(tracker.generateReport());
}

// Run example
exampleSLOsSLIs();

/**
 * EXERCISE:
 * 1. Define SLIs for your test suite
 * 2. Set realistic SLO targets
 * 3. Implement SLO tracking
 * 4. Calculate error budgets
 * 5. Set up alerts for SLO violations
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What's the difference between SLI, SLO, and SLA?
 * A1: SLI is the metric (what you measure), SLO is the target
 *     (what you aim for), SLA is the contract with consequences.
 *
 * Q2: How do you use error budgets?
 * A2: Error budget = allowed failures. When consumed, prioritize
 *     reliability work. When remaining, deploy new features.
 */

/**
 * LEARNING:
 * - SLIs quantify test automation quality
 * - SLOs set clear reliability targets
 * - Error budgets balance reliability and velocity
 * - Track SLOs over time to identify trends
 *
 * ONE LINER:
 * "SLOs: Define reliability, then measure it."
 */

export { SLOTracker, TEST_SLIS, TEST_SLOS };
