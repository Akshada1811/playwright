/**
 * Lab 1363: Playwright Hooks Review - Interview Prep
 *
 * CONCEPT:
 * Hooks run code before/after tests for setup and teardown.
 * Understanding hook execution order and scopes is crucial
 * for test organization and debugging.
 *
 * BULLET POINTS:
 * - beforeAll / afterAll (once per file/describe)
 * - beforeEach / afterEach (per test)
 * - Execution order
 * - Hook scopes
 * - Error handling in hooks
 *
 * EXAMPLES:
 * - Test setup patterns
 * - Cleanup strategies
 * - Hook debugging
 */

// ============================================
// 1. Hook Types Reference
// ============================================

interface HookInfo {
  hook: string;
  scope: string;
  timing: string;
  useCase: string;
}

const PLAYWRIGHT_HOOKS: HookInfo[] = [
  { hook: 'test.beforeAll', scope: 'File/describe', timing: 'Once before all tests', useCase: 'Database setup, server start' },
  { hook: 'test.afterAll', scope: 'File/describe', timing: 'Once after all tests', useCase: 'Cleanup, server stop' },
  { hook: 'test.beforeEach', scope: 'Each test', timing: 'Before each test', useCase: 'Login, navigate to page' },
  { hook: 'test.afterEach', scope: 'Each test', timing: 'After each test', useCase: 'Screenshot on failure, logout' },
];

// ============================================
// 2. Hook Execution Order
// ============================================

const HOOK_EXECUTION_ORDER = `
Execution Order:
================
1. beforeAll (outer describe)
2. beforeAll (inner describe)
3. beforeEach (outer)
4. beforeEach (inner)
5. TEST RUNS
6. afterEach (inner)
7. afterEach (outer)
8. afterAll (inner describe)
9. afterAll (outer describe)
`;

// ============================================
// 3. Interview Questions & Answers
// ============================================

interface InterviewQA {
  question: string;
  answer: string;
  example?: string;
}

const HOOKS_INTERVIEW_QA: InterviewQA[] = [
  {
    question: 'What is the difference between beforeAll and beforeEach?',
    answer: 'beforeAll runs once before all tests in the file/describe block. beforeEach runs before each individual test. Use beforeAll for expensive setup, beforeEach for test isolation.',
  },
  {
    question: 'How do you handle errors in hooks?',
    answer: 'Errors in beforeAll/beforeEach fail all subsequent tests. Errors in afterEach/afterAll are reported but dont affect test results. Use try-catch for cleanup that must run.',
  },
  {
    question: 'How do you share state between hooks and tests?',
    answer: 'Use variables in the describe scope, or better, use fixtures. Fixtures provide proper isolation and cleanup.',
    example: "let page: Page;\ntest.beforeEach(async ({ browser }) => {\n  page = await browser.newPage();\n});",
  },
  {
    question: 'Can hooks access fixtures?',
    answer: 'Yes, hooks can request fixtures just like tests. The fixture lifecycle is managed by Playwright.',
    example: "test.beforeEach(async ({ page }) => {\n  await page.goto('/login');\n});",
  },
];

// ============================================
// 4. Hook Best Practices
// ============================================

const HOOK_BEST_PRACTICES = [
  '✅ Use beforeEach for test isolation',
  '✅ Use afterEach for cleanup on failure',
  '✅ Use beforeAll for expensive one-time setup',
  '✅ Prefer fixtures over hooks for state',
  '✅ Keep hooks focused and fast',
  '❌ Avoid complex logic in hooks',
  '❌ Avoid sharing mutable state via hooks',
  '❌ Avoid hooks that depend on test order',
];

// ============================================
// 5. Common Hook Patterns
// ============================================

const HOOK_PATTERNS = {
  screenshotOnFailure: `
test.afterEach(async ({ page }, testInfo) => {
  if (testInfo.status !== 'passed') {
    await page.screenshot({ path: \`failure-\${testInfo.title}.png\` });
  }
});`,

  loginBeforeEach: `
test.beforeEach(async ({ page }) => {
  await page.goto('/login');
  await page.fill('#email', 'user@test.com');
  await page.fill('#password', 'password');
  await page.click('button[type="submit"]');
  await page.waitForURL('/dashboard');
});`,

  databaseSetup: `
test.beforeAll(async () => {
  await db.connect();
  await db.seed();
});

test.afterAll(async () => {
  await db.cleanup();
  await db.disconnect();
});`,
};

// ============================================
// 6. Practice Scenarios
// ============================================

function demonstrateHooks(): void {
  console.log('='.repeat(50));
  console.log('🪝 PLAYWRIGHT HOOKS REVIEW');
  console.log('='.repeat(50));

  // Hook types
  console.log('\n1️⃣ Hook Types:\n');
  PLAYWRIGHT_HOOKS.forEach(hook => {
    console.log(`   📌 ${hook.hook} [${hook.scope}]`);
    console.log(`      ${hook.timing} - ${hook.useCase}`);
  });

  // Execution order
  console.log('\n2️⃣ Execution Order:\n');
  console.log('   beforeAll → beforeEach → TEST → afterEach → afterAll');

  // Interview Q&A
  console.log('\n3️⃣ Interview Questions:\n');
  HOOKS_INTERVIEW_QA.slice(0, 2).forEach((qa, i) => {
    console.log(`   Q${i + 1}: ${qa.question}`);
    console.log(`   A: ${qa.answer.substring(0, 80)}...`);
    console.log();
  });

  // Best practices
  console.log('4️⃣ Best Practices:\n');
  HOOK_BEST_PRACTICES.slice(0, 4).forEach(practice => {
    console.log(`   ${practice}`);
  });
}

// Run demonstration
demonstrateHooks();

/**
 * EXERCISE:
 * 1. Implement screenshot on failure
 * 2. Create login hook
 * 3. Set up database hooks
 * 4. Handle hook errors
 * 5. Migrate hooks to fixtures
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you run cleanup even if test fails?
 * A1: Use afterEach - it runs regardless of test outcome.
 *     For critical cleanup, wrap in try-catch.
 *
 * Q2: How do you skip remaining tests if beforeAll fails?
 * A2: Playwright does this automatically. If beforeAll fails,
 *     all tests in that describe block are skipped.
 */

/**
 * LEARNING:
 * - Hooks provide setup/teardown
 * - beforeAll is once, beforeEach is per test
 * - Prefer fixtures for state management
 * - afterEach runs even on failure
 *
 * ONE LINER:
 * "Hooks: Set the stage, clean the mess."
 */

export { PLAYWRIGHT_HOOKS, HOOKS_INTERVIEW_QA, HOOK_BEST_PRACTICES };
