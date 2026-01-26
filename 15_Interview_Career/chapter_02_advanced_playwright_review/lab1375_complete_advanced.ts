/**
 * Lab 1375: Complete Advanced Playwright Review (Interview Prep)
 *
 * CONCEPT:
 * Comprehensive review of advanced Playwright concepts for interview
 * preparation. Covers all key topics in a unified reference.
 *
 * BULLET POINTS:
 * - Quick reference for all advanced topics
 * - Common interview scenarios
 * - Best practices checklist
 * - Anti-patterns to avoid
 * - Real-world scenarios
 *
 * EXAMPLES:
 * - Interview question compilation
 * - Code snippet library
 * - Troubleshooting guide
 */

// ============================================
// 1. Advanced Playwright Topics Summary
// ============================================

interface TopicSummary {
  topic: string;
  keyPoints: string[];
  commonQuestion: string;
  quickAnswer: string;
}

const ADVANCED_TOPICS: TopicSummary[] = [
  {
    topic: 'Component Testing',
    keyPoints: ['Mount components in isolation', 'Test props and events', 'Faster than E2E'],
    commonQuestion: 'When would you use component vs E2E testing?',
    quickAnswer: 'Component for isolated UI logic, E2E for full user flows.',
  },
  {
    topic: 'Network Mocking',
    keyPoints: ['page.route() intercepts requests', 'fulfill() for mocks', 'continue() for modifications'],
    commonQuestion: 'How do you mock API responses?',
    quickAnswer: "page.route('**/api/**', route => route.fulfill({ body: data }))",
  },
  {
    topic: 'Authentication',
    keyPoints: ['storageState saves session', 'globalSetup for login once', 'Projects for roles'],
    commonQuestion: 'How do you reuse login state?',
    quickAnswer: 'Save with storageState, reuse in config or test.use().',
  },
  {
    topic: 'Parallel Execution',
    keyPoints: ['Workers = parallel processes', 'fullyParallel within files', 'Sharding for CI'],
    commonQuestion: 'How does Playwright parallelize tests?',
    quickAnswer: 'Workers run different files, fullyParallel enables within-file parallelism.',
  },
  {
    topic: 'Reporting',
    keyPoints: ['HTML for debugging', 'JUnit for CI', 'Custom reporters possible'],
    commonQuestion: 'How do you configure multiple reporters?',
    quickAnswer: "reporter: [['html'], ['junit', { outputFile: 'results.xml' }]]",
  },
  {
    topic: 'CI/CD Integration',
    keyPoints: ['GitHub Actions workflow', 'Docker containers', 'Caching and sharding'],
    commonQuestion: 'How do you optimize Playwright in CI?',
    quickAnswer: 'Cache browsers, use sharding, Docker with pre-installed browsers.',
  },
];

// ============================================
// 2. Interview Scenarios
// ============================================

const INTERVIEW_SCENARIOS = [
  {
    scenario: 'Test suite takes 30 minutes. How would you reduce it?',
    approach: `1. Analyze slow tests (trace viewer)
2. Enable parallel execution (fullyParallel: true)
3. Use sharding across CI machines
4. Mock slow APIs
5. Use API setup instead of UI setup
6. Cache authentication state`,
  },
  {
    scenario: 'Tests are flaky in CI but pass locally. How would you debug?',
    approach: `1. Run with trace: 'on' to capture execution
2. Check for timing issues (add explicit waits)
3. Verify test isolation (no shared state)
4. Check CI resources (workers, memory)
5. Look for race conditions in parallel tests`,
  },
  {
    scenario: 'How would you test a multi-user collaboration feature?',
    approach: `1. Create multiple browser contexts
2. Each context = different user session
3. Use storageState for different users
4. Synchronize actions between users
5. Verify real-time updates`,
  },
];

// ============================================
// 3. Best Practices Checklist
// ============================================

const BEST_PRACTICES_CHECKLIST = {
  testDesign: [
    '✅ One assertion focus per test',
    '✅ Use descriptive test names',
    '✅ Avoid test interdependencies',
    '✅ Use Page Object Model',
  ],
  reliability: [
    '✅ Use auto-waiting (avoid manual waits)',
    '✅ Use web-first assertions',
    '✅ Handle dynamic content properly',
    '✅ Mock flaky external services',
  ],
  performance: [
    '✅ Reuse authentication state',
    '✅ Use API setup when possible',
    '✅ Enable parallel execution',
    '✅ Implement proper caching',
  ],
  cicd: [
    '✅ Run on every PR',
    '✅ Upload artifacts on failure',
    '✅ Use retries sparingly',
    '✅ Monitor test duration trends',
  ],
};

// ============================================
// 4. Quick Code Snippets
// ============================================

const CODE_SNIPPETS = {
  waitForNetwork: `await page.waitForResponse(r => r.url().includes('/api/data'));`,
  mockApi: `await page.route('**/api/**', r => r.fulfill({ body: '{}' }));`,
  screenshot: `await page.screenshot({ path: 'screenshot.png', fullPage: true });`,
  multipleContexts: `const context1 = await browser.newContext({ storageState: 'user1.json' });
const context2 = await browser.newContext({ storageState: 'user2.json' });`,
  retryAssertion: `await expect(page.locator('.item')).toHaveCount(5, { timeout: 10000 });`,
};

// ============================================
// 5. Example Usage
// ============================================

function completeAdvancedReview(): void {
  console.log('='.repeat(50));
  console.log('🎓 COMPLETE ADVANCED PLAYWRIGHT REVIEW');
  console.log('='.repeat(50));

  // Topics
  console.log('\n1️⃣ Key Topics:\n');
  ADVANCED_TOPICS.forEach(t => {
    console.log(`   📌 ${t.topic}`);
    console.log(`      Q: ${t.commonQuestion}`);
    console.log(`      A: ${t.quickAnswer}\n`);
  });

  // Scenarios
  console.log('2️⃣ Interview Scenarios:\n');
  INTERVIEW_SCENARIOS.slice(0, 2).forEach(s => {
    console.log(`   🎯 ${s.scenario}`);
  });

  // Best Practices
  console.log('\n3️⃣ Best Practices:\n');
  Object.entries(BEST_PRACTICES_CHECKLIST).forEach(([category, items]) => {
    console.log(`   ${category}:`);
    items.slice(0, 2).forEach(item => console.log(`     ${item}`));
  });
}

// Run review
completeAdvancedReview();

/**
 * EXERCISE:
 * 1. Review all advanced topics
 * 2. Practice scenario responses
 * 3. Memorize key code snippets
 * 4. Create your own examples
 * 5. Do mock interviews
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What makes a good Playwright test suite?
 * A1: Fast feedback, reliable results, clear failures,
 *     good coverage, maintainable code, CI integration.
 *
 * Q2: How do you approach debugging a complex test failure?
 * A2: Enable traces, check screenshots, review network logs,
 *     isolate the failing step, check for timing issues.
 */

/**
 * LEARNING:
 * - Master the fundamentals before advanced topics
 * - Practice explaining concepts clearly
 * - Know when to use each feature
 * - Always have code examples ready
 *
 * ONE LINER:
 * "Advanced Playwright: Know the tools, master the craft."
 */

export { ADVANCED_TOPICS, INTERVIEW_SCENARIOS, BEST_PRACTICES_CHECKLIST, CODE_SNIPPETS };
