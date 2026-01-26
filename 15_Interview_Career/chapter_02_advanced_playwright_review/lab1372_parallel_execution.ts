/**
 * Lab 1372: Parallel Execution Review (Interview Prep)
 *
 * CONCEPT:
 * Parallel execution in Playwright runs tests concurrently for faster feedback.
 * Understanding workers, sharding, and isolation is key for interview success.
 *
 * BULLET POINTS:
 * - Worker configuration
 * - Test isolation
 * - Sharding for CI/CD
 * - Resource management
 * - Debugging parallel failures
 *
 * EXAMPLES:
 * - Configure workers
 * - Shard tests across machines
 * - Handle shared resources
 */

// ============================================
// 1. Interview Questions - Parallel Execution
// ============================================

interface InterviewQuestion {
  question: string;
  answer: string;
  difficulty: 'easy' | 'medium' | 'hard';
  codeExample?: string;
}

const PARALLEL_EXECUTION_QUESTIONS: InterviewQuestion[] = [
  {
    question: 'How does Playwright run tests in parallel?',
    answer: `Playwright uses workers - separate Node.js processes that run tests
concurrently. By default, it uses half the CPU cores. Each worker runs tests
from different files independently with its own browser context.`,
    difficulty: 'easy',
    codeExample: `// playwright.config.ts
export default {
  workers: 4,           // Fixed number
  // OR
  workers: '50%',       // Percentage of CPU cores
  fullyParallel: true,  // Parallelize within files too
};`,
  },
  {
    question: 'What is the difference between workers and fullyParallel?',
    answer: `workers: Number of parallel processes running different test files.
fullyParallel: When true, tests within the same file also run in parallel.
Without fullyParallel, tests in a file run sequentially in one worker.`,
    difficulty: 'medium',
  },
  {
    question: 'How do you shard tests across multiple CI machines?',
    answer: `Use the --shard flag to split tests across machines:`,
    difficulty: 'medium',
    codeExample: `# Machine 1
npx playwright test --shard=1/3

# Machine 2
npx playwright test --shard=2/3

# Machine 3
npx playwright test --shard=3/3`,
  },
  {
    question: 'How do you handle shared resources in parallel tests?',
    answer: `Options: 1) Use test.describe.serial for dependent tests,
2) Use unique identifiers per worker, 3) Use test fixtures with setup/teardown,
4) Lock shared resources with mutex/semaphore patterns.`,
    difficulty: 'hard',
    codeExample: `// Use worker index for unique data
test('create user', async ({ page }, testInfo) => {
  const uniqueEmail = \`user\${testInfo.workerIndex}@test.com\`;
  await page.fill('#email', uniqueEmail);
});`,
  },
  {
    question: 'How do you debug flaky tests in parallel execution?',
    answer: `1) Run with --workers=1 to isolate
2) Use test.describe.serial for order-dependent tests
3) Check for shared state/resources
4) Use --repeat-each to reproduce flakiness
5) Review trace files for timing issues`,
    difficulty: 'hard',
  },
];

// ============================================
// 2. Parallel Execution Patterns
// ============================================

const PARALLEL_PATTERNS = {
  configureWorkers: `// playwright.config.ts
export default {
  workers: process.env.CI ? 2 : undefined, // 2 in CI, auto locally
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
};`,

  serialTests: `// Tests that must run in order
test.describe.serial('checkout flow', () => {
  test('add to cart', async ({ page }) => { /* ... */ });
  test('enter shipping', async ({ page }) => { /* ... */ });
  test('complete payment', async ({ page }) => { /* ... */ });
});`,

  workerFixture: `// Fixture with per-worker setup
const test = base.extend({
  database: async ({}, use, testInfo) => {
    const dbName = \`test_db_\${testInfo.workerIndex}\`;
    const db = await createDatabase(dbName);
    await use(db);
    await db.drop();
  }
});`,

  shardingCI: `# GitHub Actions matrix
jobs:
  test:
    strategy:
      matrix:
        shard: [1, 2, 3, 4]
    steps:
      - run: npx playwright test --shard=\${{ matrix.shard }}/4`,
};

// ============================================
// 3. Quick Reference
// ============================================

const PARALLEL_CHEATSHEET = {
  config: [
    'workers: 4                  // Fixed worker count',
    "workers: '50%'              // Percentage of CPUs",
    'workers: process.env.CI ? 1 : undefined',
    'fullyParallel: true         // Parallel within files',
  ],
  cli: [
    '--workers=4                 // Override config',
    '--shard=1/3                 // Run shard 1 of 3',
    '--repeat-each=3             // Run each test 3 times',
    '--retries=2                 // Retry failed tests',
  ],
  isolation: [
    'test.describe.serial()      // Sequential tests',
    'test.describe.parallel()    // Explicit parallel',
    'testInfo.workerIndex        // Worker identifier',
    'testInfo.parallelIndex      // Test index in worker',
  ],
};

// ============================================
// 4. Example Usage
// ============================================

function reviewParallelExecution(): void {
  console.log('='.repeat(50));
  console.log('⚡ PARALLEL EXECUTION - INTERVIEW REVIEW');
  console.log('='.repeat(50));

  // Questions
  console.log('\n1️⃣ Interview Questions:\n');
  PARALLEL_EXECUTION_QUESTIONS.slice(0, 3).forEach((q, i) => {
    console.log(`   Q${i + 1} [${q.difficulty}]: ${q.question}`);
    console.log(`   A: ${q.answer.split('\n')[0]}\n`);
  });

  // Patterns
  console.log('2️⃣ Key Patterns:\n');
  Object.keys(PARALLEL_PATTERNS).forEach(pattern => {
    console.log(`   📌 ${pattern}`);
  });

  // Cheatsheet
  console.log('\n3️⃣ Quick Reference:\n');
  PARALLEL_CHEATSHEET.config.slice(0, 2).forEach(item => {
    console.log(`   ${item}`);
  });
}

// Run review
reviewParallelExecution();

/**
 * EXERCISE:
 * 1. Review all parallel execution questions
 * 2. Configure workers in playwright.config
 * 3. Practice sharding setup
 * 4. Handle shared resources
 * 5. Explain patterns in mock interview
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What causes flaky tests in parallel execution?
 * A1: Shared state, database conflicts, race conditions,
 *     port conflicts, file system access, timing issues.
 *
 * Q2: How do you optimize parallel execution speed?
 * A2: Balance workers with resources, use sharding in CI,
 *     avoid shared state, use API setup vs UI setup.
 */

/**
 * LEARNING:
 * - Workers = parallel processes for test files
 * - fullyParallel enables parallelism within files
 * - Use sharding for CI distribution
 * - Isolate tests to avoid flakiness
 *
 * ONE LINER:
 * "Parallel execution: More workers, faster feedback."
 */

export { PARALLEL_EXECUTION_QUESTIONS, PARALLEL_PATTERNS, PARALLEL_CHEATSHEET };
