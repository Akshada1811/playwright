/**
 * Lab 1359: Playwright Locators Review - Interview Prep
 *
 * CONCEPT:
 * Locators are the foundation of Playwright tests. Understanding
 * different locator strategies and their trade-offs is essential
 * for interviews and building reliable tests.
 *
 * BULLET POINTS:
 * - Built-in locators (getByRole, getByText, getByTestId)
 * - CSS and XPath selectors
 * - Locator chaining and filtering
 * - Auto-waiting behavior
 * - Best practices for maintainability
 *
 * EXAMPLES:
 * - Common interview questions
 * - Locator comparison scenarios
 * - Debugging locator issues
 */

// ============================================
// 1. Locator Types Reference
// ============================================

interface LocatorExample {
  type: string;
  syntax: string;
  useCase: string;
  reliability: 'high' | 'medium' | 'low';
}

const LOCATOR_TYPES: LocatorExample[] = [
  { type: 'getByRole', syntax: "getByRole('button', { name: 'Submit' })", useCase: 'Accessible elements', reliability: 'high' },
  { type: 'getByTestId', syntax: "getByTestId('submit-btn')", useCase: 'Custom test attributes', reliability: 'high' },
  { type: 'getByText', syntax: "getByText('Click me')", useCase: 'Text content', reliability: 'medium' },
  { type: 'getByLabel', syntax: "getByLabel('Email')", useCase: 'Form inputs', reliability: 'high' },
  { type: 'getByPlaceholder', syntax: "getByPlaceholder('Enter email')", useCase: 'Input placeholders', reliability: 'medium' },
  { type: 'CSS', syntax: "locator('.btn-primary')", useCase: 'Class/ID selectors', reliability: 'medium' },
  { type: 'XPath', syntax: "locator('//button[@type=\"submit\"]')", useCase: 'Complex DOM traversal', reliability: 'low' },
];

// ============================================
// 2. Interview Questions & Answers
// ============================================

interface InterviewQA {
  question: string;
  answer: string;
  example?: string;
}

const LOCATOR_INTERVIEW_QA: InterviewQA[] = [
  {
    question: 'What is the recommended locator strategy in Playwright?',
    answer: 'Use user-facing attributes: getByRole, getByText, getByLabel. They are resilient to DOM changes and reflect how users interact with the page.',
    example: "page.getByRole('button', { name: 'Submit' })",
  },
  {
    question: 'How does Playwright auto-waiting work with locators?',
    answer: 'Playwright automatically waits for elements to be actionable before performing actions. It waits for visibility, stability, enabled state, and no overlays.',
  },
  {
    question: 'When would you use CSS selectors over built-in locators?',
    answer: 'When elements lack accessible names/roles, or for complex structural queries. Always prefer built-in locators when possible.',
    example: "page.locator('.product-card:has-text(\"Sale\")')",
  },
  {
    question: 'How do you handle dynamic elements?',
    answer: 'Use partial text matching, regex, or filter by visible state. Avoid relying on dynamic IDs or classes.',
    example: "page.getByRole('heading', { name: /Welcome/ })",
  },
  {
    question: 'What is locator chaining?',
    answer: 'Combining locators to narrow down selection. Each chained locator filters the previous result.',
    example: "page.getByRole('list').getByRole('listitem').filter({ hasText: 'Item 1' })",
  },
];

// ============================================
// 3. Locator Best Practices
// ============================================

const LOCATOR_BEST_PRACTICES = [
  '✅ Prefer getByRole for buttons, links, headings',
  '✅ Use getByTestId for elements without accessible names',
  '✅ Use getByLabel for form inputs',
  '✅ Chain locators to narrow scope',
  '❌ Avoid XPath unless absolutely necessary',
  '❌ Avoid relying on auto-generated IDs',
  '❌ Avoid deep CSS selectors (.a > .b > .c)',
  '❌ Avoid index-based selectors (.item:nth-child(3))',
];

// ============================================
// 4. Practice Scenarios
// ============================================

function demonstrateLocators(): void {
  console.log('='.repeat(50));
  console.log('🎯 PLAYWRIGHT LOCATORS REVIEW');
  console.log('='.repeat(50));

  // Locator types
  console.log('\n1️⃣ Locator Types:\n');
  LOCATOR_TYPES.forEach(loc => {
    const icon = loc.reliability === 'high' ? '🟢' : loc.reliability === 'medium' ? '🟡' : '🔴';
    console.log(`   ${icon} ${loc.type}: ${loc.useCase}`);
    console.log(`      ${loc.syntax}`);
  });

  // Interview Q&A
  console.log('\n2️⃣ Interview Questions:\n');
  LOCATOR_INTERVIEW_QA.slice(0, 3).forEach((qa, i) => {
    console.log(`   Q${i + 1}: ${qa.question}`);
    console.log(`   A: ${qa.answer.substring(0, 80)}...`);
    console.log();
  });

  // Best practices
  console.log('3️⃣ Best Practices:\n');
  LOCATOR_BEST_PRACTICES.slice(0, 4).forEach(practice => {
    console.log(`   ${practice}`);
  });
}

// Run demonstration
demonstrateLocators();

/**
 * EXERCISE:
 * 1. Write locators for a login form
 * 2. Practice locator chaining
 * 3. Handle dynamic content
 * 4. Debug failing locators
 * 5. Refactor brittle selectors
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: Write a locator for a submit button inside a form.
 * A1: page.getByRole('form').getByRole('button', { name: 'Submit' })
 *     Or: page.locator('form').getByRole('button', { name: 'Submit' })
 *
 * Q2: How do you wait for an element to be visible?
 * A2: await page.getByTestId('modal').waitFor({ state: 'visible' })
 *     Or use expect: await expect(page.getByTestId('modal')).toBeVisible()
 */

/**
 * LEARNING:
 * - Built-in locators are more resilient
 * - Auto-waiting reduces flakiness
 * - Locator chaining improves precision
 * - Test IDs provide stability
 *
 * ONE LINER:
 * "Good locators find elements like users do."
 */

export { LOCATOR_TYPES, LOCATOR_INTERVIEW_QA, LOCATOR_BEST_PRACTICES };
