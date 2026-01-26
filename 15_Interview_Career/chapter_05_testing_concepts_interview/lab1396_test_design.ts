/**
 * Lab 1396: Test Design Techniques (Interview)
 *
 * CONCEPT:
 * Test design techniques help create effective test cases. Understanding
 * these techniques is essential for QA interviews.
 *
 * BULLET POINTS:
 * - Equivalence partitioning
 * - Boundary value analysis
 * - Decision tables
 * - State transition testing
 * - Error guessing
 *
 * EXAMPLES:
 * - Technique applications
 * - When to use each
 */

// ============================================
// 1. Interview Questions - Test Design
// ============================================

interface InterviewQuestion {
  question: string;
  answer: string;
  difficulty: 'easy' | 'medium' | 'hard';
  example?: string;
}

const TEST_DESIGN_QUESTIONS: InterviewQuestion[] = [
  {
    question: 'What is equivalence partitioning?',
    answer: `Divide inputs into groups (partitions) where all values in a group
should behave the same. Test one value from each partition instead of all.`,
    difficulty: 'easy',
    example: `Age field (0-120):
Partitions: Invalid (<0), Valid (0-120), Invalid (>120)
Test: -1, 25, 150 (one from each)`,
  },
  {
    question: 'What is boundary value analysis?',
    answer: `Test values at the edges of equivalence partitions where
bugs commonly occur. Test min, max, and one above/below.`,
    difficulty: 'easy',
    example: `Age field (0-120):
Test: -1, 0, 1, 119, 120, 121`,
  },
  {
    question: 'What is a decision table?',
    answer: `A table showing all combinations of conditions and their
expected outcomes. Useful for complex business logic with multiple conditions.`,
    difficulty: 'medium',
    example: `Discount rules:
Member | Coupon | Discount
Y      | Y      | 25%
Y      | N      | 10%
N      | Y      | 15%
N      | N      | 0%`,
  },
  {
    question: 'What is state transition testing?',
    answer: `Test how a system moves between states based on inputs.
Useful for workflows, state machines, and UI flows.`,
    difficulty: 'medium',
    example: `Shopping cart states:
Empty → Item Added → Cart
Cart → Checkout → Payment
Payment → Success → Complete
Payment → Failure → Cart`,
  },
  {
    question: 'What is error guessing?',
    answer: `Experience-based technique where testers anticipate errors
based on past experience. Test common error scenarios.`,
    difficulty: 'easy',
    example: `Common errors to test:
- Empty inputs
- Special characters
- Very long strings
- Null/undefined
- Network failures`,
  },
];

// ============================================
// 2. Test Design Techniques
// ============================================

interface DesignTechnique {
  name: string;
  description: string;
  whenToUse: string[];
  example: string;
}

const DESIGN_TECHNIQUES: DesignTechnique[] = [
  {
    name: 'Equivalence Partitioning',
    description: 'Divide inputs into classes with same behavior',
    whenToUse: [
      'Input fields with ranges',
      'Dropdown selections',
      'Multiple input categories',
    ],
    example: `// Testing age input (valid: 18-65)
const partitions = {
  tooYoung: 10,    // < 18
  valid: 30,       // 18-65
  tooOld: 70       // > 65
};`,
  },
  {
    name: 'Boundary Value Analysis',
    description: 'Test at partition boundaries',
    whenToUse: [
      'Numeric ranges',
      'Date ranges',
      'Array limits',
    ],
    example: `// Testing age 18-65
const boundaries = [17, 18, 19, 64, 65, 66];`,
  },
  {
    name: 'Decision Table',
    description: 'Table of condition combinations',
    whenToUse: [
      'Complex business rules',
      'Multiple conditions',
      'Different action combinations',
    ],
    example: `// Shipping calculation
[Premium, Express, Weight] → Cost
[Y, Y, <5kg] → Free
[Y, N, any] → $5
[N, Y, <5kg] → $10`,
  },
  {
    name: 'State Transition',
    description: 'Test state changes and transitions',
    whenToUse: [
      'Workflows',
      'UI navigation',
      'Order processing',
    ],
    example: `// Order states
Draft → Submitted → Processing → Shipped → Delivered
      ↘ Cancelled`,
  },
];

// ============================================
// 3. Test Case Design Principles
// ============================================

const DESIGN_PRINCIPLES = {
  arrangement: 'AAA: Arrange, Act, Assert',
  independence: 'Tests should not depend on each other',
  repeatability: 'Same result every time',
  naming: 'Descriptive names: should_returnX_when_Y',
  singleAssert: 'One logical assertion per test',
  isolation: 'No shared mutable state',
};

// ============================================
// 4. Example Usage
// ============================================

function reviewTestDesign(): void {
  console.log('='.repeat(50));
  console.log('📐 TEST DESIGN - INTERVIEW REVIEW');
  console.log('='.repeat(50));

  // Questions
  console.log('\n1️⃣ Interview Questions:\n');
  TEST_DESIGN_QUESTIONS.slice(0, 3).forEach((q, i) => {
    console.log(`   Q${i + 1} [${q.difficulty}]: ${q.question}`);
    console.log(`   A: ${q.answer.split('\n')[0]}...\n`);
  });

  // Techniques
  console.log('2️⃣ Design Techniques:\n');
  DESIGN_TECHNIQUES.forEach(t => {
    console.log(`   📌 ${t.name}`);
    console.log(`      Use: ${t.whenToUse[0]}`);
  });

  // Principles
  console.log('\n3️⃣ Design Principles:\n');
  Object.entries(DESIGN_PRINCIPLES).slice(0, 4).forEach(([k, v]) => {
    console.log(`   ${k}: ${v}`);
  });
}

// Run review
reviewTestDesign();

/**
 * EXERCISE:
 * 1. Apply equivalence partitioning
 * 2. Use boundary value analysis
 * 3. Create decision tables
 * 4. Map state transitions
 * 5. Practice error guessing
 */

/**
 * LEARNING:
 * - Equivalence partitioning reduces test cases
 * - Boundary analysis catches edge bugs
 * - Decision tables for complex logic
 * - State diagrams for workflows
 *
 * ONE LINER:
 * "Good test design: maximum coverage, minimum tests."
 */

export { TEST_DESIGN_QUESTIONS, DESIGN_TECHNIQUES, DESIGN_PRINCIPLES };
