/**
 * Lab 1154: Measuring Test Effectiveness
 *
 * CONCEPT:
 * Test effectiveness measures how well your tests detect bugs. Mutation
 * testing provides a concrete metric: the mutation score. This lab shows
 * how to analyze and improve test effectiveness.
 *
 * BULLET POINTS:
 * - Mutation score vs code coverage
 * - Identifying weak tests
 * - Improving test assertions
 * - Test quality metrics
 * - Continuous improvement
 *
 * EXAMPLES:
 * - Weak vs strong test comparison
 * - Test improvement patterns
 * - Effectiveness metrics
 */

// ============================================
// 1. Test Effectiveness Metrics
// ============================================

interface TestEffectivenessMetrics {
  codeCoverage: number;
  mutationScore: number;
  testsCount: number;
  assertionsPerTest: number;
  boundaryTestsRatio: number;
  edgeCasesCovered: number;
}

interface TestQualityReport {
  metrics: TestEffectivenessMetrics;
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
  recommendations: string[];
}

// ============================================
// 2. Example: Weak vs Strong Tests
// ============================================

// Function to test
function calculateShipping(weight: number, distance: number, express: boolean): number {
  const baseRate = 5;
  let cost = baseRate;

  if (weight > 10) {
    cost += (weight - 10) * 0.5;
  }

  if (distance > 100) {
    cost += (distance - 100) * 0.1;
  }

  if (express) {
    cost *= 1.5;
  }

  return Math.round(cost * 100) / 100;
}

// WEAK TESTS - Low mutation score
const weakTests = {
  'calculates shipping': () => {
    const result = calculateShipping(15, 150, true);
    // Only checks that result is a number
    return typeof result === 'number';
  },

  'handles express': () => {
    const result = calculateShipping(5, 50, true);
    // Only checks result is positive
    return result > 0;
  },
};

// STRONG TESTS - High mutation score
const strongTests = {
  'base rate for light, short, standard': () => {
    const result = calculateShipping(5, 50, false);
    return result === 5; // Exact value
  },

  'weight surcharge kicks in at 10kg': () => {
    const at10 = calculateShipping(10, 50, false);
    const at11 = calculateShipping(11, 50, false);
    return at10 === 5 && at11 === 5.5; // Boundary test
  },

  'distance surcharge kicks in at 100km': () => {
    const at100 = calculateShipping(5, 100, false);
    const at101 = calculateShipping(5, 101, false);
    return at100 === 5 && at101 === 5.1; // Boundary test
  },

  'express multiplies by 1.5': () => {
    const standard = calculateShipping(5, 50, false);
    const express = calculateShipping(5, 50, true);
    return express === standard * 1.5; // Relationship test
  },

  'all surcharges combined': () => {
    // weight: 15 (5 extra kg * 0.5 = 2.5)
    // distance: 150 (50 extra km * 0.1 = 5)
    // base: 5, total before express: 12.5
    // express: 12.5 * 1.5 = 18.75
    const result = calculateShipping(15, 150, true);
    return result === 18.75;
  },
};

// ============================================
// 3. Test Effectiveness Analyzer
// ============================================

class TestEffectivenessAnalyzer {
  private metrics: TestEffectivenessMetrics;

  constructor() {
    this.metrics = {
      codeCoverage: 0,
      mutationScore: 0,
      testsCount: 0,
      assertionsPerTest: 0,
      boundaryTestsRatio: 0,
      edgeCasesCovered: 0,
    };
  }

  analyze(
    codeCoverage: number,
    mutationScore: number,
    testsCount: number,
    totalAssertions: number,
    boundaryTests: number,
    edgeCases: number
  ): TestQualityReport {
    this.metrics = {
      codeCoverage,
      mutationScore,
      testsCount,
      assertionsPerTest: testsCount > 0 ? totalAssertions / testsCount : 0,
      boundaryTestsRatio: testsCount > 0 ? boundaryTests / testsCount : 0,
      edgeCasesCovered: edgeCases,
    };

    return {
      metrics: this.metrics,
      grade: this.calculateGrade(),
      recommendations: this.getRecommendations(),
    };
  }

  private calculateGrade(): 'A' | 'B' | 'C' | 'D' | 'F' {
    const { mutationScore, assertionsPerTest, boundaryTestsRatio } = this.metrics;

    // Weighted score
    const score =
      mutationScore * 0.5 +
      Math.min(assertionsPerTest * 10, 30) +
      boundaryTestsRatio * 20;

    if (score >= 80) return 'A';
    if (score >= 70) return 'B';
    if (score >= 60) return 'C';
    if (score >= 50) return 'D';
    return 'F';
  }

  private getRecommendations(): string[] {
    const recommendations: string[] = [];
    const { codeCoverage, mutationScore, assertionsPerTest, boundaryTestsRatio } = this.metrics;

    if (codeCoverage > 80 && mutationScore < 60) {
      recommendations.push(
        'High coverage but low mutation score: Tests execute code but don\'t verify behavior. Add specific assertions.'
      );
    }

    if (assertionsPerTest < 2) {
      recommendations.push(
        'Low assertions per test: Each test should verify multiple aspects. Add more assertions.'
      );
    }

    if (boundaryTestsRatio < 0.2) {
      recommendations.push(
        'Few boundary tests: Add tests for edge cases (0, 1, max, min, boundaries).'
      );
    }

    if (mutationScore < 70) {
      recommendations.push(
        'Mutation score below 70%: Review surviving mutants and add targeted tests.'
      );
    }

    if (recommendations.length === 0) {
      recommendations.push('Test suite is effective! Continue maintaining quality.');
    }

    return recommendations;
  }
}

// ============================================
// 4. Test Improvement Patterns
// ============================================

const TEST_IMPROVEMENT_PATTERNS = [
  {
    pattern: 'Exact Value Assertions',
    weak: 'expect(result).toBeTruthy()',
    strong: 'expect(result).toBe(42)',
    reason: 'Truthy passes for any non-zero value',
  },
  {
    pattern: 'Boundary Testing',
    weak: 'test with value 15 (middle of range)',
    strong: 'test with values 9, 10, 11 (around boundary)',
    reason: 'Boundary mutations often survive',
  },
  {
    pattern: 'Relationship Testing',
    weak: 'expect(express).toBeGreaterThan(standard)',
    strong: 'expect(express).toBe(standard * 1.5)',
    reason: 'Exact relationship catches arithmetic mutations',
  },
  {
    pattern: 'Negative Testing',
    weak: 'only test happy path',
    strong: 'test invalid inputs, errors, edge cases',
    reason: 'Error handling code needs tests too',
  },
  {
    pattern: 'State Verification',
    weak: 'only check return value',
    strong: 'check return value AND side effects',
    reason: 'Statement deletion mutations may survive',
  },
];

// ============================================
// 5. Example Usage
// ============================================

function exampleTestEffectiveness(): void {
  console.log('='.repeat(50));
  console.log('📊 TEST EFFECTIVENESS ANALYSIS');
  console.log('='.repeat(50));

  const analyzer = new TestEffectivenessAnalyzer();

  // Weak test suite
  console.log('\n❌ Weak Test Suite:');
  const weakReport = analyzer.analyze(85, 45, 10, 12, 1, 2);
  console.log(`   Coverage: 85%, Mutation Score: 45%`);
  console.log(`   Grade: ${weakReport.grade}`);
  console.log(`   Issues: ${weakReport.recommendations[0]}`);

  // Strong test suite
  console.log('\n✅ Strong Test Suite:');
  const strongReport = analyzer.analyze(90, 85, 20, 60, 8, 10);
  console.log(`   Coverage: 90%, Mutation Score: 85%`);
  console.log(`   Grade: ${strongReport.grade}`);
  console.log(`   Status: ${strongReport.recommendations[0]}`);

  // Improvement patterns
  console.log('\n📈 Improvement Patterns:');
  TEST_IMPROVEMENT_PATTERNS.slice(0, 3).forEach(p => {
    console.log(`   ${p.pattern}:`);
    console.log(`     Weak: ${p.weak}`);
    console.log(`     Strong: ${p.strong}`);
  });
}

// Run example
exampleTestEffectiveness();

/**
 * EXERCISE:
 * 1. Run mutation testing on your test suite
 * 2. Compare code coverage vs mutation score
 * 3. Identify tests with low assertion counts
 * 4. Add boundary tests for numeric comparisons
 * 5. Replace truthy/falsy checks with exact values
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: Why can you have 100% coverage but low mutation score?
 * A1: Coverage only measures execution, not verification.
 *     Tests that execute code without asserting behavior
 *     will have high coverage but miss mutations.
 *
 * Q2: What's a good mutation score target?
 * A2: 80%+ is excellent, 70%+ is good, below 60% needs work.
 *     Some mutations are equivalent (same behavior), so
 *     100% is often not achievable or necessary.
 */

/**
 * LEARNING:
 * - Mutation score > code coverage for quality
 * - Exact assertions kill more mutants
 * - Boundary tests are essential
 * - Review surviving mutants to improve tests
 *
 * ONE LINER:
 * "Test effectiveness: It's not about running code, it's about catching bugs."
 */

export { TestEffectivenessAnalyzer, calculateShipping, TEST_IMPROVEMENT_PATTERNS };
