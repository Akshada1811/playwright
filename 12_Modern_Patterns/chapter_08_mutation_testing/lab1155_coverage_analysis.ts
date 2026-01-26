/**
 * Lab 1155: Coverage Analysis for Mutation Testing
 *
 * CONCEPT:
 * Coverage analysis in mutation testing helps optimize performance by
 * only running tests that cover mutated code. Understanding coverage
 * modes is key to efficient mutation testing.
 *
 * BULLET POINTS:
 * - Coverage modes: off, all, perTest
 * - Test-mutant mapping
 * - Incremental mutation testing
 * - Coverage-guided optimization
 * - Combining with code coverage
 *
 * EXAMPLES:
 * - Coverage mode comparison
 * - Test mapping analysis
 * - Optimization strategies
 */

// ============================================
// 1. Coverage Analysis Modes
// ============================================

interface CoverageMode {
  name: 'off' | 'all' | 'perTest';
  description: string;
  performance: 'slow' | 'medium' | 'fast';
  accuracy: 'high' | 'medium' | 'low';
  useCase: string;
}

const COVERAGE_MODES: CoverageMode[] = [
  {
    name: 'off',
    description: 'Run all tests for every mutant',
    performance: 'slow',
    accuracy: 'high',
    useCase: 'Small projects or when accuracy is critical',
  },
  {
    name: 'all',
    description: 'Run tests that cover the mutated file',
    performance: 'medium',
    accuracy: 'high',
    useCase: 'Medium projects with good test organization',
  },
  {
    name: 'perTest',
    description: 'Run only tests that cover the mutated line',
    performance: 'fast',
    accuracy: 'medium',
    useCase: 'Large projects where speed is important',
  },
];

// ============================================
// 2. Test-Mutant Mapping
// ============================================

interface TestCoverage {
  testName: string;
  coveredFiles: string[];
  coveredLines: Map<string, number[]>;
}

interface MutantCoverage {
  mutantId: string;
  file: string;
  line: number;
  coveringTests: string[];
}

class CoverageAnalyzer {
  private testCoverage: TestCoverage[] = [];
  private mutantCoverage: MutantCoverage[] = [];

  // Add test coverage data
  addTestCoverage(coverage: TestCoverage): void {
    this.testCoverage.push(coverage);
  }

  // Find tests that cover a specific mutant
  findCoveringTests(file: string, line: number): string[] {
    const coveringTests: string[] = [];

    for (const test of this.testCoverage) {
      const lines = test.coveredLines.get(file);
      if (lines && lines.includes(line)) {
        coveringTests.push(test.testName);
      }
    }

    return coveringTests;
  }

  // Analyze mutant coverage
  analyzeMutant(mutantId: string, file: string, line: number): MutantCoverage {
    const coveringTests = this.findCoveringTests(file, line);

    const coverage: MutantCoverage = {
      mutantId,
      file,
      line,
      coveringTests,
    };

    this.mutantCoverage.push(coverage);
    return coverage;
  }

  // Get optimization statistics
  getOptimizationStats(): {
    totalMutants: number;
    avgTestsPerMutant: number;
    uncoveredMutants: number;
    potentialSpeedup: number;
  } {
    const totalMutants = this.mutantCoverage.length;
    const totalTests = this.testCoverage.length;

    const avgTestsPerMutant = totalMutants > 0
      ? this.mutantCoverage.reduce((sum, m) => sum + m.coveringTests.length, 0) / totalMutants
      : 0;

    const uncoveredMutants = this.mutantCoverage.filter(m => m.coveringTests.length === 0).length;

    // Potential speedup: ratio of tests we can skip
    const potentialSpeedup = totalTests > 0
      ? ((totalTests - avgTestsPerMutant) / totalTests) * 100
      : 0;

    return {
      totalMutants,
      avgTestsPerMutant: Math.round(avgTestsPerMutant * 10) / 10,
      uncoveredMutants,
      potentialSpeedup: Math.round(potentialSpeedup),
    };
  }
}

// ============================================
// 3. Coverage Report
// ============================================

interface CoverageReport {
  mode: string;
  totalTests: number;
  totalMutants: number;
  testsRun: number;
  testsSkipped: number;
  timeWithoutCoverage: number;
  timeWithCoverage: number;
  speedup: string;
}

function generateCoverageReport(
  mode: 'off' | 'all' | 'perTest',
  totalTests: number,
  totalMutants: number,
  avgTestsPerMutant: number
): CoverageReport {
  const testsRun = mode === 'off'
    ? totalTests * totalMutants
    : mode === 'all'
      ? Math.round(totalTests * 0.3 * totalMutants)
      : Math.round(avgTestsPerMutant * totalMutants);

  const testsSkipped = (totalTests * totalMutants) - testsRun;
  const timePerTest = 0.1; // seconds

  const timeWithoutCoverage = totalTests * totalMutants * timePerTest;
  const timeWithCoverage = testsRun * timePerTest;

  const speedup = timeWithoutCoverage > 0
    ? `${((1 - timeWithCoverage / timeWithoutCoverage) * 100).toFixed(0)}%`
    : '0%';

  return {
    mode,
    totalTests,
    totalMutants,
    testsRun,
    testsSkipped,
    timeWithoutCoverage: Math.round(timeWithoutCoverage),
    timeWithCoverage: Math.round(timeWithCoverage),
    speedup,
  };
}

// ============================================
// 4. Stryker Coverage Configuration
// ============================================

const STRYKER_COVERAGE_CONFIG = `
{
  "coverageAnalysis": "perTest",
  "jest": {
    "enableFindRelatedTests": true
  },
  "disableBail": false,
  "timeoutMS": 5000,
  "timeoutFactor": 1.5
}
`;

// ============================================
// 5. Example Usage
// ============================================

function exampleCoverageAnalysis(): void {
  console.log('='.repeat(50));
  console.log('📊 COVERAGE ANALYSIS FOR MUTATION TESTING');
  console.log('='.repeat(50));

  // Coverage modes
  console.log('\n1️⃣ Coverage Modes:\n');
  COVERAGE_MODES.forEach(mode => {
    console.log(`   ${mode.name.toUpperCase()}`);
    console.log(`     Performance: ${mode.performance}`);
    console.log(`     Use case: ${mode.useCase}`);
  });

  // Example analysis
  console.log('\n2️⃣ Coverage Analysis Example:\n');
  const analyzer = new CoverageAnalyzer();

  // Add test coverage
  analyzer.addTestCoverage({
    testName: 'test calculateDiscount',
    coveredFiles: ['src/pricing.ts'],
    coveredLines: new Map([['src/pricing.ts', [10, 11, 12, 15, 16]]]),
  });

  analyzer.addTestCoverage({
    testName: 'test applyTax',
    coveredFiles: ['src/pricing.ts'],
    coveredLines: new Map([['src/pricing.ts', [20, 21, 22]]]),
  });

  // Analyze mutants
  analyzer.analyzeMutant('M1', 'src/pricing.ts', 11);
  analyzer.analyzeMutant('M2', 'src/pricing.ts', 21);
  analyzer.analyzeMutant('M3', 'src/pricing.ts', 30); // Uncovered

  const stats = analyzer.getOptimizationStats();
  console.log(`   Total mutants: ${stats.totalMutants}`);
  console.log(`   Avg tests per mutant: ${stats.avgTestsPerMutant}`);
  console.log(`   Uncovered mutants: ${stats.uncoveredMutants}`);
  console.log(`   Potential speedup: ${stats.potentialSpeedup}%`);

  // Report comparison
  console.log('\n3️⃣ Mode Comparison (100 tests, 500 mutants):\n');
  const modes: Array<'off' | 'all' | 'perTest'> = ['off', 'all', 'perTest'];
  modes.forEach(mode => {
    const report = generateCoverageReport(mode, 100, 500, 5);
    console.log(`   ${mode.toUpperCase()}: ${report.testsRun} test runs, ${report.speedup} faster`);
  });
}

// Run example
exampleCoverageAnalysis();

/**
 * EXERCISE:
 * 1. Enable perTest coverage in Stryker config
 * 2. Analyze coverage report for optimization opportunities
 * 3. Identify uncovered mutants (dead code?)
 * 4. Compare run times with different coverage modes
 * 5. Use incremental mode for faster feedback
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: When should you use 'off' coverage mode?
 * A1: When you have a small test suite, need maximum accuracy,
 *     or suspect coverage analysis is missing test-mutant relationships.
 *
 * Q2: What does an uncovered mutant indicate?
 * A2: Either dead code (no tests execute it) or a test gap.
 *     Investigate to determine which.
 */

/**
 * LEARNING:
 * - Coverage analysis dramatically speeds up mutation testing
 * - perTest mode is fastest but may miss some relationships
 * - Uncovered mutants indicate potential dead code
 * - Balance speed vs accuracy based on project needs
 *
 * ONE LINER:
 * "Coverage analysis: Run fewer tests, find the same bugs."
 */

export { CoverageAnalyzer, COVERAGE_MODES, generateCoverageReport };
