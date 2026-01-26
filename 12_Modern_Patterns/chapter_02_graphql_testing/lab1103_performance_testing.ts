/**
 * Lab 1103: GraphQL Performance Testing
 *
 * CONCEPT:
 * GraphQL's flexibility can lead to performance issues like N+1 queries,
 * deep nesting, and over-fetching. Learn to identify and test for these
 * issues, measure query complexity, and ensure API performance.
 *
 * BULLET POINTS:
 * - Query complexity analysis
 * - N+1 query detection
 * - Response time measurement
 * - Load testing GraphQL
 * - Performance budgets
 *
 * EXAMPLES:
 * - Complexity calculator
 * - Performance metrics
 * - Load test scenarios
 */

// ============================================
// 1. Query Complexity Analysis
// ============================================

interface ComplexityRule {
  type: string;
  field: string;
  complexity: number;
  multiplier?: string;
}

const COMPLEXITY_RULES: ComplexityRule[] = [
  { type: 'Query', field: 'user', complexity: 1 },
  { type: 'Query', field: 'users', complexity: 10, multiplier: 'first' },
  { type: 'User', field: 'posts', complexity: 5, multiplier: 'first' },
  { type: 'User', field: 'friends', complexity: 10, multiplier: 'first' },
  { type: 'Post', field: 'comments', complexity: 3, multiplier: 'first' },
];

class QueryComplexityAnalyzer {
  private rules: Map<string, ComplexityRule> = new Map();
  private maxComplexity: number;

  constructor(rules: ComplexityRule[], maxComplexity: number = 100) {
    rules.forEach(r => this.rules.set(`${r.type}.${r.field}`, r));
    this.maxComplexity = maxComplexity;
  }

  analyze(query: string): {
    complexity: number;
    allowed: boolean;
    breakdown: { field: string; cost: number }[];
  } {
    const breakdown: { field: string; cost: number }[] = [];
    let totalComplexity = 0;

    // Simplified parsing - in real implementation use graphql-js
    const fieldMatches = query.match(/\w+(?=\s*[{(]|\s*$)/g) || [];

    fieldMatches.forEach(field => {
      // Check all type combinations
      for (const [key, rule] of this.rules) {
        if (key.endsWith(`.${field}`)) {
          const cost = rule.complexity;
          breakdown.push({ field: key, cost });
          totalComplexity += cost;
          break;
        }
      }
    });

    return {
      complexity: totalComplexity,
      allowed: totalComplexity <= this.maxComplexity,
      breakdown,
    };
  }
}

// ============================================
// 2. Performance Metrics
// ============================================

interface QueryMetrics {
  queryName: string;
  responseTime: number;
  dataSize: number;
  resolverCalls: number;
  cacheHits: number;
  cacheMisses: number;
}

class GraphQLPerformanceMonitor {
  private metrics: QueryMetrics[] = [];

  recordMetric(metric: QueryMetrics): void {
    this.metrics.push(metric);
  }

  getAverageResponseTime(): number {
    if (this.metrics.length === 0) return 0;
    const total = this.metrics.reduce((sum, m) => sum + m.responseTime, 0);
    return total / this.metrics.length;
  }

  getSlowQueries(threshold: number): QueryMetrics[] {
    return this.metrics.filter(m => m.responseTime > threshold);
  }

  getCacheEfficiency(): number {
    const totalHits = this.metrics.reduce((sum, m) => sum + m.cacheHits, 0);
    const totalMisses = this.metrics.reduce((sum, m) => sum + m.cacheMisses, 0);
    const total = totalHits + totalMisses;
    return total > 0 ? (totalHits / total) * 100 : 0;
  }

  generateReport(): string {
    const lines: string[] = [];
    lines.push('# GraphQL Performance Report\n');
    lines.push(`**Total Queries:** ${this.metrics.length}`);
    lines.push(`**Avg Response Time:** ${this.getAverageResponseTime().toFixed(2)}ms`);
    lines.push(`**Cache Efficiency:** ${this.getCacheEfficiency().toFixed(1)}%`);

    const slow = this.getSlowQueries(1000);
    if (slow.length > 0) {
      lines.push(`\n## Slow Queries (>1s)\n`);
      slow.forEach(m => {
        lines.push(`- ${m.queryName}: ${m.responseTime}ms`);
      });
    }

    return lines.join('\n');
  }
}

// ============================================
// 3. N+1 Query Detector
// ============================================

interface QueryLog {
  query: string;
  timestamp: number;
  duration: number;
}

class NPlusOneDetector {
  private queryLogs: QueryLog[] = [];
  private threshold: number;

  constructor(threshold: number = 5) {
    this.threshold = threshold;
  }

  logQuery(query: string, duration: number): void {
    this.queryLogs.push({
      query,
      timestamp: Date.now(),
      duration,
    });
  }

  detectNPlusOne(): { detected: boolean; pattern: string; count: number }[] {
    const patterns: Map<string, number> = new Map();

    // Group similar queries
    this.queryLogs.forEach(log => {
      // Normalize query (remove IDs)
      const normalized = log.query.replace(/\d+/g, 'N');
      patterns.set(normalized, (patterns.get(normalized) || 0) + 1);
    });

    // Find patterns that exceed threshold
    const issues: { detected: boolean; pattern: string; count: number }[] = [];
    patterns.forEach((count, pattern) => {
      if (count >= this.threshold) {
        issues.push({
          detected: true,
          pattern: pattern.substring(0, 50) + '...',
          count,
        });
      }
    });

    return issues;
  }

  clear(): void {
    this.queryLogs = [];
  }
}

// ============================================
// 4. Load Test Configuration
// ============================================

interface LoadTestScenario {
  name: string;
  query: string;
  variables?: Record<string, unknown>;
  rps: number;
  duration: string;
  thresholds: {
    p95: number;
    p99: number;
    errorRate: number;
  };
}

const LOAD_TEST_SCENARIOS: LoadTestScenario[] = [
  {
    name: 'Simple Query',
    query: 'query { user(id: "1") { name email } }',
    rps: 100,
    duration: '1m',
    thresholds: { p95: 200, p99: 500, errorRate: 0.01 },
  },
  {
    name: 'Complex Query',
    query: 'query { users(first: 10) { name posts(first: 5) { title } } }',
    rps: 50,
    duration: '1m',
    thresholds: { p95: 500, p99: 1000, errorRate: 0.01 },
  },
  {
    name: 'Mutation',
    query: 'mutation { createUser(input: { name: "Test" }) { id } }',
    rps: 20,
    duration: '1m',
    thresholds: { p95: 300, p99: 800, errorRate: 0.01 },
  },
];

// ============================================
// 5. Performance Budget
// ============================================

interface PerformanceBudget {
  metric: string;
  budget: number;
  unit: string;
  current?: number;
}

const GRAPHQL_PERFORMANCE_BUDGET: PerformanceBudget[] = [
  { metric: 'Query Complexity', budget: 100, unit: 'points' },
  { metric: 'Max Depth', budget: 5, unit: 'levels' },
  { metric: 'Response Time (p95)', budget: 500, unit: 'ms' },
  { metric: 'Response Size', budget: 100, unit: 'KB' },
  { metric: 'Resolver Calls', budget: 50, unit: 'calls' },
];

// ============================================
// 6. Example Usage
// ============================================

function exampleGraphQLPerformance(): void {
  console.log('='.repeat(60));
  console.log('⚡ GRAPHQL PERFORMANCE TESTING');
  console.log('='.repeat(60));

  // 1. Complexity analysis
  console.log('\n1️⃣ Query Complexity Analysis:\n');
  const analyzer = new QueryComplexityAnalyzer(COMPLEXITY_RULES, 100);
  const query = '{ users(first: 10) { name posts(first: 5) { title } } }';
  const analysis = analyzer.analyze(query);
  console.log(`   Query complexity: ${analysis.complexity}`);
  console.log(`   Allowed: ${analysis.allowed}`);

  // 2. Performance monitoring
  console.log('\n2️⃣ Performance Monitoring:\n');
  const monitor = new GraphQLPerformanceMonitor();
  monitor.recordMetric({
    queryName: 'GetUsers',
    responseTime: 150,
    dataSize: 2048,
    resolverCalls: 12,
    cacheHits: 8,
    cacheMisses: 4,
  });
  console.log(`   Avg response time: ${monitor.getAverageResponseTime()}ms`);
  console.log(`   Cache efficiency: ${monitor.getCacheEfficiency()}%`);

  // 3. N+1 detection
  console.log('\n3️⃣ N+1 Query Detection:\n');
  const detector = new NPlusOneDetector(3);
  for (let i = 0; i < 10; i++) {
    detector.logQuery(`SELECT * FROM users WHERE id = ${i}`, 5);
  }
  const issues = detector.detectNPlusOne();
  console.log(`   N+1 issues found: ${issues.length}`);

  // 4. Load test scenarios
  console.log('\n4️⃣ Load Test Scenarios:\n');
  LOAD_TEST_SCENARIOS.forEach(s => {
    console.log(`   ${s.name}: ${s.rps} RPS for ${s.duration}`);
  });

  // 5. Performance budget
  console.log('\n5️⃣ Performance Budget:\n');
  GRAPHQL_PERFORMANCE_BUDGET.forEach(b => {
    console.log(`   ${b.metric}: ${b.budget} ${b.unit}`);
  });
}

// Run example
exampleGraphQLPerformance();

/**
 * EXERCISE:
 * 1. Analyze query complexity
 * 2. Set up performance monitoring
 * 3. Detect N+1 queries
 * 4. Run load tests
 * 5. Define performance budgets
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do I prevent expensive queries?
 * A1: Implement query complexity limits, depth
 *     limits, and rate limiting. Reject queries
 *     that exceed thresholds.
 *
 * Q2: What causes N+1 queries in GraphQL?
 * A2: Resolving lists where each item triggers
 *     a separate database query. Use DataLoader
 *     to batch and cache requests.
 */

/**
 * LEARNING:
 * - Analyze query complexity
 * - Monitor performance metrics
 * - Detect N+1 patterns
 * - Set performance budgets
 *
 * ONE LINER:
 * "GraphQL flexibility requires performance vigilance."
 */

export { QueryComplexityAnalyzer, GraphQLPerformanceMonitor, NPlusOneDetector };
