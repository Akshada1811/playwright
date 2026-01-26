/**
 * Lab 1338: Test Execution Optimization
 *
 * CONCEPT:
 * AI-driven optimization analyzes test execution patterns to reduce
 * total run time while maintaining coverage. It uses historical data
 * and ML to make smart decisions about test selection and ordering.
 *
 * BULLET POINTS:
 * - Test selection: Run only impacted tests
 * - Ordering: Fail-fast with critical tests first
 * - Parallelization: Optimal worker distribution
 * - Caching: Reuse test artifacts
 * - Prediction: Skip likely-to-pass tests
 *
 * EXAMPLES:
 * - Run only tests affected by code changes
 * - Prioritize historically failing tests
 * - Cache browser state between tests
 */

// ============================================
// 1. Optimization Types
// ============================================

interface TestMetrics {
  testId: string;
  name: string;
  avgDuration: number;
  failureRate: number;
  lastRun: Date;
  affectedFiles: string[];
  dependencies: string[];
}

interface OptimizationResult {
  selectedTests: string[];
  estimatedDuration: number;
  savingsPercent: number;
  strategy: string;
}

interface CodeChange {
  file: string;
  type: 'added' | 'modified' | 'deleted';
  lines?: number[];
}

// ============================================
// 2. Test Impact Analyzer
// ============================================

class TestImpactAnalyzer {
  private testMetrics: Map<string, TestMetrics> = new Map();

  constructor(metrics: TestMetrics[]) {
    metrics.forEach(m => this.testMetrics.set(m.testId, m));
  }

  // Find tests affected by code changes
  findAffectedTests(changes: CodeChange[]): string[] {
    const changedFiles = changes.map(c => c.file);
    const affected = new Set<string>();

    for (const [testId, metrics] of this.testMetrics) {
      // Check if test's affected files overlap with changes
      const hasOverlap = metrics.affectedFiles.some(f =>
        changedFiles.some(cf => cf.includes(f) || f.includes(cf))
      );

      if (hasOverlap) {
        affected.add(testId);

        // Also add dependent tests
        this.addDependentTests(testId, affected);
      }
    }

    return Array.from(affected);
  }

  private addDependentTests(testId: string, affected: Set<string>): void {
    for (const [id, metrics] of this.testMetrics) {
      if (metrics.dependencies.includes(testId) && !affected.has(id)) {
        affected.add(id);
        this.addDependentTests(id, affected);
      }
    }
  }

  // Get test metrics
  getMetrics(testId: string): TestMetrics | undefined {
    return this.testMetrics.get(testId);
  }
}

// ============================================
// 3. Test Prioritizer
// ============================================

class TestPrioritizer {
  // Prioritize tests for fail-fast execution
  prioritize(tests: TestMetrics[]): TestMetrics[] {
    return [...tests].sort((a, b) => {
      // Higher failure rate first (more likely to fail)
      const failureDiff = b.failureRate - a.failureRate;
      if (Math.abs(failureDiff) > 0.1) return failureDiff;

      // Shorter duration first (faster feedback)
      const durationDiff = a.avgDuration - b.avgDuration;
      if (Math.abs(durationDiff) > 1000) return durationDiff;

      // More recently failed first
      return b.lastRun.getTime() - a.lastRun.getTime();
    });
  }

  // Group tests for optimal parallelization
  groupForParallel(tests: TestMetrics[], workers: number): TestMetrics[][] {
    const groups: TestMetrics[][] = Array.from({ length: workers }, () => []);
    const groupDurations: number[] = new Array(workers).fill(0);

    // Sort by duration descending for better distribution
    const sorted = [...tests].sort((a, b) => b.avgDuration - a.avgDuration);

    for (const test of sorted) {
      // Find group with minimum duration
      const minIndex = groupDurations.indexOf(Math.min(...groupDurations));
      groups[minIndex].push(test);
      groupDurations[minIndex] += test.avgDuration;
    }

    return groups;
  }
}

// ============================================
// 4. Execution Optimizer
// ============================================

class ExecutionOptimizer {
  private impactAnalyzer: TestImpactAnalyzer;
  private prioritizer: TestPrioritizer;
  private allTests: TestMetrics[];

  constructor(tests: TestMetrics[]) {
    this.allTests = tests;
    this.impactAnalyzer = new TestImpactAnalyzer(tests);
    this.prioritizer = new TestPrioritizer();
  }

  // Optimize test selection based on changes
  optimizeForChanges(changes: CodeChange[]): OptimizationResult {
    console.log('\n🔍 Analyzing code changes...');
    changes.forEach(c => console.log(`   ${c.type}: ${c.file}`));

    const affectedIds = this.impactAnalyzer.findAffectedTests(changes);
    const affectedTests = affectedIds
      .map(id => this.impactAnalyzer.getMetrics(id))
      .filter((m): m is TestMetrics => m !== undefined);

    const prioritized = this.prioritizer.prioritize(affectedTests);

    const totalDuration = this.allTests.reduce((sum, t) => sum + t.avgDuration, 0);
    const selectedDuration = prioritized.reduce((sum, t) => sum + t.avgDuration, 0);
    const savings = ((totalDuration - selectedDuration) / totalDuration) * 100;

    console.log(`\n📊 Optimization Results:`);
    console.log(`   Total tests: ${this.allTests.length}`);
    console.log(`   Selected tests: ${prioritized.length}`);
    console.log(`   Estimated savings: ${savings.toFixed(1)}%`);

    return {
      selectedTests: prioritized.map(t => t.testId),
      estimatedDuration: selectedDuration,
      savingsPercent: savings,
      strategy: 'impact-analysis',
    };
  }

  // Optimize for time budget
  optimizeForTimeBudget(maxDuration: number): OptimizationResult {
    console.log(`\n⏱️ Optimizing for ${maxDuration}ms budget...`);

    // Prioritize by failure rate and duration
    const prioritized = this.prioritizer.prioritize(this.allTests);

    const selected: TestMetrics[] = [];
    let totalDuration = 0;

    for (const test of prioritized) {
      if (totalDuration + test.avgDuration <= maxDuration) {
        selected.push(test);
        totalDuration += test.avgDuration;
      }
    }

    const fullDuration = this.allTests.reduce((sum, t) => sum + t.avgDuration, 0);
    const savings = ((fullDuration - totalDuration) / fullDuration) * 100;

    console.log(`   Selected ${selected.length}/${this.allTests.length} tests`);
    console.log(`   Estimated duration: ${totalDuration}ms`);

    return {
      selectedTests: selected.map(t => t.testId),
      estimatedDuration: totalDuration,
      savingsPercent: savings,
      strategy: 'time-budget',
    };
  }

  // Optimize for risk coverage
  optimizeForRisk(riskThreshold: number = 0.3): OptimizationResult {
    console.log(`\n⚠️ Optimizing for risk (threshold: ${riskThreshold})...`);

    // Select tests with failure rate above threshold
    const riskyTests = this.allTests.filter(t => t.failureRate >= riskThreshold);
    const prioritized = this.prioritizer.prioritize(riskyTests);

    const selectedDuration = prioritized.reduce((sum, t) => sum + t.avgDuration, 0);
    const fullDuration = this.allTests.reduce((sum, t) => sum + t.avgDuration, 0);
    const savings = ((fullDuration - selectedDuration) / fullDuration) * 100;

    console.log(`   High-risk tests: ${prioritized.length}`);
    console.log(`   Estimated savings: ${savings.toFixed(1)}%`);

    return {
      selectedTests: prioritized.map(t => t.testId),
      estimatedDuration: selectedDuration,
      savingsPercent: savings,
      strategy: 'risk-based',
    };
  }

  // Get parallel execution plan
  getParallelPlan(tests: string[], workers: number): TestMetrics[][] {
    const metrics = tests
      .map(id => this.impactAnalyzer.getMetrics(id))
      .filter((m): m is TestMetrics => m !== undefined);

    return this.prioritizer.groupForParallel(metrics, workers);
  }
}

// ============================================
// 5. Example Usage
// ============================================

function exampleOptimization() {
  // Sample test metrics
  const tests: TestMetrics[] = [
    { testId: 't1', name: 'login', avgDuration: 2000, failureRate: 0.05, lastRun: new Date(), affectedFiles: ['auth.ts', 'login.ts'], dependencies: [] },
    { testId: 't2', name: 'signup', avgDuration: 3000, failureRate: 0.1, lastRun: new Date(), affectedFiles: ['auth.ts', 'signup.ts'], dependencies: [] },
    { testId: 't3', name: 'dashboard', avgDuration: 4000, failureRate: 0.02, lastRun: new Date(), affectedFiles: ['dashboard.ts'], dependencies: ['t1'] },
    { testId: 't4', name: 'profile', avgDuration: 2500, failureRate: 0.15, lastRun: new Date(), affectedFiles: ['profile.ts', 'user.ts'], dependencies: ['t1'] },
    { testId: 't5', name: 'checkout', avgDuration: 5000, failureRate: 0.2, lastRun: new Date(), affectedFiles: ['cart.ts', 'checkout.ts'], dependencies: [] },
    { testId: 't6', name: 'search', avgDuration: 1500, failureRate: 0.08, lastRun: new Date(), affectedFiles: ['search.ts'], dependencies: [] },
    { testId: 't7', name: 'filter', avgDuration: 1000, failureRate: 0.05, lastRun: new Date(), affectedFiles: ['search.ts', 'filter.ts'], dependencies: ['t6'] },
    { testId: 't8', name: 'payment', avgDuration: 6000, failureRate: 0.25, lastRun: new Date(), affectedFiles: ['payment.ts'], dependencies: ['t5'] },
  ];

  const optimizer = new ExecutionOptimizer(tests);

  console.log('='.repeat(50));
  console.log('⚡ TEST OPTIMIZATION DEMO');
  console.log('='.repeat(50));

  // Optimize based on code changes
  const changes: CodeChange[] = [
    { file: 'src/auth.ts', type: 'modified' },
    { file: 'src/login.ts', type: 'modified' },
  ];

  const result1 = optimizer.optimizeForChanges(changes);
  console.log(`\n   Selected: ${result1.selectedTests.join(', ')}`);

  // Optimize for time budget
  const result2 = optimizer.optimizeForTimeBudget(10000);
  console.log(`\n   Selected: ${result2.selectedTests.join(', ')}`);

  // Get parallel plan
  const plan = optimizer.getParallelPlan(result1.selectedTests, 2);
  console.log('\n📋 Parallel Execution Plan:');
  plan.forEach((group, i) => {
    const duration = group.reduce((sum, t) => sum + t.avgDuration, 0);
    console.log(`   Worker ${i + 1}: ${group.map(t => t.name).join(', ')} (${duration}ms)`);
  });
}

/**
 * EXERCISE:
 * 1. Add ML-based test selection
 * 2. Implement test caching strategies
 * 3. Create adaptive optimization
 * 4. Add coverage-based selection
 * 5. Implement cost-based optimization
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you balance speed vs coverage?
 * A1: Use risk-based selection for critical paths,
 *     run full suite periodically, track coverage
 *     metrics, and alert on coverage drops.
 *
 * Q2: How do you handle test dependencies in optimization?
 * A2: Build dependency graph, ensure prerequisites
 *     run first, group dependent tests together,
 *     and consider transitive dependencies.
 */

/**
 * LEARNING:
 * - Impact analysis reduces unnecessary tests
 * - Prioritization enables fail-fast feedback
 * - Parallel grouping optimizes resource usage
 * - Historical data improves predictions
 *
 * ONE LINER:
 * "Optimization: Run smarter, not harder."
 */

export { ExecutionOptimizer, TestImpactAnalyzer, TestPrioritizer };
