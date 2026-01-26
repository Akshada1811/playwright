/**
 * Lab 1398: Mocking & Stubbing (Testing Concepts Interview)
 *
 * CONCEPT:
 * Mocks, stubs, and fakes isolate code under test. Understanding these
 * test doubles and when to use them is essential for interviews.
 *
 * BULLET POINTS:
 * - Mock vs Stub vs Fake vs Spy
 * - When to use each
 * - Common patterns
 * - Pitfalls to avoid
 *
 * EXAMPLES:
 * - Test double types
 * - Real-world usage
 */

// ============================================
// 1. Interview Questions - Mocking
// ============================================

interface InterviewQuestion {
  question: string;
  answer: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

const MOCKING_QUESTIONS: InterviewQuestion[] = [
  {
    question: 'What is the difference between mock and stub?',
    answer: `Stub: Provides canned answers, no verification
Mock: Includes expectations and verification
Stub = state verification, Mock = behavior verification`,
    difficulty: 'easy',
  },
  {
    question: 'What are the different types of test doubles?',
    answer: `Dummy: Passed but never used
Stub: Returns canned answers
Spy: Records calls for later verification
Mock: Pre-programmed with expectations
Fake: Working implementation (e.g., in-memory DB)`,
    difficulty: 'medium',
  },
  {
    question: 'When should you use mocking?',
    answer: `Use mocking when:
- Testing external dependencies (APIs, DBs)
- Isolating unit under test
- Simulating error conditions
- Speeding up tests
Avoid over-mocking - test real integrations too.`,
    difficulty: 'medium',
  },
  {
    question: 'What are the risks of over-mocking?',
    answer: `Over-mocking problems:
- Tests pass but code is broken
- Mocks don't match real behavior
- Tests become implementation-dependent
- Integration bugs slip through
Balance: Mock at boundaries, not everywhere.`,
    difficulty: 'hard',
  },
  {
    question: 'How do you mock async operations?',
    answer: `Common approaches:
- Return resolved/rejected Promises
- Use fake timers for timeouts
- Mock fetch/HTTP libraries
- Use MSW for network mocking`,
    difficulty: 'medium',
  },
];

// ============================================
// 2. Test Double Types
// ============================================

interface TestDouble {
  name: string;
  purpose: string;
  example: string;
  useWhen: string;
}

const TEST_DOUBLES: TestDouble[] = [
  {
    name: 'Dummy',
    purpose: 'Fill parameter requirements',
    example: 'new Service(null, dummyLogger)',
    useWhen: 'Parameter required but not used in test',
  },
  {
    name: 'Stub',
    purpose: 'Provide canned responses',
    example: 'userService.getUser = () => ({ id: 1, name: "Test" })',
    useWhen: 'Need predictable return values',
  },
  {
    name: 'Spy',
    purpose: 'Record calls for verification',
    example: 'const spy = jest.spyOn(service, "save")',
    useWhen: 'Need to verify calls without replacing',
  },
  {
    name: 'Mock',
    purpose: 'Expectations and verification',
    example: 'const mock = jest.fn().mockReturnValue(42)',
    useWhen: 'Need to verify behavior and calls',
  },
  {
    name: 'Fake',
    purpose: 'Working but simplified implementation',
    example: 'class FakeUserRepository implements UserRepository',
    useWhen: 'Need functional but lightweight alternative',
  },
];

// ============================================
// 3. Mocking Examples
// ============================================

const MOCKING_EXAMPLES = {
  jest: `
// Jest mock function
const mockFn = jest.fn().mockReturnValue(42);

// Mock module
jest.mock('./api', () => ({
  fetchUser: jest.fn().mockResolvedValue({ id: 1 })
}));

// Spy on method
const spy = jest.spyOn(object, 'method');`,

  playwright: `
// Mock network request
await page.route('**/api/users', route => {
  route.fulfill({
    status: 200,
    body: JSON.stringify([{ id: 1, name: 'Test' }])
  });
});`,

  sinon: `
// Sinon stub
const stub = sinon.stub(api, 'fetch').resolves({ data: 'test' });

// Sinon mock with expectations
const mock = sinon.mock(api);
mock.expects('save').once().withArgs('test');`,
};

// ============================================
// 4. Best Practices
// ============================================

const MOCKING_BEST_PRACTICES = {
  do: [
    'Mock at system boundaries (APIs, DBs)',
    'Keep mocks simple and focused',
    'Verify important interactions',
    'Reset mocks between tests',
    'Use realistic test data',
  ],
  dont: [
    'Mock everything - test real code',
    'Create complex mock hierarchies',
    'Couple tests to implementation',
    'Share mocks across unrelated tests',
    'Mock what you don\'t own (use wrappers)',
  ],
  guidelines: [
    'Mock network calls in unit tests',
    'Use fakes for databases in tests',
    'Stub time-dependent code',
    'Spy when you need partial mocking',
  ],
};

// ============================================
// 5. Example Usage
// ============================================

function reviewMocking(): void {
  console.log('='.repeat(50));
  console.log('🎭 MOCKING & STUBBING - INTERVIEW REVIEW');
  console.log('='.repeat(50));

  // Questions
  console.log('\n1️⃣ Interview Questions:\n');
  MOCKING_QUESTIONS.slice(0, 3).forEach((q, i) => {
    console.log(`   Q${i + 1} [${q.difficulty}]: ${q.question}`);
    console.log(`   A: ${q.answer.split('\n')[0]}...\n`);
  });

  // Test doubles
  console.log('2️⃣ Test Double Types:\n');
  TEST_DOUBLES.forEach(td => {
    console.log(`   📌 ${td.name}: ${td.purpose}`);
  });

  // Best practices
  console.log('\n3️⃣ Best Practices:\n');
  console.log('   DO:');
  MOCKING_BEST_PRACTICES.do.slice(0, 3).forEach(p => console.log(`     ✅ ${p}`));
}

// Run review
reviewMocking();

/**
 * EXERCISE:
 * 1. Explain test double types
 * 2. Know when to use each
 * 3. Practice with Jest mocks
 * 4. Understand over-mocking risks
 * 5. Mock async operations
 */

/**
 * LEARNING:
 * - Mock at boundaries, not everywhere
 * - Stub for state, mock for behavior
 * - Avoid over-mocking
 * - Use realistic test data
 *
 * ONE LINER:
 * "Mock dependencies, not the code under test."
 */

export { MOCKING_QUESTIONS, TEST_DOUBLES, MOCKING_EXAMPLES, MOCKING_BEST_PRACTICES };
