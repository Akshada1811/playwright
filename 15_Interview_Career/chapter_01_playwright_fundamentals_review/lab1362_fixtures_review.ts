/**
 * Lab 1362: Playwright Fixtures Review - Interview Prep
 *
 * CONCEPT:
 * Fixtures provide test setup and teardown, enabling code reuse
 * and test isolation. Understanding built-in and custom fixtures
 * is essential for scalable test architecture.
 *
 * BULLET POINTS:
 * - Built-in fixtures (page, context, browser)
 * - Custom fixtures
 * - Fixture scopes (test, worker)
 * - Fixture dependencies
 * - Auto fixtures
 *
 * EXAMPLES:
 * - Page Object fixtures
 * - Authentication fixtures
 * - Test data fixtures
 */

// ============================================
// 1. Built-in Fixtures Reference
// ============================================

interface FixtureInfo {
  name: string;
  scope: 'test' | 'worker';
  description: string;
  usage: string;
}

const BUILTIN_FIXTURES: FixtureInfo[] = [
  { name: 'page', scope: 'test', description: 'Isolated page for each test', usage: 'test(({ page }) => { ... })' },
  { name: 'context', scope: 'test', description: 'Browser context for the test', usage: 'test(({ context }) => { ... })' },
  { name: 'browser', scope: 'worker', description: 'Shared browser instance', usage: 'test(({ browser }) => { ... })' },
  { name: 'browserName', scope: 'worker', description: 'Current browser name', usage: 'test(({ browserName }) => { ... })' },
  { name: 'request', scope: 'test', description: 'API request context', usage: 'test(({ request }) => { ... })' },
];

// ============================================
// 2. Custom Fixture Examples
// ============================================

const CUSTOM_FIXTURE_EXAMPLES = {
  pageObject: `
// Define fixture
export const test = base.extend<{ loginPage: LoginPage }>({
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await use(loginPage);
  },
});

// Use in test
test('login test', async ({ loginPage }) => {
  await loginPage.login('user', 'pass');
});`,

  authenticatedPage: `
// Fixture with setup
export const test = base.extend<{ authenticatedPage: Page }>({
  authenticatedPage: async ({ page }, use) => {
    await page.goto('/login');
    await page.fill('#email', 'user@test.com');
    await page.fill('#password', 'password');
    await page.click('button[type="submit"]');
    await page.waitForURL('/dashboard');
    await use(page);
  },
});`,

  workerFixture: `
// Worker-scoped fixture (shared across tests)
export const test = base.extend<{}, { dbConnection: Database }>({
  dbConnection: [async ({}, use) => {
    const db = await Database.connect();
    await use(db);
    await db.disconnect();
  }, { scope: 'worker' }],
});`,
};

// ============================================
// 3. Interview Questions & Answers
// ============================================

interface InterviewQA {
  question: string;
  answer: string;
}

const FIXTURES_INTERVIEW_QA: InterviewQA[] = [
  {
    question: 'What is the difference between test and worker scope?',
    answer: 'Test scope creates a new fixture instance for each test. Worker scope shares the instance across all tests in a worker. Use worker scope for expensive setup like database connections.',
  },
  {
    question: 'How do you create a fixture that depends on another fixture?',
    answer: 'Request the dependency in the fixture function parameters. Playwright resolves dependencies automatically.',
  },
  {
    question: 'What are auto fixtures?',
    answer: 'Fixtures that run automatically for every test without being explicitly requested. Useful for global setup like logging or screenshots.',
  },
  {
    question: 'How do you override a built-in fixture?',
    answer: 'Use test.extend() and define a fixture with the same name. Your implementation replaces the built-in one.',
  },
];

// ============================================
// 4. Fixture Best Practices
// ============================================

const FIXTURE_BEST_PRACTICES = [
  '✅ Use fixtures for Page Objects',
  '✅ Use worker scope for expensive setup',
  '✅ Clean up resources in fixtures',
  '✅ Keep fixtures focused and small',
  '✅ Use auto fixtures for cross-cutting concerns',
  '❌ Avoid complex logic in fixtures',
  '❌ Avoid fixtures that depend on test order',
  '❌ Avoid sharing mutable state between tests',
];

// ============================================
// 5. Practice Scenarios
// ============================================

function demonstrateFixtures(): void {
  console.log('='.repeat(50));
  console.log('🔧 PLAYWRIGHT FIXTURES REVIEW');
  console.log('='.repeat(50));

  // Built-in fixtures
  console.log('\n1️⃣ Built-in Fixtures:\n');
  BUILTIN_FIXTURES.forEach(fixture => {
    console.log(`   📦 ${fixture.name} [${fixture.scope}]: ${fixture.description}`);
  });

  // Custom fixture example
  console.log('\n2️⃣ Custom Fixture Example:\n');
  console.log('   // Page Object Fixture');
  console.log("   loginPage: async ({ page }, use) => {");
  console.log("     const loginPage = new LoginPage(page);");
  console.log("     await use(loginPage);");
  console.log("   }");

  // Interview Q&A
  console.log('\n3️⃣ Interview Questions:\n');
  FIXTURES_INTERVIEW_QA.slice(0, 2).forEach((qa, i) => {
    console.log(`   Q${i + 1}: ${qa.question}`);
    console.log(`   A: ${qa.answer.substring(0, 80)}...`);
    console.log();
  });

  // Best practices
  console.log('4️⃣ Best Practices:\n');
  FIXTURE_BEST_PRACTICES.slice(0, 4).forEach(practice => {
    console.log(`   ${practice}`);
  });
}

// Run demonstration
demonstrateFixtures();

/**
 * EXERCISE:
 * 1. Create Page Object fixtures
 * 2. Implement authentication fixture
 * 3. Create worker-scoped fixture
 * 4. Use auto fixtures
 * 5. Override built-in fixtures
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you create an auto fixture?
 * A1: Add { auto: true } option:
 *     myFixture: [async ({}, use) => { await use(); }, { auto: true }]
 *
 * Q2: How do you pass options to a fixture?
 * A2: Use a tuple with options object:
 *     myFixture: [async ({}, use) => { ... }, { scope: 'worker', timeout: 60000 }]
 */

/**
 * LEARNING:
 * - Fixtures enable code reuse
 * - Scope determines lifecycle
 * - Dependencies are auto-resolved
 * - Auto fixtures run for all tests
 *
 * ONE LINER:
 * "Fixtures: Setup once, test many."
 */

export { BUILTIN_FIXTURES, FIXTURES_INTERVIEW_QA, FIXTURE_BEST_PRACTICES };
