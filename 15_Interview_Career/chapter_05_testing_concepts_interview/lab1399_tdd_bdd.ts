/**
 * Lab 1399: TDD & BDD (Testing Concepts Interview)
 *
 * CONCEPT:
 * Test-Driven Development (TDD) and Behavior-Driven Development (BDD)
 * are methodologies for writing better, more testable code.
 *
 * BULLET POINTS:
 * - TDD cycle (Red-Green-Refactor)
 * - BDD and Gherkin syntax
 * - Benefits and challenges
 * - When to use each
 *
 * EXAMPLES:
 * - TDD workflow
 * - BDD scenarios
 */

// ============================================
// 1. Interview Questions - TDD/BDD
// ============================================

interface InterviewQuestion {
  question: string;
  answer: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

const TDD_BDD_QUESTIONS: InterviewQuestion[] = [
  {
    question: 'What is TDD and what is the Red-Green-Refactor cycle?',
    answer: `TDD = Test-Driven Development
1. RED: Write failing test first
2. GREEN: Write minimal code to pass
3. REFACTOR: Improve code, keep tests passing
Benefits: Better design, documentation, confidence`,
    difficulty: 'easy',
  },
  {
    question: 'What is the difference between TDD and BDD?',
    answer: `TDD: Focus on code units, technical, developer-centric
BDD: Focus on behavior, business language, stakeholder-centric
BDD extends TDD with Given/When/Then syntax
BDD improves communication with non-technical team`,
    difficulty: 'medium',
  },
  {
    question: 'What is Gherkin syntax?',
    answer: `Gherkin is BDD's specification language:
Given: Initial context/state
When: Action/event
Then: Expected outcome
And/But: Additional steps
Used by Cucumber, SpecFlow, Behave`,
    difficulty: 'easy',
  },
  {
    question: 'What are the benefits of TDD?',
    answer: `Benefits:
- Better code design (testable code)
- Built-in documentation
- Confidence to refactor
- Catches bugs early
- Reduces debugging time
- Focus on requirements`,
    difficulty: 'medium',
  },
  {
    question: 'What are challenges with TDD?',
    answer: `Challenges:
- Learning curve
- Slower initial development
- Maintaining tests
- Testing legacy code
- Can feel constraining
- Over-testing simple code`,
    difficulty: 'medium',
  },
];

// ============================================
// 2. TDD Cycle
// ============================================

const TDD_CYCLE = {
  red: {
    step: '1. RED',
    action: 'Write a failing test',
    purpose: 'Define expected behavior',
    tips: ['Test should fail for the right reason', 'Keep tests small'],
  },
  green: {
    step: '2. GREEN',
    action: 'Write minimal code to pass',
    purpose: 'Make test pass quickly',
    tips: ['Don\'t optimize yet', 'Just make it work'],
  },
  refactor: {
    step: '3. REFACTOR',
    action: 'Improve code quality',
    purpose: 'Clean up while tests pass',
    tips: ['Remove duplication', 'Improve naming', 'Run tests after each change'],
  },
};

// ============================================
// 3. BDD Examples
// ============================================

const BDD_EXAMPLES = {
  gherkin: `
Feature: User Authentication
  As a user
  I want to log in
  So that I can access my account

  Scenario: Successful login
    Given I am on the login page
    When I enter valid credentials
    And I click the login button
    Then I should see the dashboard
    And I should see a welcome message

  Scenario: Failed login
    Given I am on the login page
    When I enter invalid credentials
    And I click the login button
    Then I should see an error message`,

  cucumber: `
// Step definitions
Given('I am on the login page', async function() {
  await page.goto('/login');
});

When('I enter valid credentials', async function() {
  await page.fill('#email', 'user@example.com');
  await page.fill('#password', 'password123');
});

Then('I should see the dashboard', async function() {
  await expect(page).toHaveURL('/dashboard');
});`,
};

// ============================================
// 4. Comparison
// ============================================

const TDD_VS_BDD = {
  aspect: ['Focus', 'Language', 'Audience', 'Scope', 'Tools'],
  tdd: ['Code', 'Technical', 'Developers', 'Unit/Method', 'Jest, Mocha'],
  bdd: ['Behavior', 'Business', 'Team + Stakeholders', 'Feature', 'Cucumber, SpecFlow'],
};

// ============================================
// 5. Example Usage
// ============================================

function reviewTddBdd(): void {
  console.log('='.repeat(50));
  console.log('🔄 TDD & BDD - INTERVIEW REVIEW');
  console.log('='.repeat(50));

  // Questions
  console.log('\n1️⃣ Interview Questions:\n');
  TDD_BDD_QUESTIONS.slice(0, 3).forEach((q, i) => {
    console.log(`   Q${i + 1} [${q.difficulty}]: ${q.question}`);
    console.log(`   A: ${q.answer.split('\n')[0]}...\n`);
  });

  // TDD Cycle
  console.log('2️⃣ TDD Cycle:\n');
  Object.values(TDD_CYCLE).forEach(step => {
    console.log(`   ${step.step}: ${step.action}`);
  });

  // Comparison
  console.log('\n3️⃣ TDD vs BDD:\n');
  TDD_VS_BDD.aspect.forEach((a, i) => {
    console.log(`   ${a}: TDD=${TDD_VS_BDD.tdd[i]}, BDD=${TDD_VS_BDD.bdd[i]}`);
  });
}

// Run review
reviewTddBdd();

/**
 * EXERCISE:
 * 1. Explain TDD cycle
 * 2. Write Gherkin scenarios
 * 3. Compare TDD vs BDD
 * 4. Practice Red-Green-Refactor
 * 5. Know common BDD tools
 */

/**
 * LEARNING:
 * - TDD: Test first, code second
 * - BDD: Business language tests
 * - Both improve code quality
 * - Choose based on team/project
 *
 * ONE LINER:
 * "TDD: How to build it. BDD: What to build."
 */

export { TDD_BDD_QUESTIONS, TDD_CYCLE, BDD_EXAMPLES, TDD_VS_BDD };
