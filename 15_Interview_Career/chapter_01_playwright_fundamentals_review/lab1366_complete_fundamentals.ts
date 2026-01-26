/**
 * Lab 1366: Complete Playwright Fundamentals - Interview Prep
 *
 * CONCEPT:
 * This lab consolidates all Playwright fundamentals into a
 * comprehensive review for interview preparation, covering
 * locators, actions, assertions, fixtures, hooks, and debugging.
 *
 * BULLET POINTS:
 * - Quick reference for all fundamentals
 * - Common interview questions
 * - Code examples
 * - Best practices summary
 * - Practice exercises
 *
 * EXAMPLES:
 * - Complete test example
 * - Interview scenario walkthrough
 * - Troubleshooting guide
 */

// ============================================
// 1. Fundamentals Quick Reference
// ============================================

interface FundamentalTopic {
  topic: string;
  keyPoints: string[];
  interviewTip: string;
}

const FUNDAMENTALS_REFERENCE: FundamentalTopic[] = [
  {
    topic: 'Locators',
    keyPoints: ['getByRole preferred', 'Auto-waiting built-in', 'Chain for precision'],
    interviewTip: 'Explain why role-based locators are more resilient',
  },
  {
    topic: 'Actions',
    keyPoints: ['fill() over type()', 'Auto-wait for actionability', 'Use specific actions'],
    interviewTip: 'Know the difference between fill() and type()',
  },
  {
    topic: 'Assertions',
    keyPoints: ['Web-first auto-retry', 'toHaveCount(0) for non-existence', 'Soft assertions'],
    interviewTip: 'Explain auto-retry vs immediate assertions',
  },
  {
    topic: 'Fixtures',
    keyPoints: ['Test vs worker scope', 'Dependencies auto-resolved', 'Prefer over hooks'],
    interviewTip: 'Describe when to use each scope',
  },
  {
    topic: 'Hooks',
    keyPoints: ['beforeAll once, beforeEach per test', 'afterEach for cleanup', 'Execution order'],
    interviewTip: 'Know the hook execution order',
  },
  {
    topic: 'Debugging',
    keyPoints: ['--debug for Inspector', 'Trace for CI failures', 'UI mode for development'],
    interviewTip: 'Describe your debugging workflow',
  },
];

// ============================================
// 2. Top Interview Questions
// ============================================

interface TopQuestion {
  question: string;
  shortAnswer: string;
  category: string;
}

const TOP_INTERVIEW_QUESTIONS: TopQuestion[] = [
  { category: 'Locators', question: 'What locator strategy do you prefer?', shortAnswer: 'getByRole for accessibility, getByTestId for stability' },
  { category: 'Actions', question: 'fill() vs type() difference?', shortAnswer: 'fill() clears first and is instant; type() simulates keystrokes' },
  { category: 'Assertions', question: 'How to assert element does not exist?', shortAnswer: 'toHaveCount(0) - more reliable than not.toBeVisible()' },
  { category: 'Fixtures', question: 'When to use worker scope?', shortAnswer: 'Expensive setup shared across tests (DB, server)' },
  { category: 'Config', question: 'How to run cross-browser tests?', shortAnswer: 'Define projects array with different browsers' },
  { category: 'Debugging', question: 'How to debug CI failures?', shortAnswer: 'Enable trace, download artifact, use Trace Viewer' },
];

// ============================================
// 3. Complete Test Example
// ============================================

const COMPLETE_TEST_EXAMPLE = `
import { test, expect } from '@playwright/test';

test.describe('Login Feature', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
  });

  test('successful login', async ({ page }) => {
    // Actions
    await page.getByLabel('Email').fill('user@test.com');
    await page.getByLabel('Password').fill('password123');
    await page.getByRole('button', { name: 'Sign In' }).click();

    // Assertions
    await expect(page).toHaveURL('/dashboard');
    await expect(page.getByRole('heading', { name: 'Welcome' })).toBeVisible();
  });

  test('invalid credentials', async ({ page }) => {
    await page.getByLabel('Email').fill('wrong@test.com');
    await page.getByLabel('Password').fill('wrongpass');
    await page.getByRole('button', { name: 'Sign In' }).click();

    await expect(page.getByText('Invalid credentials')).toBeVisible();
    await expect(page).toHaveURL('/login');
  });
});`;

// ============================================
// 4. Interview Checklist
// ============================================

const INTERVIEW_CHECKLIST = [
  '[ ] Explain Playwright architecture (browser, context, page)',
  '[ ] Describe locator strategies and preferences',
  '[ ] Explain auto-waiting mechanism',
  '[ ] Discuss test isolation with fixtures',
  '[ ] Describe debugging workflow',
  '[ ] Explain parallel execution',
  '[ ] Discuss CI/CD integration',
  '[ ] Share experience with flaky tests',
];

// ============================================
// 5. Practice Scenarios
// ============================================

function demonstrateCompleteFundamentals(): void {
  console.log('='.repeat(50));
  console.log('📚 COMPLETE PLAYWRIGHT FUNDAMENTALS');
  console.log('='.repeat(50));

  // Quick reference
  console.log('\n1️⃣ Fundamentals Quick Reference:\n');
  FUNDAMENTALS_REFERENCE.slice(0, 4).forEach(topic => {
    console.log(`   📌 ${topic.topic}`);
    console.log(`      Key: ${topic.keyPoints.join(', ')}`);
    console.log(`      Tip: ${topic.interviewTip}`);
  });

  // Top questions
  console.log('\n2️⃣ Top Interview Questions:\n');
  TOP_INTERVIEW_QUESTIONS.slice(0, 4).forEach(q => {
    console.log(`   Q: ${q.question}`);
    console.log(`   A: ${q.shortAnswer}`);
    console.log();
  });

  // Checklist
  console.log('3️⃣ Interview Checklist:\n');
  INTERVIEW_CHECKLIST.slice(0, 4).forEach(item => {
    console.log(`   ${item}`);
  });
}

// Run demonstration
demonstrateCompleteFundamentals();

/**
 * EXERCISE:
 * 1. Write a complete test for a feature
 * 2. Answer all interview questions
 * 3. Debug a failing test
 * 4. Set up cross-browser testing
 * 5. Create custom fixtures
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: Write a test for a search feature.
 * A1: test('search', async ({ page }) => {
 *       await page.goto('/');
 *       await page.getByRole('searchbox').fill('playwright');
 *       await page.getByRole('button', { name: 'Search' }).click();
 *       await expect(page.getByRole('list')).toContainText('Playwright');
 *     });
 *
 * Q2: How do you handle authentication in tests?
 * A2: Use storageState to save/restore auth state, or create
 *     an authenticated fixture that logs in once per worker.
 */

/**
 * LEARNING:
 * - Master locators, actions, assertions
 * - Understand fixtures and hooks
 * - Know debugging tools
 * - Practice explaining concepts
 *
 * ONE LINER:
 * "Fundamentals mastered, interviews conquered."
 */

export { FUNDAMENTALS_REFERENCE, TOP_INTERVIEW_QUESTIONS, INTERVIEW_CHECKLIST };
