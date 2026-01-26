/**
 * Lab 1364: Playwright Configuration Review - Interview Prep
 *
 * CONCEPT:
 * playwright.config.ts controls test execution, browsers, timeouts,
 * and reporting. Understanding configuration options is essential
 * for setting up robust test suites.
 *
 * BULLET POINTS:
 * - Global configuration options
 * - Project configuration
 * - Browser settings
 * - Timeouts and retries
 * - Reporters
 *
 * EXAMPLES:
 * - Multi-browser setup
 * - CI/CD configuration
 * - Environment-specific config
 */

// ============================================
// 1. Key Configuration Options
// ============================================

interface ConfigOption {
  option: string;
  type: string;
  description: string;
  example: string;
}

const KEY_CONFIG_OPTIONS: ConfigOption[] = [
  { option: 'testDir', type: 'string', description: 'Directory containing tests', example: "'./tests'" },
  { option: 'timeout', type: 'number', description: 'Test timeout in ms', example: '30000' },
  { option: 'retries', type: 'number', description: 'Retry failed tests', example: '2' },
  { option: 'workers', type: 'number', description: 'Parallel workers', example: '4' },
  { option: 'reporter', type: 'array', description: 'Test reporters', example: "['html', 'list']" },
  { option: 'use', type: 'object', description: 'Shared options for all tests', example: '{ baseURL, trace }' },
  { option: 'projects', type: 'array', description: 'Browser/device configurations', example: '[{ name: "chromium" }]' },
];

// ============================================
// 2. Sample Configuration
// ============================================

const SAMPLE_CONFIG = `
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 30000,
  expect: { timeout: 5000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['html'], ['list']],

  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'mobile', use: { ...devices['iPhone 13'] } },
  ],
});`;

// ============================================
// 3. Interview Questions & Answers
// ============================================

interface InterviewQA {
  question: string;
  answer: string;
}

const CONFIG_INTERVIEW_QA: InterviewQA[] = [
  {
    question: 'How do you run tests in multiple browsers?',
    answer: 'Define multiple projects in playwright.config.ts, each with different browser settings. Use devices preset for common configurations.',
  },
  {
    question: 'How do you configure retries for flaky tests?',
    answer: 'Set retries option globally or per-project. Use higher retries in CI. Trace on-first-retry helps debug failures.',
  },
  {
    question: 'How do you set different base URLs for environments?',
    answer: 'Use environment variables: baseURL: process.env.BASE_URL || "http://localhost:3000". Or use different config files.',
  },
  {
    question: 'What is the difference between timeout and expect.timeout?',
    answer: 'timeout is the overall test timeout. expect.timeout is the default timeout for assertions. Both can be overridden per-test.',
  },
  {
    question: 'How do you configure parallel execution?',
    answer: 'Set fullyParallel: true for parallel tests. Control workers count with workers option. Use test.describe.serial for sequential tests.',
  },
];

// ============================================
// 4. Configuration Best Practices
// ============================================

const CONFIG_BEST_PRACTICES = [
  '✅ Use environment variables for URLs',
  '✅ Enable retries in CI',
  '✅ Use trace on-first-retry',
  '✅ Configure screenshots on failure',
  '✅ Use projects for cross-browser testing',
  '❌ Avoid hardcoded URLs',
  '❌ Avoid too many retries (hides flakiness)',
  '❌ Avoid running all browsers locally',
];

// ============================================
// 5. Practice Scenarios
// ============================================

function demonstrateConfiguration(): void {
  console.log('='.repeat(50));
  console.log('⚙️ PLAYWRIGHT CONFIGURATION REVIEW');
  console.log('='.repeat(50));

  // Key options
  console.log('\n1️⃣ Key Configuration Options:\n');
  KEY_CONFIG_OPTIONS.slice(0, 5).forEach(opt => {
    console.log(`   📌 ${opt.option}: ${opt.description}`);
    console.log(`      Example: ${opt.example}`);
  });

  // Sample config snippet
  console.log('\n2️⃣ Sample Configuration:\n');
  console.log('   use: {');
  console.log("     baseURL: 'http://localhost:3000',");
  console.log("     trace: 'on-first-retry',");
  console.log("     screenshot: 'only-on-failure',");
  console.log('   }');

  // Interview Q&A
  console.log('\n3️⃣ Interview Questions:\n');
  CONFIG_INTERVIEW_QA.slice(0, 2).forEach((qa, i) => {
    console.log(`   Q${i + 1}: ${qa.question}`);
    console.log(`   A: ${qa.answer.substring(0, 80)}...`);
    console.log();
  });

  // Best practices
  console.log('4️⃣ Best Practices:\n');
  CONFIG_BEST_PRACTICES.slice(0, 4).forEach(practice => {
    console.log(`   ${practice}`);
  });
}

// Run demonstration
demonstrateConfiguration();

/**
 * EXERCISE:
 * 1. Set up multi-browser config
 * 2. Configure CI-specific settings
 * 3. Add custom reporters
 * 4. Configure trace and screenshots
 * 5. Set up environment-specific URLs
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you run only specific projects?
 * A1: npx playwright test --project=chromium
 *     Or: npx playwright test --project=chromium --project=firefox
 *
 * Q2: How do you override config from command line?
 * A2: npx playwright test --timeout=60000 --retries=3 --workers=2
 */

/**
 * LEARNING:
 * - Configuration controls test behavior
 * - Projects enable cross-browser testing
 * - Environment variables for flexibility
 * - Trace and screenshots aid debugging
 *
 * ONE LINER:
 * "Good config: Set once, run everywhere."
 */

export { KEY_CONFIG_OPTIONS, CONFIG_INTERVIEW_QA, CONFIG_BEST_PRACTICES };
