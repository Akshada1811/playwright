/**
 * Lab 1444: QA-Specific Interview Questions
 *
 * CONCEPT:
 * QA/SDET interviews include domain-specific questions about testing
 * strategy, test case design, and quality mindset. These questions
 * assess your testing expertise and problem-solving approach.
 *
 * BULLET POINTS:
 * - Test case design questions
 * - Testing strategy questions
 * - Bug investigation scenarios
 * - Quality metrics discussions
 * - Tool and process questions
 *
 * EXAMPLES:
 * - "How would you test X?"
 * - Test case exercises
 * - Bug triage scenarios
 */

// ============================================
// 1. "How Would You Test X?" Questions
// ============================================

interface TestingScenario {
  item: string;
  categories: string[];
  sampleTestCases: string[];
  edgeCases: string[];
  nonFunctional: string[];
}

const TESTING_SCENARIOS: TestingScenario[] = [
  {
    item: 'Login Page',
    categories: ['Functional', 'Security', 'Usability', 'Performance'],
    sampleTestCases: [
      'Valid credentials login successfully',
      'Invalid password shows error',
      'Empty fields show validation',
      'Remember me functionality works',
    ],
    edgeCases: [
      'SQL injection attempts',
      'Very long username/password',
      'Special characters in fields',
      'Multiple failed attempts (lockout)',
    ],
    nonFunctional: [
      'Page load time < 2 seconds',
      'Works on mobile devices',
      'Accessible with screen readers',
      'Handles 1000 concurrent logins',
    ],
  },
  {
    item: 'Shopping Cart',
    categories: ['Functional', 'Integration', 'Edge Cases', 'Performance'],
    sampleTestCases: [
      'Add item to cart',
      'Update quantity',
      'Remove item',
      'Apply discount code',
    ],
    edgeCases: [
      'Add more than available stock',
      'Negative quantity',
      'Expired discount code',
      'Item goes out of stock while in cart',
    ],
    nonFunctional: [
      'Cart persists across sessions',
      'Real-time price updates',
      'Handles large cart (100+ items)',
    ],
  },
  {
    item: 'Search Functionality',
    categories: ['Functional', 'Relevance', 'Performance', 'Edge Cases'],
    sampleTestCases: [
      'Search returns relevant results',
      'No results shows appropriate message',
      'Filters work correctly',
      'Pagination works',
    ],
    edgeCases: [
      'Empty search query',
      'Very long search query',
      'Special characters',
      'SQL injection attempts',
    ],
    nonFunctional: [
      'Results in < 500ms',
      'Handles typos (fuzzy search)',
      'Search suggestions work',
    ],
  },
];

// ============================================
// 2. Test Case Design Framework
// ============================================

interface TestDesignTechnique {
  name: string;
  description: string;
  whenToUse: string;
  example: string;
}

const TEST_DESIGN_TECHNIQUES: TestDesignTechnique[] = [
  {
    name: 'Equivalence Partitioning',
    description: 'Divide inputs into groups that should behave the same',
    whenToUse: 'When inputs can be grouped into valid/invalid classes',
    example: 'Age field: <0 (invalid), 0-120 (valid), >120 (invalid)',
  },
  {
    name: 'Boundary Value Analysis',
    description: 'Test at the edges of equivalence partitions',
    whenToUse: 'When there are numeric ranges or limits',
    example: 'Age 0-120: test -1, 0, 1, 119, 120, 121',
  },
  {
    name: 'Decision Table',
    description: 'Test combinations of conditions and actions',
    whenToUse: 'When multiple conditions affect the outcome',
    example: 'Discount rules based on membership + order amount',
  },
  {
    name: 'State Transition',
    description: 'Test transitions between different states',
    whenToUse: 'When system has distinct states',
    example: 'Order: Created → Paid → Shipped → Delivered',
  },
  {
    name: 'Error Guessing',
    description: 'Use experience to guess likely errors',
    whenToUse: 'Always, as supplement to other techniques',
    example: 'Null inputs, empty strings, special characters',
  },
];

// ============================================
// 3. Bug Investigation Scenarios
// ============================================

interface BugScenario {
  scenario: string;
  questions: string[];
  approach: string[];
  whatTheyAssess: string[];
}

const BUG_SCENARIOS: BugScenario[] = [
  {
    scenario: 'A test passes locally but fails in CI',
    questions: [
      'What could cause this difference?',
      'How would you investigate?',
      'How would you fix it?',
    ],
    approach: [
      'Compare environments (OS, browser versions)',
      'Check for timing/race conditions',
      'Look for hardcoded values or paths',
      'Check test isolation (shared state)',
      'Review CI logs for clues',
    ],
    whatTheyAssess: ['Debugging skills', 'Environment awareness', 'Systematic thinking'],
  },
  {
    scenario: 'Users report a bug that QA cannot reproduce',
    questions: [
      'How would you approach this?',
      'What information would you gather?',
    ],
    approach: [
      'Gather detailed user environment info',
      'Check logs and error tracking',
      'Try to match exact user conditions',
      'Look for intermittent/timing issues',
      'Consider data-specific scenarios',
    ],
    whatTheyAssess: ['Investigation skills', 'User empathy', 'Persistence'],
  },
  {
    scenario: 'Test suite suddenly has many failures',
    questions: [
      'How would you triage this?',
      'What\'s your priority?',
    ],
    approach: [
      'Check if it\'s infrastructure vs code issue',
      'Look for common patterns in failures',
      'Check recent code changes',
      'Verify test environment health',
      'Prioritize by impact and frequency',
    ],
    whatTheyAssess: ['Triage skills', 'Prioritization', 'Calm under pressure'],
  },
];

// ============================================
// 4. Quality Metrics Questions
// ============================================

interface MetricQuestion {
  question: string;
  goodAnswer: string;
  keyPoints: string[];
}

const METRIC_QUESTIONS: MetricQuestion[] = [
  {
    question: 'What metrics do you use to measure test effectiveness?',
    goodAnswer: 'I focus on: defect escape rate (bugs found in production vs testing), test coverage (code and requirements), test execution time, and flakiness rate. But metrics should drive behavior - I avoid vanity metrics.',
    keyPoints: ['Multiple metrics', 'Actionable insights', 'Avoid gaming'],
  },
  {
    question: 'How do you decide what to automate?',
    goodAnswer: 'I consider: frequency of execution, stability of the feature, ROI (time saved vs maintenance cost), risk level, and whether it\'s suitable for automation. Not everything should be automated.',
    keyPoints: ['ROI thinking', 'Risk-based', 'Pragmatic'],
  },
  {
    question: 'How do you handle flaky tests?',
    goodAnswer: 'First, I track and identify flaky tests. Then I quarantine them to prevent blocking CI. I investigate root causes (timing, dependencies, environment) and fix properly rather than just adding retries.',
    keyPoints: ['Systematic approach', 'Root cause focus', 'Don\'t just retry'],
  },
];

// ============================================
// 5. Test Case Generator
// ============================================

class TestCaseGenerator {
  generateForFeature(feature: string, categories: string[]): string[] {
    const testCases: string[] = [];

    categories.forEach(category => {
      switch (category.toLowerCase()) {
        case 'positive':
          testCases.push(`Verify ${feature} works with valid inputs`);
          testCases.push(`Verify ${feature} produces expected output`);
          break;
        case 'negative':
          testCases.push(`Verify ${feature} handles invalid inputs gracefully`);
          testCases.push(`Verify ${feature} shows appropriate error messages`);
          break;
        case 'boundary':
          testCases.push(`Verify ${feature} at minimum boundary`);
          testCases.push(`Verify ${feature} at maximum boundary`);
          break;
        case 'security':
          testCases.push(`Verify ${feature} prevents injection attacks`);
          testCases.push(`Verify ${feature} validates authorization`);
          break;
        case 'performance':
          testCases.push(`Verify ${feature} responds within SLA`);
          testCases.push(`Verify ${feature} handles concurrent users`);
          break;
      }
    });

    return testCases;
  }
}

// ============================================
// 6. Example Usage
// ============================================

function exampleQASpecific(): void {
  console.log('='.repeat(60));
  console.log('🔍 QA-SPECIFIC INTERVIEW QUESTIONS');
  console.log('='.repeat(60));

  // 1. Testing scenarios
  console.log('\n1️⃣ "How Would You Test X?" Examples:\n');
  TESTING_SCENARIOS.forEach(s =>
    console.log(`   ${s.item}: ${s.categories.join(', ')}`)
  );

  // 2. Test design techniques
  console.log('\n2️⃣ Test Design Techniques:\n');
  TEST_DESIGN_TECHNIQUES.slice(0, 3).forEach(t =>
    console.log(`   ${t.name}: ${t.description}`)
  );

  // 3. Bug scenarios
  console.log('\n3️⃣ Bug Investigation Scenarios:\n');
  BUG_SCENARIOS.forEach(s =>
    console.log(`   • ${s.scenario}`)
  );

  // 4. Metric questions
  console.log('\n4️⃣ Metrics Questions:\n');
  METRIC_QUESTIONS.forEach(q =>
    console.log(`   Q: ${q.question.substring(0, 50)}...`)
  );

  // 5. Generate test cases
  console.log('\n5️⃣ Generated Test Cases for "User Registration":\n');
  const generator = new TestCaseGenerator();
  const testCases = generator.generateForFeature('user registration', ['positive', 'negative', 'security']);
  testCases.slice(0, 4).forEach(tc =>
    console.log(`   • ${tc}`)
  );

  // 6. Login page example
  console.log('\n6️⃣ Login Page Test Categories:\n');
  const login = TESTING_SCENARIOS[0];
  console.log(`   Functional: ${login.sampleTestCases.length} cases`);
  console.log(`   Edge Cases: ${login.edgeCases.length} cases`);
  console.log(`   Non-Functional: ${login.nonFunctional.length} cases`);
}

// Run example
exampleQASpecific();

/**
 * EXERCISE:
 * 1. Practice "How would you test X?" for 5 features
 * 2. Apply each test design technique
 * 3. Walk through bug investigation scenarios
 * 4. Prepare answers for metric questions
 * 5. Create test cases for a feature you know
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How detailed should test cases be in interviews?
 * A1: Start with categories, then give specific
 *     examples. Show you can think systematically
 *     and also dive into details when needed.
 *
 * Q2: What if I don't know the domain?
 * A2: Ask clarifying questions about the feature.
 *     Apply general testing principles. Show your
 *     thought process - that's what matters.
 */

/**
 * LEARNING:
 * - Use test design techniques systematically
 * - Think about functional AND non-functional
 * - Always consider edge cases
 * - Show your reasoning process
 *
 * ONE LINER:
 * "QA interviews test how you think about quality, not just what you know."
 */

export { TestCaseGenerator, TESTING_SCENARIOS, TEST_DESIGN_TECHNIQUES, BUG_SCENARIOS };
