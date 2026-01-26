/**
 * Lab 1401: Testing Best Practices (Interview)
 *
 * CONCEPT:
 * Testing best practices ensure maintainable, reliable, and effective tests.
 * Knowing these practices is essential for QA interviews.
 *
 * BULLET POINTS:
 * - Test organization
 * - Naming conventions
 * - Test independence
 * - Maintainability
 *
 * EXAMPLES:
 * - Best practices checklist
 * - Anti-patterns to avoid
 */

// ============================================
// 1. Interview Questions - Best Practices
// ============================================

interface InterviewQuestion {
  question: string;
  answer: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

const BEST_PRACTICE_QUESTIONS: InterviewQuestion[] = [
  {
    question: 'What makes a good test?',
    answer: `Good tests are:
- Fast: Run quickly
- Independent: No dependencies on other tests
- Repeatable: Same result every time
- Self-validating: Pass or fail clearly
- Timely: Written close to code (FIRST principles)`,
    difficulty: 'easy',
  },
  {
    question: 'How should tests be named?',
    answer: `Descriptive naming patterns:
- should_returnX_when_Y
- test_methodName_condition_expectedResult
- Given_When_Then format
Name should describe what is being tested and expected outcome`,
    difficulty: 'easy',
  },
  {
    question: 'What is the AAA pattern?',
    answer: `Arrange-Act-Assert:
- Arrange: Set up test data and conditions
- Act: Execute the code under test
- Assert: Verify the expected outcome
Keeps tests organized and readable`,
    difficulty: 'easy',
  },
  {
    question: 'How do you handle test data?',
    answer: `Test data best practices:
- Use factories/builders for test data
- Avoid hardcoded values
- Clean up after tests
- Use realistic but anonymized data
- Consider data-driven testing`,
    difficulty: 'medium',
  },
  {
    question: 'What are common testing anti-patterns?',
    answer: `Anti-patterns to avoid:
- Flaky tests (non-deterministic)
- Slow tests
- Test interdependence
- Testing implementation details
- Excessive mocking
- Ignoring failing tests`,
    difficulty: 'medium',
  },
];

// ============================================
// 2. Best Practices Categories
// ============================================

interface BestPractice {
  category: string;
  practices: string[];
  antiPatterns: string[];
}

const BEST_PRACTICES: BestPractice[] = [
  {
    category: 'Test Organization',
    practices: [
      'Group related tests together',
      'Use descriptive file names',
      'Mirror source code structure',
      'Separate unit/integration/e2e',
    ],
    antiPatterns: [
      'Random test organization',
      'Mixing test types',
      'Unclear file naming',
    ],
  },
  {
    category: 'Test Independence',
    practices: [
      'Each test sets up own data',
      'Clean up after each test',
      'No shared mutable state',
      'Tests can run in any order',
    ],
    antiPatterns: [
      'Tests depend on order',
      'Shared state between tests',
      'Tests modify global state',
    ],
  },
  {
    category: 'Assertions',
    practices: [
      'One logical assertion per test',
      'Use specific assertions',
      'Include meaningful messages',
      'Assert behavior, not implementation',
    ],
    antiPatterns: [
      'Multiple unrelated assertions',
      'Vague assertions',
      'Asserting implementation details',
    ],
  },
  {
    category: 'Maintainability',
    practices: [
      'DRY - use helpers/fixtures',
      'Keep tests simple',
      'Update tests with code',
      'Delete obsolete tests',
    ],
    antiPatterns: [
      'Copy-paste test code',
      'Complex test logic',
      'Outdated tests',
    ],
  },
];

// ============================================
// 3. FIRST Principles
// ============================================

const FIRST_PRINCIPLES = {
  F: { name: 'Fast', description: 'Tests should run quickly' },
  I: { name: 'Independent', description: 'Tests should not depend on each other' },
  R: { name: 'Repeatable', description: 'Same result in any environment' },
  S: { name: 'Self-validating', description: 'Pass or fail, no manual check' },
  T: { name: 'Timely', description: 'Written at the right time (with code)' },
};

// ============================================
// 4. Example Usage
// ============================================

function reviewBestPractices(): void {
  console.log('='.repeat(50));
  console.log('✅ TESTING BEST PRACTICES - INTERVIEW REVIEW');
  console.log('='.repeat(50));

  // Questions
  console.log('\n1️⃣ Interview Questions:\n');
  BEST_PRACTICE_QUESTIONS.slice(0, 3).forEach((q, i) => {
    console.log(`   Q${i + 1} [${q.difficulty}]: ${q.question}`);
    console.log(`   A: ${q.answer.split('\n')[0]}...\n`);
  });

  // FIRST
  console.log('2️⃣ FIRST Principles:\n');
  Object.entries(FIRST_PRINCIPLES).forEach(([letter, p]) => {
    console.log(`   ${letter} - ${p.name}: ${p.description}`);
  });

  // Categories
  console.log('\n3️⃣ Best Practice Categories:\n');
  BEST_PRACTICES.forEach(bp => {
    console.log(`   📌 ${bp.category}`);
    console.log(`      Do: ${bp.practices[0]}`);
    console.log(`      Don't: ${bp.antiPatterns[0]}`);
  });
}

// Run review
reviewBestPractices();

/**
 * EXERCISE:
 * 1. Apply FIRST principles
 * 2. Use AAA pattern
 * 3. Name tests descriptively
 * 4. Avoid anti-patterns
 * 5. Review test organization
 */

/**
 * LEARNING:
 * - FIRST principles guide good tests
 * - AAA keeps tests organized
 * - Independence prevents flakiness
 * - Maintainability saves time
 *
 * ONE LINER:
 * "Good tests: Fast, Independent, Repeatable, Self-validating, Timely."
 */

export { BEST_PRACTICE_QUESTIONS, BEST_PRACTICES, FIRST_PRINCIPLES };
