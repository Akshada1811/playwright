/**
 * Lab 1395: Test Types (Testing Concepts Interview)
 *
 * CONCEPT:
 * Understanding different test types is fundamental for QA interviews.
 * Know the testing pyramid, when to use each type, and tradeoffs.
 *
 * BULLET POINTS:
 * - Unit tests
 * - Integration tests
 * - E2E tests
 * - Testing pyramid
 * - When to use each
 *
 * EXAMPLES:
 * - Test type characteristics
 * - Tradeoffs and decisions
 */

// ============================================
// 1. Interview Questions - Test Types
// ============================================

interface InterviewQuestion {
  question: string;
  answer: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

const TEST_TYPE_QUESTIONS: InterviewQuestion[] = [
  {
    question: 'What is the testing pyramid?',
    answer: `The testing pyramid suggests:
- Many unit tests (fast, isolated, cheap)
- Some integration tests (test connections)
- Few E2E tests (slow, expensive, flaky)
Purpose: Balance coverage, speed, and maintenance cost.`,
    difficulty: 'easy',
  },
  {
    question: 'What is the difference between unit and integration tests?',
    answer: `Unit tests: Test single units in isolation, mock dependencies
Integration tests: Test how components work together, fewer mocks
Unit = fast, focused, many; Integration = slower, broader, fewer`,
    difficulty: 'easy',
  },
  {
    question: 'When should you use E2E tests?',
    answer: `E2E tests for critical user flows and happy paths:
- Login/authentication
- Checkout/payment
- Core business workflows
Avoid for edge cases - use unit tests instead.`,
    difficulty: 'medium',
  },
  {
    question: 'What is the difference between smoke and regression tests?',
    answer: `Smoke tests: Quick sanity check that app is working
- Run after deployment, covers critical paths
Regression tests: Comprehensive suite ensuring no features broke
- Run before release, covers all functionality`,
    difficulty: 'medium',
  },
  {
    question: 'What are the tradeoffs of E2E vs unit tests?',
    answer: `E2E: High confidence, slow, flaky, hard to debug
Unit: Fast, reliable, easy to debug, less realistic
Balance: Many units + some integration + few E2E`,
    difficulty: 'medium',
  },
];

// ============================================
// 2. Test Types Overview
// ============================================

interface TestType {
  name: string;
  characteristics: string[];
  pros: string[];
  cons: string[];
  tools: string[];
}

const TEST_TYPES: TestType[] = [
  {
    name: 'Unit Tests',
    characteristics: [
      'Test single function/method',
      'Isolated - mock all dependencies',
      'Fast execution (ms)',
      'High volume (hundreds+)',
    ],
    pros: ['Fast feedback', 'Easy to debug', 'Document code', 'Cheap to run'],
    cons: ['Don\'t catch integration issues', 'Can over-mock'],
    tools: ['Jest', 'Mocha', 'Vitest', 'pytest'],
  },
  {
    name: 'Integration Tests',
    characteristics: [
      'Test component interactions',
      'Minimal mocking',
      'Medium speed (seconds)',
      'Medium volume',
    ],
    pros: ['Catch integration bugs', 'More realistic', 'API contract testing'],
    cons: ['Slower than unit', 'More setup needed'],
    tools: ['Jest', 'Supertest', 'Testcontainers'],
  },
  {
    name: 'E2E Tests',
    characteristics: [
      'Test complete user flows',
      'Real browser/app',
      'Slow (seconds-minutes)',
      'Low volume (critical paths)',
    ],
    pros: ['Highest confidence', 'Test real user experience'],
    cons: ['Slow', 'Flaky', 'Hard to debug', 'Expensive'],
    tools: ['Playwright', 'Cypress', 'Selenium'],
  },
  {
    name: 'Component Tests',
    characteristics: [
      'Test UI components isolated',
      'Mock external deps',
      'Fast-medium speed',
      'Medium volume',
    ],
    pros: ['Test UI in isolation', 'Fast feedback'],
    cons: ['Setup complexity'],
    tools: ['Playwright CT', 'Testing Library', 'Storybook'],
  },
];

// ============================================
// 3. Testing Pyramid
// ============================================

const TESTING_PYRAMID = `
        /\\
       /E2E\\        <- Few (5-10%)
      /------\\
     /  INT   \\     <- Some (20-30%)
    /----------\\
   /   UNIT     \\   <- Many (60-70%)
  ----------------
`;

const PYRAMID_EXPLANATION = {
  unit: {
    percentage: '60-70%',
    purpose: 'Verify individual functions work correctly',
    speed: 'Milliseconds',
    cost: 'Low',
  },
  integration: {
    percentage: '20-30%',
    purpose: 'Verify components work together',
    speed: 'Seconds',
    cost: 'Medium',
  },
  e2e: {
    percentage: '5-10%',
    purpose: 'Verify critical user journeys',
    speed: 'Minutes',
    cost: 'High',
  },
};

// ============================================
// 4. Example Usage
// ============================================

function reviewTestTypes(): void {
  console.log('='.repeat(50));
  console.log('📊 TEST TYPES - INTERVIEW REVIEW');
  console.log('='.repeat(50));

  // Pyramid
  console.log('\n1️⃣ Testing Pyramid:\n');
  console.log(TESTING_PYRAMID);

  // Questions
  console.log('2️⃣ Interview Questions:\n');
  TEST_TYPE_QUESTIONS.slice(0, 3).forEach((q, i) => {
    console.log(`   Q${i + 1} [${q.difficulty}]: ${q.question}`);
    console.log(`   A: ${q.answer.split('\n')[0]}...\n`);
  });

  // Types
  console.log('3️⃣ Test Types Summary:\n');
  TEST_TYPES.forEach(t => {
    console.log(`   📌 ${t.name}: ${t.characteristics[0]}`);
  });
}

// Run review
reviewTestTypes();

/**
 * EXERCISE:
 * 1. Explain testing pyramid
 * 2. Know when to use each type
 * 3. Discuss tradeoffs
 * 4. Name tools for each type
 * 5. Practice test classification
 */

/**
 * LEARNING:
 * - Follow the testing pyramid
 * - Unit tests are foundation
 * - E2E for critical paths only
 * - Balance speed vs confidence
 *
 * ONE LINER:
 * "Right test type for the right purpose."
 */

export { TEST_TYPE_QUESTIONS, TEST_TYPES, PYRAMID_EXPLANATION };
