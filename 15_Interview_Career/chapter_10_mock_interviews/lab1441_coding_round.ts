/**
 * Lab 1441: Coding Interview Round Practice
 *
 * CONCEPT:
 * The coding round tests your ability to write clean, working code
 * under pressure. For SDET roles, expect problems related to testing,
 * string manipulation, data structures, and automation scenarios.
 *
 * BULLET POINTS:
 * - Common coding patterns
 * - SDET-specific problems
 * - Problem-solving approach
 * - Code quality expectations
 * - Time management
 *
 * EXAMPLES:
 * - Practice problems with solutions
 * - Step-by-step approach
 * - Common patterns
 */

// ============================================
// 1. Coding Problem Categories for SDET
// ============================================

interface ProblemCategory {
  category: string;
  frequency: 'high' | 'medium' | 'low';
  examples: string[];
  skills: string[];
}

const SDET_PROBLEM_CATEGORIES: ProblemCategory[] = [
  {
    category: 'String Manipulation',
    frequency: 'high',
    examples: ['Parse log files', 'Validate formats', 'Extract data'],
    skills: ['Regex', 'String methods', 'Parsing'],
  },
  {
    category: 'Array/Object Processing',
    frequency: 'high',
    examples: ['Filter test results', 'Group by status', 'Find duplicates'],
    skills: ['map/filter/reduce', 'Sorting', 'Searching'],
  },
  {
    category: 'Test Case Generation',
    frequency: 'high',
    examples: ['Generate test data', 'Boundary values', 'Combinations'],
    skills: ['Combinatorics', 'Edge cases', 'Data generation'],
  },
  {
    category: 'API/Data Validation',
    frequency: 'medium',
    examples: ['Validate JSON schema', 'Compare responses', 'Check contracts'],
    skills: ['JSON handling', 'Schema validation', 'Deep comparison'],
  },
  {
    category: 'Algorithms',
    frequency: 'medium',
    examples: ['Search algorithms', 'Graph traversal', 'Dynamic programming'],
    skills: ['Big O', 'Data structures', 'Optimization'],
  },
];

// ============================================
// 2. Practice Problems with Solutions
// ============================================

interface CodingProblem {
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  description: string;
  examples: { input: string; output: string }[];
  solution: string;
  timeComplexity: string;
  testCases: string[];
}

const PRACTICE_PROBLEMS: CodingProblem[] = [
  {
    title: 'Parse Test Results',
    difficulty: 'easy',
    description: 'Given an array of test results, return a summary with pass/fail counts.',
    examples: [
      {
        input: '[{name: "test1", status: "pass"}, {name: "test2", status: "fail"}]',
        output: '{total: 2, passed: 1, failed: 1, passRate: 50}',
      },
    ],
    solution: `function parseTestResults(results: {name: string, status: string}[]) {
  const passed = results.filter(r => r.status === 'pass').length;
  const failed = results.filter(r => r.status === 'fail').length;
  return {
    total: results.length,
    passed,
    failed,
    passRate: results.length > 0 ? Math.round((passed / results.length) * 100) : 0
  };
}`,
    timeComplexity: 'O(n)',
    testCases: ['Empty array', 'All pass', 'All fail', 'Mixed results'],
  },
  {
    title: 'Find Flaky Tests',
    difficulty: 'medium',
    description: 'Given test run history, find tests that have both passed and failed.',
    examples: [
      {
        input: '[{test: "A", runs: ["pass", "fail", "pass"]}, {test: "B", runs: ["pass", "pass"]}]',
        output: '["A"]',
      },
    ],
    solution: `function findFlakyTests(history: {test: string, runs: string[]}[]): string[] {
  return history
    .filter(t => {
      const hasPass = t.runs.includes('pass');
      const hasFail = t.runs.includes('fail');
      return hasPass && hasFail;
    })
    .map(t => t.test);
}`,
    timeComplexity: 'O(n * m) where m is average runs per test',
    testCases: ['No flaky tests', 'All flaky', 'Single run tests'],
  },
  {
    title: 'Generate Test Combinations',
    difficulty: 'medium',
    description: 'Generate all combinations of test parameters for pairwise testing.',
    examples: [
      {
        input: '{browser: ["chrome", "firefox"], os: ["win", "mac"]}',
        output: '[{browser: "chrome", os: "win"}, {browser: "chrome", os: "mac"}, ...]',
      },
    ],
    solution: `function generateCombinations(params: Record<string, string[]>): Record<string, string>[] {
  const keys = Object.keys(params);
  if (keys.length === 0) return [{}];

  const [first, ...rest] = keys;
  const subCombinations = generateCombinations(
    Object.fromEntries(rest.map(k => [k, params[k]]))
  );

  const result: Record<string, string>[] = [];
  for (const value of params[first]) {
    for (const sub of subCombinations) {
      result.push({ [first]: value, ...sub });
    }
  }
  return result;
}`,
    timeComplexity: 'O(product of all array lengths)',
    testCases: ['Empty params', 'Single param', 'Multiple params'],
  },
];

// ============================================
// 3. Problem-Solving Framework
// ============================================

interface SolvingStep {
  step: number;
  name: string;
  duration: string;
  actions: string[];
}

const SOLVING_FRAMEWORK: SolvingStep[] = [
  {
    step: 1,
    name: 'Understand',
    duration: '2-3 min',
    actions: [
      'Read problem carefully',
      'Ask clarifying questions',
      'Identify inputs and outputs',
      'Note constraints',
    ],
  },
  {
    step: 2,
    name: 'Examples',
    duration: '2-3 min',
    actions: [
      'Work through given examples',
      'Create your own examples',
      'Identify edge cases',
      'Verify understanding',
    ],
  },
  {
    step: 3,
    name: 'Approach',
    duration: '3-5 min',
    actions: [
      'Think of multiple approaches',
      'Discuss trade-offs',
      'Choose best approach',
      'Explain your reasoning',
    ],
  },
  {
    step: 4,
    name: 'Code',
    duration: '15-20 min',
    actions: [
      'Write clean, readable code',
      'Use meaningful names',
      'Handle edge cases',
      'Think aloud while coding',
    ],
  },
  {
    step: 5,
    name: 'Test',
    duration: '5-7 min',
    actions: [
      'Trace through with examples',
      'Test edge cases',
      'Fix any bugs',
      'Discuss optimizations',
    ],
  },
];

// ============================================
// 4. Code Quality Checklist
// ============================================

interface QualityCheck {
  category: string;
  checks: string[];
}

const CODE_QUALITY_CHECKS: QualityCheck[] = [
  {
    category: 'Correctness',
    checks: [
      'Handles all test cases',
      'Edge cases covered',
      'No off-by-one errors',
      'Correct return type',
    ],
  },
  {
    category: 'Readability',
    checks: [
      'Meaningful variable names',
      'Clear function structure',
      'Appropriate comments',
      'Consistent formatting',
    ],
  },
  {
    category: 'Efficiency',
    checks: [
      'Reasonable time complexity',
      'No unnecessary operations',
      'Appropriate data structures',
      'Memory efficient',
    ],
  },
  {
    category: 'Robustness',
    checks: [
      'Input validation',
      'Error handling',
      'Null/undefined checks',
      'Type safety',
    ],
  },
];

// ============================================
// 5. Common Mistakes
// ============================================

interface CodingMistake {
  mistake: string;
  example: string;
  fix: string;
}

const COMMON_MISTAKES: CodingMistake[] = [
  {
    mistake: 'Not asking clarifying questions',
    example: 'Assuming input is always valid',
    fix: 'Ask about edge cases, constraints, input format',
  },
  {
    mistake: 'Jumping to code too quickly',
    example: 'Starting to type before understanding',
    fix: 'Spend 5 minutes understanding and planning',
  },
  {
    mistake: 'Not testing your code',
    example: 'Saying "I think this works"',
    fix: 'Trace through with examples, test edge cases',
  },
  {
    mistake: 'Silent coding',
    example: 'Typing without explaining',
    fix: 'Think aloud, explain your reasoning',
  },
  {
    mistake: 'Giving up too easily',
    example: 'Saying "I don\'t know" immediately',
    fix: 'Break down the problem, try simpler cases',
  },
];

// ============================================
// 6. Example Usage
// ============================================

function exampleCodingRound(): void {
  console.log('='.repeat(60));
  console.log('💻 CODING INTERVIEW ROUND');
  console.log('='.repeat(60));

  // 1. Problem categories
  console.log('\n1️⃣ SDET Problem Categories:\n');
  SDET_PROBLEM_CATEGORIES.filter(c => c.frequency === 'high').forEach(c =>
    console.log(`   ${c.category}: ${c.examples.slice(0, 2).join(', ')}`)
  );

  // 2. Sample problem
  console.log('\n2️⃣ Sample Problem:\n');
  const problem = PRACTICE_PROBLEMS[0];
  console.log(`   ${problem.title} (${problem.difficulty})`);
  console.log(`   ${problem.description}`);

  // 3. Solving framework
  console.log('\n3️⃣ Problem-Solving Framework:\n');
  SOLVING_FRAMEWORK.forEach(s =>
    console.log(`   ${s.step}. ${s.name} (${s.duration})`)
  );

  // 4. Code quality
  console.log('\n4️⃣ Code Quality Checks:\n');
  CODE_QUALITY_CHECKS.forEach(c =>
    console.log(`   ${c.category}: ${c.checks.length} checks`)
  );

  // 5. Common mistakes
  console.log('\n5️⃣ Mistakes to Avoid:\n');
  COMMON_MISTAKES.slice(0, 3).forEach(m =>
    console.log(`   ✗ ${m.mistake}`)
  );

  // 6. Run sample solution
  console.log('\n6️⃣ Sample Solution Output:\n');
  const testResults = [
    { name: 'test1', status: 'pass' },
    { name: 'test2', status: 'fail' },
    { name: 'test3', status: 'pass' },
  ];
  const passed = testResults.filter(r => r.status === 'pass').length;
  console.log(`   Input: ${testResults.length} tests`);
  console.log(`   Output: ${passed} passed, ${testResults.length - passed} failed`);
}

// Run example
exampleCodingRound();

/**
 * EXERCISE:
 * 1. Solve each practice problem
 * 2. Time yourself (30-45 min per problem)
 * 3. Practice thinking aloud
 * 4. Review and optimize solutions
 * 5. Create test cases for each solution
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What if I get stuck during coding?
 * A1: Break down the problem into smaller parts.
 *     Solve a simpler version first. Ask for hints
 *     if allowed. Don't panic - stay calm.
 *
 * Q2: Should I optimize immediately?
 * A2: Get a working solution first, then optimize.
 *     Mention potential optimizations even if you
 *     don't implement them.
 */

/**
 * LEARNING:
 * - Follow a structured approach
 * - Think aloud throughout
 * - Test your code
 * - Practice regularly
 *
 * ONE LINER:
 * "Coding interviews reward process as much as the final answer."
 */

export { SDET_PROBLEM_CATEGORIES, PRACTICE_PROBLEMS, SOLVING_FRAMEWORK, CODE_QUALITY_CHECKS };
