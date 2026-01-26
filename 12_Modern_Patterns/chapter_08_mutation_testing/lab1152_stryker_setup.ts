/**
 * Lab 1152: Stryker Mutator Setup
 *
 * CONCEPT:
 * Stryker is the leading mutation testing framework for JavaScript/TypeScript.
 * It automatically creates mutants, runs your tests against them, and reports
 * which mutants survived (indicating test gaps).
 *
 * BULLET POINTS:
 * - Installation and configuration
 * - Test runner integration (Jest, Mocha, Playwright)
 * - Mutator selection
 * - Performance optimization
 * - CI/CD integration
 *
 * EXAMPLES:
 * - Basic Stryker configuration
 * - TypeScript project setup
 * - Custom mutator configuration
 */

// ============================================
// 1. Installation Commands
// ============================================

/*
# Install Stryker core and plugins
npm install --save-dev @stryker-mutator/core
npm install --save-dev @stryker-mutator/typescript-checker
npm install --save-dev @stryker-mutator/jest-runner
# OR for Mocha:
npm install --save-dev @stryker-mutator/mocha-runner

# Initialize Stryker (creates stryker.conf.json)
npx stryker init
*/

// ============================================
// 2. Stryker Configuration
// ============================================

interface StrykerConfig {
  packageManager: 'npm' | 'yarn' | 'pnpm';
  reporters: string[];
  testRunner: string;
  coverageAnalysis: 'off' | 'all' | 'perTest';
  mutate: string[];
  mutator: MutatorConfig;
  thresholds: ThresholdConfig;
  timeoutMS: number;
  concurrency: number;
}

interface MutatorConfig {
  name: string;
  excludedMutations: string[];
}

interface ThresholdConfig {
  high: number;
  low: number;
  break: number;
}

// Basic configuration
const STRYKER_CONFIG_BASIC: StrykerConfig = {
  packageManager: 'npm',
  reporters: ['html', 'clear-text', 'progress'],
  testRunner: 'jest',
  coverageAnalysis: 'perTest',
  mutate: ['src/**/*.ts', '!src/**/*.spec.ts', '!src/**/*.test.ts'],
  mutator: {
    name: 'typescript',
    excludedMutations: [],
  },
  thresholds: {
    high: 80,
    low: 60,
    break: 50,
  },
  timeoutMS: 10000,
  concurrency: 4,
};

// ============================================
// 3. stryker.conf.json Example
// ============================================

const STRYKER_CONF_JSON = `
{
  "$schema": "./node_modules/@stryker-mutator/core/schema/stryker-schema.json",
  "packageManager": "npm",
  "reporters": ["html", "clear-text", "progress", "dashboard"],
  "testRunner": "jest",
  "testRunner_comment": "Use 'mocha' or 'karma' for other runners",
  "coverageAnalysis": "perTest",
  "mutate": [
    "src/**/*.ts",
    "!src/**/*.spec.ts",
    "!src/**/*.test.ts",
    "!src/**/__mocks__/**"
  ],
  "mutator": {
    "excludedMutations": [
      "StringLiteral"
    ]
  },
  "thresholds": {
    "high": 80,
    "low": 60,
    "break": 50
  },
  "timeoutMS": 10000,
  "concurrency": 4,
  "jest": {
    "projectType": "custom",
    "configFile": "jest.config.js",
    "enableFindRelatedTests": true
  },
  "checkers": ["typescript"],
  "tsconfigFile": "tsconfig.json"
}
`;

// ============================================
// 4. TypeScript Configuration
// ============================================

const STRYKER_TYPESCRIPT_CONFIG = `
{
  "$schema": "./node_modules/@stryker-mutator/core/schema/stryker-schema.json",
  "packageManager": "npm",
  "reporters": ["html", "clear-text", "progress"],
  "testRunner": "jest",
  "coverageAnalysis": "perTest",
  "mutate": [
    "src/**/*.ts",
    "!src/**/*.d.ts",
    "!src/**/*.spec.ts"
  ],
  "checkers": ["typescript"],
  "tsconfigFile": "tsconfig.json",
  "typescriptChecker": {
    "prioritizePerformanceOverAccuracy": true
  }
}
`;

// ============================================
// 5. Configuration Helper
// ============================================

class StrykerConfigHelper {
  static generateConfig(options: {
    testRunner: 'jest' | 'mocha' | 'karma';
    typescript: boolean;
    srcDir: string;
    thresholds?: ThresholdConfig;
  }): object {
    const config: any = {
      $schema: './node_modules/@stryker-mutator/core/schema/stryker-schema.json',
      packageManager: 'npm',
      reporters: ['html', 'clear-text', 'progress'],
      testRunner: options.testRunner,
      coverageAnalysis: 'perTest',
      mutate: [
        `${options.srcDir}/**/*.ts`,
        `!${options.srcDir}/**/*.spec.ts`,
        `!${options.srcDir}/**/*.test.ts`,
      ],
      thresholds: options.thresholds || { high: 80, low: 60, break: 50 },
    };

    if (options.typescript) {
      config.checkers = ['typescript'];
      config.tsconfigFile = 'tsconfig.json';
    }

    if (options.testRunner === 'jest') {
      config.jest = {
        projectType: 'custom',
        configFile: 'jest.config.js',
        enableFindRelatedTests: true,
      };
    }

    return config;
  }

  static getRunCommand(): string {
    return 'npx stryker run';
  }

  static getIncrementalCommand(): string {
    return 'npx stryker run --incremental';
  }
}

// ============================================
// 6. Example Usage
// ============================================

function exampleStrykerSetup(): void {
  console.log('='.repeat(50));
  console.log('🧬 STRYKER MUTATION TESTING SETUP');
  console.log('='.repeat(50));

  // 1. Installation
  console.log('\n1️⃣ Installation:\n');
  console.log('   npm install --save-dev @stryker-mutator/core');
  console.log('   npm install --save-dev @stryker-mutator/jest-runner');
  console.log('   npm install --save-dev @stryker-mutator/typescript-checker');

  // 2. Initialize
  console.log('\n2️⃣ Initialize:\n');
  console.log('   npx stryker init');

  // 3. Configuration
  console.log('\n3️⃣ Configuration (stryker.conf.json):\n');
  const config = StrykerConfigHelper.generateConfig({
    testRunner: 'jest',
    typescript: true,
    srcDir: 'src',
  });
  console.log('   ' + JSON.stringify(config, null, 2).split('\n').join('\n   '));

  // 4. Run
  console.log('\n4️⃣ Run Mutation Testing:\n');
  console.log(`   ${StrykerConfigHelper.getRunCommand()}`);
  console.log(`   ${StrykerConfigHelper.getIncrementalCommand()} (faster)`);
}

// Run example
exampleStrykerSetup();

/**
 * EXERCISE:
 * 1. Install Stryker in your project
 * 2. Run `npx stryker init` to create config
 * 3. Configure mutate patterns for your source files
 * 4. Run mutation testing and analyze results
 * 5. Set up thresholds for CI/CD
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What's the difference between coverageAnalysis options?
 * A1: 'off' = run all tests for each mutant (slow)
 *     'all' = only run tests that cover mutated file
 *     'perTest' = only run tests that cover mutated line (fastest)
 *
 * Q2: How do you speed up mutation testing?
 * A2: Use 'perTest' coverage, increase concurrency,
 *     use incremental mode, exclude slow tests,
 *     and exclude unnecessary mutators.
 */

/**
 * LEARNING:
 * - Stryker is the standard for JS/TS mutation testing
 * - Configuration is key for performance
 * - Use TypeScript checker for type-safe mutations
 * - Set thresholds to fail CI on low scores
 *
 * ONE LINER:
 * "Stryker setup: Configure once, catch test gaps forever."
 */

export { StrykerConfigHelper, STRYKER_CONFIG_BASIC };
