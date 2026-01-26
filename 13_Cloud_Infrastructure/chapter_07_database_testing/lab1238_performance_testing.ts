/**
 * Lab 1238: Database Performance Testing
 *
 * CONCEPT:
 * Database performance testing measures query execution time, throughput,
 * and resource usage. It helps identify slow queries, missing indexes,
 * and scalability issues before they impact production.
 *
 * BULLET POINTS:
 * - Query execution time measurement
 * - EXPLAIN ANALYZE for query plans
 * - Index effectiveness testing
 * - Connection pool testing
 * - Load testing databases
 *
 * EXAMPLES:
 * - Query benchmark tests
 * - Index performance comparison
 * - Concurrent connection testing
 */

// ============================================
// 1. Query Performance Metrics
// ============================================

interface QueryMetrics {
  query: string;
  executionTime: number; // ms
  rowsReturned: number;
  rowsScanned: number;
  indexUsed: boolean;
  indexName?: string;
}

interface PerformanceThreshold {
  maxExecutionTime: number; // ms
  maxRowsScanned: number;
  requireIndex: boolean;
}

// ============================================
// 2. Database Performance Tester
// ============================================

class DatabasePerformanceTester {
  private results: QueryMetrics[] = [];
  private thresholds: PerformanceThreshold;

  constructor(thresholds: PerformanceThreshold = {
    maxExecutionTime: 100,
    maxRowsScanned: 10000,
    requireIndex: true,
  }) {
    this.thresholds = thresholds;
  }

  // Benchmark a query
  async benchmarkQuery(query: string, iterations: number = 10): Promise<QueryMetrics> {
    console.log(`⏱️ Benchmarking query (${iterations} iterations)...`);
    console.log(`   ${query.slice(0, 50)}...`);

    const times: number[] = [];

    for (let i = 0; i < iterations; i++) {
      const start = performance.now();
      // In real implementation: await db.query(query)
      await new Promise(resolve => setTimeout(resolve, Math.random() * 10));
      times.push(performance.now() - start);
    }

    const avgTime = times.reduce((a, b) => a + b, 0) / times.length;

    const metrics: QueryMetrics = {
      query,
      executionTime: avgTime,
      rowsReturned: 100, // Mock
      rowsScanned: 100, // Mock
      indexUsed: true, // Mock
      indexName: 'idx_example',
    };

    this.results.push(metrics);
    console.log(`   ✅ Avg: ${avgTime.toFixed(2)}ms`);
    return metrics;
  }

  // Analyze query plan
  async analyzeQueryPlan(query: string): Promise<{
    planType: string;
    cost: number;
    indexUsed: boolean;
    warnings: string[];
  }> {
    console.log(`📊 Analyzing query plan...`);
    // In real implementation: EXPLAIN ANALYZE query

    return {
      planType: 'Index Scan',
      cost: 10.5,
      indexUsed: true,
      warnings: [],
    };
  }

  // Test index effectiveness
  async testIndexEffectiveness(
    query: string,
    indexName: string
  ): Promise<{ withIndex: number; withoutIndex: number; improvement: number }> {
    console.log(`📈 Testing index effectiveness: ${indexName}...`);

    // Benchmark with index
    const withIndex = await this.benchmarkQuery(query, 5);

    // In real implementation: DROP INDEX, benchmark, CREATE INDEX
    const withoutIndexTime = withIndex.executionTime * 5; // Mock slower

    const improvement = ((withoutIndexTime - withIndex.executionTime) / withoutIndexTime) * 100;

    console.log(`   With index: ${withIndex.executionTime.toFixed(2)}ms`);
    console.log(`   Without index: ${withoutIndexTime.toFixed(2)}ms`);
    console.log(`   Improvement: ${improvement.toFixed(1)}%`);

    return {
      withIndex: withIndex.executionTime,
      withoutIndex: withoutIndexTime,
      improvement,
    };
  }

  // Test concurrent connections
  async testConcurrentConnections(
    query: string,
    concurrency: number
  ): Promise<{ avgTime: number; maxTime: number; errors: number }> {
    console.log(`🔄 Testing ${concurrency} concurrent connections...`);

    const times: number[] = [];
    let errors = 0;

    const promises = Array(concurrency).fill(null).map(async () => {
      const start = performance.now();
      try {
        // In real implementation: execute query
        await new Promise(resolve => setTimeout(resolve, Math.random() * 50));
        times.push(performance.now() - start);
      } catch {
        errors++;
      }
    });

    await Promise.all(promises);

    const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
    const maxTime = Math.max(...times);

    console.log(`   Avg: ${avgTime.toFixed(2)}ms, Max: ${maxTime.toFixed(2)}ms, Errors: ${errors}`);

    return { avgTime, maxTime, errors };
  }

  // Check against thresholds
  checkThresholds(metrics: QueryMetrics): { passed: boolean; violations: string[] } {
    const violations: string[] = [];

    if (metrics.executionTime > this.thresholds.maxExecutionTime) {
      violations.push(`Execution time ${metrics.executionTime}ms > ${this.thresholds.maxExecutionTime}ms`);
    }
    if (metrics.rowsScanned > this.thresholds.maxRowsScanned) {
      violations.push(`Rows scanned ${metrics.rowsScanned} > ${this.thresholds.maxRowsScanned}`);
    }
    if (this.thresholds.requireIndex && !metrics.indexUsed) {
      violations.push('No index used');
    }

    return { passed: violations.length === 0, violations };
  }

  // Generate report
  generateReport(): string {
    let report = '\n' + '='.repeat(50) + '\n';
    report += '📊 DATABASE PERFORMANCE REPORT\n';
    report += '='.repeat(50) + '\n\n';

    for (const metrics of this.results) {
      const check = this.checkThresholds(metrics);
      const icon = check.passed ? '✅' : '⚠️';

      report += `${icon} ${metrics.query.slice(0, 40)}...\n`;
      report += `   Time: ${metrics.executionTime.toFixed(2)}ms\n`;
      report += `   Index: ${metrics.indexUsed ? metrics.indexName : 'None'}\n`;

      if (check.violations.length > 0) {
        report += `   Violations: ${check.violations.join(', ')}\n`;
      }
      report += '\n';
    }

    return report;
  }
}

// ============================================
// 3. Example Usage
// ============================================

async function exampleDatabasePerformanceTesting(): Promise<void> {
  console.log('='.repeat(50));
  console.log('⚡ DATABASE PERFORMANCE TESTING');
  console.log('='.repeat(50));

  const tester = new DatabasePerformanceTester();

  // Benchmark queries
  console.log('\n1️⃣ Query Benchmarks:\n');
  await tester.benchmarkQuery('SELECT * FROM users WHERE email = $1');
  await tester.benchmarkQuery('SELECT * FROM orders WHERE user_id = $1');

  // Concurrent connections
  console.log('\n2️⃣ Concurrent Connections:\n');
  await tester.testConcurrentConnections('SELECT 1', 10);

  // Report
  console.log(tester.generateReport());
}

// Run example
exampleDatabasePerformanceTesting();

/**
 * EXERCISE:
 * 1. Benchmark critical queries
 * 2. Analyze query plans with EXPLAIN
 * 3. Test index effectiveness
 * 4. Test concurrent connections
 * 5. Set and enforce performance thresholds
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you identify slow queries?
 * A1: Use EXPLAIN ANALYZE, check execution time, look for
 *     sequential scans on large tables, missing indexes.
 *
 * Q2: What's a good query performance threshold?
 * A2: Depends on use case. For web apps: <100ms for reads,
 *     <500ms for writes. Always use indexes for large tables.
 */

/**
 * LEARNING:
 * - Benchmark queries with multiple iterations
 * - Use EXPLAIN ANALYZE to understand query plans
 * - Test with realistic data volumes
 * - Set performance thresholds and enforce in CI
 *
 * ONE LINER:
 * "Database performance: Measure, optimize, repeat."
 */

export { DatabasePerformanceTester };
