/**
 * Lab 1158: Mutation Testing Optimization
 *
 * CONCEPT:
 * Mutation testing can be slow for large codebases. This lab covers
 * optimization strategies to make it practical for real-world projects
 * without sacrificing quality.
 *
 * BULLET POINTS:
 * - Concurrency and parallelization
 * - Mutator selection
 * - File/directory filtering
 * - Timeout optimization
 * - Incremental testing
 *
 * EXAMPLES:
 * - Performance tuning configurations
 * - Selective mutation strategies
 * - Resource optimization
 */

// ============================================
// 1. Optimization Strategies
// ============================================

interface OptimizationStrategy {
  name: string;
  impact: 'high' | 'medium' | 'low';
  tradeoff: string;
  config: string;
}

const OPTIMIZATION_STRATEGIES: OptimizationStrategy[] = [
  {
    name: 'Increase Concurrency',
    impact: 'high',
    tradeoff: 'More CPU/memory usage',
    config: '"concurrency": 8',
  },
  {
    name: 'Use perTest Coverage',
    impact: 'high',
    tradeoff: 'Slight accuracy reduction',
    config: '"coverageAnalysis": "perTest"',
  },
  {
    name: 'Enable Incremental Mode',
    impact: 'high',
    tradeoff: 'Only tests changed files',
    config: '"incremental": true',
  },
  {
    name: 'Reduce Timeout',
    impact: 'medium',
    tradeoff: 'May miss slow mutants',
    config: '"timeoutMS": 5000',
  },
  {
    name: 'Exclude Mutators',
    impact: 'medium',
    tradeoff: 'Fewer mutation types tested',
    config: '"excludedMutations": ["StringLiteral"]',
  },
  {
    name: 'Filter Files',
    impact: 'medium',
    tradeoff: 'Less code coverage',
    config: '"mutate": ["src/core/**/*.ts"]',
  },
  {
    name: 'Disable Type Checking',
    impact: 'low',
    tradeoff: 'May create invalid mutants',
    config: '"checkers": []',
  },
];

// ============================================
// 2. Optimized Stryker Configuration
// ============================================

const OPTIMIZED_CONFIG = `
{
  "$schema": "./node_modules/@stryker-mutator/core/schema/stryker-schema.json",

  // Performance settings
  "concurrency": 8,
  "coverageAnalysis": "perTest",
  "incremental": true,
  "incrementalFile": ".stryker-tmp/incremental.json",

  // Timeout settings
  "timeoutMS": 5000,
  "timeoutFactor": 1.5,

  // Mutator optimization
  "mutator": {
    "excludedMutations": [
      "StringLiteral",
      "ObjectLiteral"
    ]
  },

  // File filtering
  "mutate": [
    "src/**/*.ts",
    "!src/**/*.spec.ts",
    "!src/**/*.test.ts",
    "!src/**/__mocks__/**",
    "!src/**/index.ts"
  ],

  // Test runner optimization
  "jest": {
    "enableFindRelatedTests": true,
    "config": {
      "testTimeout": 5000
    }
  },

  // Disable bail for more accurate results
  "disableBail": false,

  // Reporters (dashboard is optional)
  "reporters": ["html", "progress"]
}
`;

// ============================================
// 3. Performance Calculator
// ============================================

interface PerformanceEstimate {
  totalMutants: number;
  testsPerMutant: number;
  timePerTest: number;
  concurrency: number;
  estimatedTime: number;
  estimatedTimeFormatted: string;
}

class MutationPerformanceCalculator {
  static estimate(
    totalMutants: number,
    totalTests: number,
    avgTestTime: number,
    concurrency: number,
    coverageMode: 'off' | 'all' | 'perTest'
  ): PerformanceEstimate {
    // Estimate tests per mutant based on coverage mode
    let testsPerMutant: number;
    switch (coverageMode) {
      case 'off':
        testsPerMutant = totalTests;
        break;
      case 'all':
        testsPerMutant = Math.round(totalTests * 0.3);
        break;
      case 'perTest':
        testsPerMutant = Math.round(totalTests * 0.1);
        break;
    }

    const totalTestRuns = totalMutants * testsPerMutant;
    const estimatedTime = (totalTestRuns * avgTestTime) / concurrency;

    return {
      totalMutants,
      testsPerMutant,
      timePerTest: avgTestTime,
      concurrency,
      estimatedTime: Math.round(estimatedTime),
      estimatedTimeFormatted: this.formatTime(estimatedTime),
    };
  }

  static formatTime(seconds: number): string {
    if (seconds < 60) return `${seconds}s`;
    if (seconds < 3600) return `${Math.round(seconds / 60)}m`;
    return `${Math.round(seconds / 3600)}h ${Math.round((seconds % 3600) / 60)}m`;
  }

  static suggestOptimizations(estimate: PerformanceEstimate): string[] {
    const suggestions: string[] = [];

    if (estimate.estimatedTime > 3600) {
      suggestions.push('Consider using incremental mode for PR checks');
      suggestions.push('Run full mutation testing only nightly');
    }

    if (estimate.testsPerMutant > 50) {
      suggestions.push('Enable perTest coverage analysis');
    }

    if (estimate.concurrency < 4) {
      suggestions.push('Increase concurrency to use more CPU cores');
    }

    if (estimate.timePerTest > 0.5) {
      suggestions.push('Optimize slow tests to speed up mutation testing');
    }

    return suggestions;
  }
}

// ============================================
// 4. Selective Mutation Strategies
// ============================================

const SELECTIVE_STRATEGIES = {
  // Only mutate critical business logic
  criticalOnly: {
    mutate: [
      'src/core/**/*.ts',
      'src/services/**/*.ts',
      '!src/**/*.dto.ts',
      '!src/**/*.entity.ts',
    ],
    description: 'Focus on business logic, skip DTOs and entities',
  },

  // Only mutate changed files (for PRs)
  changedOnly: {
    incremental: true,
    since: 'main',
    description: 'Only test mutations in files changed since main branch',
  },

  // Exclude low-value mutations
  highValueOnly: {
    excludedMutations: [
      'StringLiteral',
      'ObjectLiteral',
      'ArrayDeclaration',
    ],
    description: 'Skip mutations that rarely reveal bugs',
  },
};

// ============================================
// 5. Example Usage
// ============================================

function exampleOptimization(): void {
  console.log('='.repeat(50));
  console.log('⚡ MUTATION TESTING OPTIMIZATION');
  console.log('='.repeat(50));

  // Strategies
  console.log('\n1️⃣ Optimization Strategies:\n');
  OPTIMIZATION_STRATEGIES.filter(s => s.impact === 'high').forEach(s => {
    console.log(`   ${s.name} (${s.impact} impact)`);
    console.log(`     Config: ${s.config}`);
    console.log(`     Tradeoff: ${s.tradeoff}`);
  });

  // Performance estimate
  console.log('\n2️⃣ Performance Estimate:\n');

  const beforeOptimization = MutationPerformanceCalculator.estimate(
    500, // mutants
    200, // tests
    0.1, // 100ms per test
    1,   // single thread
    'off'
  );
  console.log(`   Before: ${beforeOptimization.estimatedTimeFormatted}`);

  const afterOptimization = MutationPerformanceCalculator.estimate(
    500, // mutants
    200, // tests
    0.1, // 100ms per test
    8,   // 8 threads
    'perTest'
  );
  console.log(`   After:  ${afterOptimization.estimatedTimeFormatted}`);

  const speedup = Math.round(beforeOptimization.estimatedTime / afterOptimization.estimatedTime);
  console.log(`   Speedup: ${speedup}x faster!`);

  // Suggestions
  console.log('\n3️⃣ Optimization Suggestions:\n');
  const suggestions = MutationPerformanceCalculator.suggestOptimizations(beforeOptimization);
  suggestions.forEach(s => console.log(`   • ${s}`));
}

// Run example
exampleOptimization();

/**
 * EXERCISE:
 * 1. Measure your current mutation testing time
 * 2. Apply high-impact optimizations
 * 3. Compare before/after performance
 * 4. Find the right balance for your project
 * 5. Set up incremental mode for PRs
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What's the most impactful optimization?
 * A1: Incremental mode + perTest coverage + high concurrency
 *     together can provide 10-100x speedup.
 *
 * Q2: When should you run full mutation testing?
 * A2: Nightly or weekly on main branch. Use incremental
 *     mode for PR checks to get fast feedback.
 */

/**
 * LEARNING:
 * - Optimization is essential for large codebases
 * - Incremental mode is key for CI integration
 * - Balance speed vs thoroughness
 * - Monitor and tune based on results
 *
 * ONE LINER:
 * "Optimize mutation testing: Fast feedback without sacrificing quality."
 */

export { MutationPerformanceCalculator, OPTIMIZATION_STRATEGIES, SELECTIVE_STRATEGIES };
