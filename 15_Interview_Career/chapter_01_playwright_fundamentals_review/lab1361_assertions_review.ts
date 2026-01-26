/**
 * Lab 1361: Playwright Assertions Review - Interview Prep
 *
 * CONCEPT:
 * Assertions verify expected outcomes in tests. Playwright provides
 * auto-retrying assertions that wait for conditions to be met,
 * reducing flakiness.
 *
 * BULLET POINTS:
 * - Web-first assertions (auto-retry)
 * - Generic assertions (no retry)
 * - Soft assertions
 * - Custom matchers
 * - Assertion timeouts
 *
 * EXAMPLES:
 * - Element state assertions
 * - Text and value assertions
 * - Page assertions
 */

// ============================================
// 1. Assertion Types Reference
// ============================================

interface AssertionExample {
  assertion: string;
  syntax: string;
  description: string;
  autoRetry: boolean;
}

const PLAYWRIGHT_ASSERTIONS: AssertionExample[] = [
  { assertion: 'toBeVisible', syntax: "await expect(locator).toBeVisible()", description: 'Element is visible', autoRetry: true },
  { assertion: 'toBeHidden', syntax: "await expect(locator).toBeHidden()", description: 'Element is hidden', autoRetry: true },
  { assertion: 'toBeEnabled', syntax: "await expect(locator).toBeEnabled()", description: 'Element is enabled', autoRetry: true },
  { assertion: 'toBeDisabled', syntax: "await expect(locator).toBeDisabled()", description: 'Element is disabled', autoRetry: true },
  { assertion: 'toHaveText', syntax: "await expect(locator).toHaveText('text')", description: 'Element has text', autoRetry: true },
  { assertion: 'toContainText', syntax: "await expect(locator).toContainText('partial')", description: 'Element contains text', autoRetry: true },
  { assertion: 'toHaveValue', syntax: "await expect(input).toHaveValue('value')", description: 'Input has value', autoRetry: true },
  { assertion: 'toHaveAttribute', syntax: "await expect(locator).toHaveAttribute('href', '/page')", description: 'Has attribute', autoRetry: true },
  { assertion: 'toHaveURL', syntax: "await expect(page).toHaveURL('/dashboard')", description: 'Page URL matches', autoRetry: true },
  { assertion: 'toHaveTitle', syntax: "await expect(page).toHaveTitle('Title')", description: 'Page title matches', autoRetry: true },
];

// ============================================
// 2. Interview Questions & Answers
// ============================================

interface InterviewQA {
  question: string;
  answer: string;
  example?: string;
}

const ASSERTIONS_INTERVIEW_QA: InterviewQA[] = [
  {
    question: 'What is the difference between web-first and generic assertions?',
    answer: 'Web-first assertions (expect(locator)) auto-retry until timeout. Generic assertions (expect(value)) check immediately without retry. Use web-first for DOM elements.',
    example: "await expect(page.locator('.btn')).toBeVisible(); // Retries\nexpect(count).toBe(5); // No retry",
  },
  {
    question: 'What are soft assertions and when would you use them?',
    answer: 'Soft assertions collect failures without stopping the test. Use them when you want to check multiple conditions and see all failures at once.',
    example: "await expect.soft(locator1).toBeVisible();\nawait expect.soft(locator2).toHaveText('text');",
  },
  {
    question: 'How do you set a custom timeout for an assertion?',
    answer: 'Pass timeout option to the assertion. Default is 5 seconds.',
    example: "await expect(locator).toBeVisible({ timeout: 10000 });",
  },
  {
    question: 'How do you assert that an element does NOT exist?',
    answer: 'Use toHaveCount(0) or toBeHidden(). Avoid using not.toBeVisible() as it may pass for detached elements.',
    example: "await expect(page.locator('.modal')).toHaveCount(0);",
  },
  {
    question: 'How do you assert text with regex?',
    answer: 'Pass a RegExp to toHaveText() or toContainText().',
    example: "await expect(locator).toHaveText(/Welcome, .+/);",
  },
];

// ============================================
// 3. Assertion Best Practices
// ============================================

const ASSERTION_BEST_PRACTICES = [
  '✅ Use web-first assertions for DOM elements',
  '✅ Use toHaveCount(0) to assert non-existence',
  '✅ Use soft assertions for multiple checks',
  '✅ Use regex for dynamic text',
  '✅ Set appropriate timeouts',
  '❌ Avoid expect(await locator.isVisible()).toBe(true)',
  '❌ Avoid generic assertions for DOM state',
  '❌ Avoid overly specific assertions',
];

// ============================================
// 4. Practice Scenarios
// ============================================

function demonstrateAssertions(): void {
  console.log('='.repeat(50));
  console.log('✅ PLAYWRIGHT ASSERTIONS REVIEW');
  console.log('='.repeat(50));

  // Assertion types
  console.log('\n1️⃣ Common Assertions:\n');
  PLAYWRIGHT_ASSERTIONS.slice(0, 6).forEach(assertion => {
    const icon = assertion.autoRetry ? '🔄' : '⚡';
    console.log(`   ${icon} ${assertion.assertion}: ${assertion.description}`);
    console.log(`      ${assertion.syntax}`);
  });

  // Interview Q&A
  console.log('\n2️⃣ Interview Questions:\n');
  ASSERTIONS_INTERVIEW_QA.slice(0, 2).forEach((qa, i) => {
    console.log(`   Q${i + 1}: ${qa.question}`);
    console.log(`   A: ${qa.answer.substring(0, 80)}...`);
    console.log();
  });

  // Best practices
  console.log('3️⃣ Best Practices:\n');
  ASSERTION_BEST_PRACTICES.slice(0, 4).forEach(practice => {
    console.log(`   ${practice}`);
  });
}

// Run demonstration
demonstrateAssertions();

/**
 * EXERCISE:
 * 1. Write assertions for form validation
 * 2. Use soft assertions
 * 3. Assert dynamic content
 * 4. Handle assertion timeouts
 * 5. Create custom matchers
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you assert multiple elements have specific texts?
 * A1: await expect(page.locator('.item')).toHaveText(['Item 1', 'Item 2', 'Item 3']);
 *
 * Q2: How do you assert an element has a specific CSS class?
 * A2: await expect(locator).toHaveClass(/active/);
 *     Or: await expect(locator).toHaveAttribute('class', /active/);
 */

/**
 * LEARNING:
 * - Web-first assertions auto-retry
 * - Soft assertions collect all failures
 * - Use toHaveCount(0) for non-existence
 * - Regex enables flexible matching
 *
 * ONE LINER:
 * "Assert with patience, fail with precision."
 */

export { PLAYWRIGHT_ASSERTIONS, ASSERTIONS_INTERVIEW_QA, ASSERTION_BEST_PRACTICES };
