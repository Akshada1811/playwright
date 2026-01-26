/**
 * Lab 1373: Test Reporting Review (Interview Prep)
 *
 * CONCEPT:
 * Test reporting in Playwright provides insights into test results.
 * Understanding built-in and custom reporters is key for interviews.
 *
 * BULLET POINTS:
 * - Built-in reporters (HTML, JSON, JUnit)
 * - Custom reporter implementation
 * - Attachments and artifacts
 * - CI/CD integration
 * - Test result analysis
 *
 * EXAMPLES:
 * - Configure multiple reporters
 * - Custom reporter for Slack
 * - Trace and screenshot attachments
 */

// ============================================
// 1. Interview Questions - Reporting
// ============================================

interface InterviewQuestion {
  question: string;
  answer: string;
  difficulty: 'easy' | 'medium' | 'hard';
  codeExample?: string;
}

const REPORTING_QUESTIONS: InterviewQuestion[] = [
  {
    question: 'What are the built-in reporters in Playwright?',
    answer: `list: Console output (default)
html: Interactive HTML report with traces
json: Machine-readable JSON output
junit: XML format for CI systems
dot: Minimal dots for passed/failed
line: One line per test`,
    difficulty: 'easy',
  },
  {
    question: 'How do you configure multiple reporters?',
    answer: `Use an array of reporters in config:`,
    difficulty: 'easy',
    codeExample: `// playwright.config.ts
export default {
  reporter: [
    ['html', { open: 'never' }],
    ['json', { outputFile: 'results.json' }],
    ['junit', { outputFile: 'junit.xml' }],
  ]
};`,
  },
  {
    question: 'How do you attach screenshots and traces to reports?',
    answer: `Configure in use section or attach programmatically:`,
    difficulty: 'medium',
    codeExample: `// Config-based
use: {
  screenshot: 'only-on-failure',
  trace: 'on-first-retry',
  video: 'retain-on-failure'
}

// Programmatic attachment
test('example', async ({ page }, testInfo) => {
  await testInfo.attach('screenshot', {
    body: await page.screenshot(),
    contentType: 'image/png'
  });
});`,
  },
  {
    question: 'How do you create a custom reporter?',
    answer: `Implement the Reporter interface:`,
    difficulty: 'hard',
    codeExample: `// custom-reporter.ts
import { Reporter, TestCase, TestResult } from '@playwright/test/reporter';

class MyReporter implements Reporter {
  onTestEnd(test: TestCase, result: TestResult) {
    console.log(\`\${test.title}: \${result.status}\`);
  }

  onEnd(result) {
    console.log(\`Finished: \${result.status}\`);
  }
}

export default MyReporter;`,
  },
  {
    question: 'How do you view the HTML report?',
    answer: `npx playwright show-report
Or configure to open automatically:
reporter: [['html', { open: 'on-failure' }]]
Options: 'always', 'never', 'on-failure'`,
    difficulty: 'easy',
  },
];

// ============================================
// 2. Reporter Configuration Examples
// ============================================

const REPORTER_CONFIGS = {
  basic: `// Simple HTML report
reporter: 'html'`,

  ciSetup: `// CI-optimized setup
reporter: [
  ['dot'],  // Console dots
  ['html', { open: 'never', outputFolder: 'reports' }],
  ['junit', { outputFile: 'test-results.xml' }]
]`,

  customReporter: `// With custom reporter
reporter: [
  ['html'],
  ['./custom-reporter.ts']  // Local file
]`,

  artifacts: `// Full artifact capture
use: {
  screenshot: 'only-on-failure',
  trace: 'retain-on-failure',
  video: 'on-first-retry'
}`,
};

// ============================================
// 3. Quick Reference
// ============================================

const REPORTING_CHEATSHEET = {
  reporters: [
    "reporter: 'html'                    // Single reporter",
    "reporter: [['html'], ['json']]      // Multiple reporters",
    "reporter: [['html', { open: 'never' }]] // With options",
  ],
  artifacts: [
    'screenshot: "on" | "off" | "only-on-failure"',
    'trace: "on" | "off" | "on-first-retry" | "retain-on-failure"',
    'video: "on" | "off" | "on-first-retry" | "retain-on-failure"',
  ],
  commands: [
    'npx playwright show-report          // Open HTML report',
    'npx playwright test --reporter=list // Override reporter',
    'npx playwright show-trace trace.zip // View trace file',
  ],
};

// ============================================
// 4. Example Usage
// ============================================

function reviewReporting(): void {
  console.log('='.repeat(50));
  console.log('📊 TEST REPORTING - INTERVIEW REVIEW');
  console.log('='.repeat(50));

  // Questions
  console.log('\n1️⃣ Interview Questions:\n');
  REPORTING_QUESTIONS.slice(0, 3).forEach((q, i) => {
    console.log(`   Q${i + 1} [${q.difficulty}]: ${q.question}`);
    console.log(`   A: ${q.answer.split('\n')[0]}...\n`);
  });

  // Configs
  console.log('2️⃣ Reporter Configurations:\n');
  Object.keys(REPORTER_CONFIGS).forEach(config => {
    console.log(`   📌 ${config}`);
  });

  // Cheatsheet
  console.log('\n3️⃣ Quick Reference:\n');
  REPORTING_CHEATSHEET.commands.forEach(cmd => {
    console.log(`   ${cmd}`);
  });
}

// Run review
reviewReporting();

/**
 * EXERCISE:
 * 1. Review all reporting questions
 * 2. Configure multiple reporters
 * 3. Create a custom reporter
 * 4. Attach screenshots to tests
 * 5. Explain patterns in mock interview
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you integrate Playwright reports with CI/CD?
 * A1: Use junit reporter for test results, archive HTML report
 *     as artifact, publish to dashboard tools like Allure.
 *
 * Q2: How do you reduce report size in CI?
 * A2: Use 'only-on-failure' for artifacts, clean old reports,
 *     compress trace files, limit video length.
 */

/**
 * LEARNING:
 * - HTML reporter provides interactive debugging
 * - JUnit reporter integrates with CI systems
 * - Attach artifacts for debugging failures
 * - Custom reporters for team-specific needs
 *
 * ONE LINER:
 * "Good reporting: Failures tell stories, not mysteries."
 */

export { REPORTING_QUESTIONS, REPORTER_CONFIGS, REPORTING_CHEATSHEET };
