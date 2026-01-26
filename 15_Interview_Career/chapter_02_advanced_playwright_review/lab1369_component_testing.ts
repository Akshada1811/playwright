/**
 * Lab 1369: Component Testing Review (Interview Prep)
 *
 * CONCEPT:
 * Component testing in Playwright allows testing UI components in isolation.
 * This review covers key concepts, patterns, and common interview questions.
 *
 * BULLET POINTS:
 * - Component mounting and rendering
 * - Props and state testing
 * - Event handling verification
 * - Snapshot testing
 * - Accessibility testing
 *
 * EXAMPLES:
 * - React component testing
 * - Vue component testing
 * - Interview Q&A scenarios
 */

// ============================================
// 1. Interview Questions - Component Testing
// ============================================

interface InterviewQuestion {
  question: string;
  answer: string;
  difficulty: 'easy' | 'medium' | 'hard';
  followUp?: string;
}

const COMPONENT_TESTING_QUESTIONS: InterviewQuestion[] = [
  {
    question: 'What is component testing in Playwright?',
    answer: `Component testing allows you to test UI components in isolation without
running a full application. Playwright's @playwright/experimental-ct-* packages
let you mount components directly in tests, pass props, and verify behavior.`,
    difficulty: 'easy',
    followUp: 'How does it differ from E2E testing?',
  },
  {
    question: 'How do you mount a React component in Playwright?',
    answer: `import { test, expect } from '@playwright/experimental-ct-react';
import { Button } from './Button';

test('button click', async ({ mount }) => {
  let clicked = false;
  const component = await mount(
    <Button onClick={() => clicked = true}>Click me</Button>
  );
  await component.click();
  expect(clicked).toBe(true);
});`,
    difficulty: 'medium',
  },
  {
    question: 'How do you test component props?',
    answer: `Mount the component with different props and verify the rendered output:
const component = await mount(<Card title="Test" disabled={true} />);
await expect(component).toContainText('Test');
await expect(component).toHaveAttribute('aria-disabled', 'true');`,
    difficulty: 'medium',
  },
  {
    question: 'How do you test component state changes?',
    answer: `Interact with the component and verify state-dependent rendering:
const counter = await mount(<Counter initial={0} />);
await counter.getByRole('button', { name: '+' }).click();
await expect(counter.getByText('1')).toBeVisible();`,
    difficulty: 'medium',
  },
  {
    question: 'What are the benefits of component testing over E2E?',
    answer: `1. Faster execution - no full app startup
2. Better isolation - test one component at a time
3. Easier debugging - smaller scope
4. More focused - test component logic directly
5. Less flaky - fewer external dependencies`,
    difficulty: 'easy',
  },
];

// ============================================
// 2. Component Testing Patterns
// ============================================

interface ComponentTestPattern {
  name: string;
  description: string;
  example: string;
}

const COMPONENT_TEST_PATTERNS: ComponentTestPattern[] = [
  {
    name: 'Prop Testing',
    description: 'Test component with various prop combinations',
    example: `test.describe('Button variants', () => {
  for (const variant of ['primary', 'secondary', 'danger']) {
    test(\`renders \${variant} style\`, async ({ mount }) => {
      const btn = await mount(<Button variant={variant} />);
      await expect(btn).toHaveClass(new RegExp(variant));
    });
  }
});`,
  },
  {
    name: 'Event Testing',
    description: 'Verify event handlers are called correctly',
    example: `test('form submission', async ({ mount }) => {
  const onSubmit = vi.fn();
  const form = await mount(<Form onSubmit={onSubmit} />);
  await form.getByLabel('Email').fill('test@example.com');
  await form.getByRole('button', { name: 'Submit' }).click();
  expect(onSubmit).toHaveBeenCalledWith({ email: 'test@example.com' });
});`,
  },
  {
    name: 'Slot/Children Testing',
    description: 'Test component with various children',
    example: `test('card with custom content', async ({ mount }) => {
  const card = await mount(
    <Card>
      <h2>Title</h2>
      <p>Content here</p>
    </Card>
  );
  await expect(card.getByRole('heading')).toContainText('Title');
});`,
  },
];

// ============================================
// 3. Quick Reference
// ============================================

const COMPONENT_TESTING_CHEATSHEET = {
  setup: [
    'npm init playwright@latest -- --ct',
    'Configure playwright-ct.config.ts',
    'Create component tests in *.spec.tsx',
  ],
  mounting: [
    'await mount(<Component />)          // Basic mount',
    'await mount(<Component prop="val"/>) // With props',
    'await mount(<Component>{child}</Component>) // With children',
  ],
  assertions: [
    'await expect(component).toBeVisible()',
    'await expect(component).toContainText("text")',
    'await expect(component).toHaveAttribute("attr", "val")',
    'await expect(component).toHaveClass(/class/)',
  ],
  interactions: [
    'await component.click()',
    'await component.fill("text")',
    'await component.getByRole("button").click()',
    'await component.locator("selector").click()',
  ],
};

// ============================================
// 4. Example Usage
// ============================================

function reviewComponentTesting(): void {
  console.log('='.repeat(50));
  console.log('🧩 COMPONENT TESTING - INTERVIEW REVIEW');
  console.log('='.repeat(50));

  // Questions
  console.log('\n1️⃣ Interview Questions:\n');
  COMPONENT_TESTING_QUESTIONS.slice(0, 3).forEach((q, i) => {
    console.log(`   Q${i + 1} [${q.difficulty}]: ${q.question}`);
    console.log(`   A: ${q.answer.split('\n')[0]}...\n`);
  });

  // Patterns
  console.log('2️⃣ Key Patterns:\n');
  COMPONENT_TEST_PATTERNS.forEach(p => {
    console.log(`   📌 ${p.name}: ${p.description}`);
  });

  // Cheatsheet
  console.log('\n3️⃣ Quick Reference:\n');
  console.log('   Setup:', COMPONENT_TESTING_CHEATSHEET.setup[0]);
  console.log('   Mount:', COMPONENT_TESTING_CHEATSHEET.mounting[0]);
}

// Run review
reviewComponentTesting();

/**
 * EXERCISE:
 * 1. Review all component testing questions
 * 2. Practice mounting components
 * 3. Test props and events
 * 4. Write component tests for a real component
 * 5. Explain patterns in mock interview
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: When would you use component testing vs E2E testing?
 * A1: Component testing for isolated UI logic, E2E for full user flows.
 *     Use both together for comprehensive coverage.
 *
 * Q2: How do you handle async component state?
 * A2: Use await expect with polling or waitFor utilities to
 *     wait for state changes to reflect in the DOM.
 */

/**
 * LEARNING:
 * - Component testing = isolated, fast, focused
 * - Mount components with various props and children
 * - Verify events, state changes, and rendering
 * - Combine with E2E for complete coverage
 *
 * ONE LINER:
 * "Component testing: Test the pieces to trust the puzzle."
 */

export { COMPONENT_TESTING_QUESTIONS, COMPONENT_TEST_PATTERNS, COMPONENT_TESTING_CHEATSHEET };
