/**
 * Lab 1397: Test Coverage (Testing Concepts Interview)
 *
 * CONCEPT:
 * Test coverage measures how much code is executed by tests.
 * Understanding coverage types and limitations is key for interviews.
 *
 * BULLET POINTS:
 * - Coverage types
 * - Coverage metrics
 * - Coverage limitations
 * - Best practices
 *
 * EXAMPLES:
 * - Coverage types explained
 * - Realistic targets
 */

// ============================================
// 1. Interview Questions - Coverage
// ============================================

interface InterviewQuestion {
  question: string;
  answer: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

const COVERAGE_QUESTIONS: InterviewQuestion[] = [
  {
    question: 'What are the different types of code coverage?',
    answer: `Line coverage: % of lines executed
Branch coverage: % of branches (if/else) taken
Function coverage: % of functions called
Statement coverage: % of statements executed
Path coverage: % of execution paths (most thorough)`,
    difficulty: 'easy',
  },
  {
    question: 'What is a good coverage percentage?',
    answer: `There's no magic number. General guidelines:
- 70-80%: Good for most projects
- 80-90%: Critical business logic
- 100%: Usually diminishing returns
Focus on meaningful coverage, not just numbers.`,
    difficulty: 'medium',
  },
  {
    question: 'What are the limitations of code coverage?',
    answer: `High coverage ≠ good tests:
- Doesn't measure test quality
- Doesn't catch missing requirements
- Can miss edge cases
- Doesn't guarantee bug-free code
Coverage is a tool, not a goal.`,
    difficulty: 'medium',
  },
  {
    question: 'What is branch coverage vs line coverage?',
    answer: `Line coverage: Was this line executed?
Branch coverage: Were both true/false paths taken?

Example: if (a && b) - needs 4 tests for full branch coverage
but only 2 for line coverage (true and false).`,
    difficulty: 'medium',
  },
  {
    question: 'How do you improve coverage effectively?',
    answer: `1. Focus on uncovered critical paths first
2. Look at branch coverage, not just lines
3. Write tests for business logic
4. Don't write tests just for coverage
5. Use coverage to find gaps, not as a goal`,
    difficulty: 'medium',
  },
];

// ============================================
// 2. Coverage Types
// ============================================

interface CoverageType {
  name: string;
  measures: string;
  example: string;
  limitation: string;
}

const COVERAGE_TYPES: CoverageType[] = [
  {
    name: 'Line Coverage',
    measures: 'Percentage of lines executed',
    example: '10 lines, 8 executed = 80%',
    limitation: 'Doesn\'t measure if conditions tested',
  },
  {
    name: 'Branch Coverage',
    measures: 'Percentage of branches (true/false) taken',
    example: '4 branches, 3 taken = 75%',
    limitation: 'Doesn\'t cover all path combinations',
  },
  {
    name: 'Function Coverage',
    measures: 'Percentage of functions called',
    example: '10 functions, 9 called = 90%',
    limitation: 'Doesn\'t verify function correctness',
  },
  {
    name: 'Statement Coverage',
    measures: 'Percentage of statements executed',
    example: 'Similar to line but counts multi-statement lines',
    limitation: 'Basic metric, easy to game',
  },
];

// ============================================
// 3. Coverage Best Practices
// ============================================

const COVERAGE_BEST_PRACTICES = {
  do: [
    'Focus on critical business logic',
    'Use coverage to find gaps',
    'Aim for branch coverage on complex conditions',
    'Review uncovered code regularly',
    'Set realistic team targets',
  ],
  dont: [
    'Chase 100% coverage blindly',
    'Write tests just to hit numbers',
    'Ignore test quality for coverage',
    'Compare coverage across different projects',
    'Skip code review because coverage is high',
  ],
  targets: {
    minimum: '60%: Starting point',
    good: '70-80%: Reasonable for most projects',
    high: '80-90%: Critical systems, libraries',
    warning: '100%: Often means testing trivial code',
  },
};

// ============================================
// 4. Coverage Tools
// ============================================

const COVERAGE_TOOLS = {
  javascript: ['Istanbul/nyc', 'c8', 'Jest --coverage', 'Vitest'],
  python: ['coverage.py', 'pytest-cov'],
  java: ['JaCoCo', 'Cobertura'],
  general: ['SonarQube', 'Codecov', 'Coveralls'],
};

// ============================================
// 5. Example Usage
// ============================================

function reviewCoverage(): void {
  console.log('='.repeat(50));
  console.log('📊 TEST COVERAGE - INTERVIEW REVIEW');
  console.log('='.repeat(50));

  // Questions
  console.log('\n1️⃣ Interview Questions:\n');
  COVERAGE_QUESTIONS.slice(0, 3).forEach((q, i) => {
    console.log(`   Q${i + 1} [${q.difficulty}]: ${q.question}`);
    console.log(`   A: ${q.answer.split('\n')[0]}...\n`);
  });

  // Types
  console.log('2️⃣ Coverage Types:\n');
  COVERAGE_TYPES.forEach(t => {
    console.log(`   📌 ${t.name}: ${t.measures}`);
  });

  // Best practices
  console.log('\n3️⃣ Best Practices:\n');
  console.log('   DO:');
  COVERAGE_BEST_PRACTICES.do.slice(0, 3).forEach(p => {
    console.log(`     ✅ ${p}`);
  });
  console.log('   DON\'T:');
  COVERAGE_BEST_PRACTICES.dont.slice(0, 3).forEach(p => {
    console.log(`     ❌ ${p}`);
  });
}

// Run review
reviewCoverage();

/**
 * EXERCISE:
 * 1. Explain coverage types
 * 2. Discuss limitations
 * 3. Set realistic targets
 * 4. Use coverage tools
 * 5. Analyze coverage reports
 */

/**
 * LEARNING:
 * - Coverage is a tool, not a goal
 * - Branch > line coverage
 * - Quality over quantity
 * - Focus on critical paths
 *
 * ONE LINER:
 * "High coverage doesn't mean bug-free code."
 */

export { COVERAGE_QUESTIONS, COVERAGE_TYPES, COVERAGE_BEST_PRACTICES };
