/**
 * Lab 1360: Playwright Actions Review - Interview Prep
 *
 * CONCEPT:
 * Actions are how tests interact with web pages. Understanding
 * click, fill, type, and other actions with their options is
 * crucial for writing reliable tests.
 *
 * BULLET POINTS:
 * - Click actions and variants
 * - Input actions (fill, type, clear)
 * - Keyboard and mouse actions
 * - Drag and drop
 * - File uploads
 *
 * EXAMPLES:
 * - Common action patterns
 * - Handling edge cases
 * - Action options
 */

// ============================================
// 1. Action Types Reference
// ============================================

interface ActionExample {
  action: string;
  syntax: string;
  description: string;
  options?: string;
}

const PLAYWRIGHT_ACTIONS: ActionExample[] = [
  { action: 'click', syntax: "await locator.click()", description: 'Single click', options: 'button, modifiers, position, force' },
  { action: 'dblclick', syntax: "await locator.dblclick()", description: 'Double click', options: 'Same as click' },
  { action: 'fill', syntax: "await locator.fill('text')", description: 'Clear and type (recommended)', options: 'force, timeout' },
  { action: 'type', syntax: "await locator.type('text')", description: 'Type character by character', options: 'delay' },
  { action: 'press', syntax: "await locator.press('Enter')", description: 'Press keyboard key', options: 'delay' },
  { action: 'check', syntax: "await locator.check()", description: 'Check checkbox', options: 'force, position' },
  { action: 'selectOption', syntax: "await locator.selectOption('value')", description: 'Select dropdown option', options: 'By value, label, or index' },
  { action: 'hover', syntax: "await locator.hover()", description: 'Mouse hover', options: 'position, modifiers' },
  { action: 'focus', syntax: "await locator.focus()", description: 'Focus element', options: 'timeout' },
  { action: 'setInputFiles', syntax: "await locator.setInputFiles('file.pdf')", description: 'Upload files', options: 'Array for multiple' },
];

// ============================================
// 2. Interview Questions & Answers
// ============================================

interface InterviewQA {
  question: string;
  answer: string;
  example?: string;
}

const ACTIONS_INTERVIEW_QA: InterviewQA[] = [
  {
    question: 'What is the difference between fill() and type()?',
    answer: 'fill() clears the input first and sets the value instantly. type() simulates typing character by character with optional delay. Use fill() for most cases, type() when you need to trigger per-character events.',
    example: "await input.fill('hello'); // Fast\nawait input.type('hello', { delay: 100 }); // Slow, triggers keydown/keyup",
  },
  {
    question: 'How do you handle file uploads in Playwright?',
    answer: 'Use setInputFiles() on the file input element. For drag-and-drop uploads, you may need to dispatch events manually.',
    example: "await page.getByLabel('Upload').setInputFiles('file.pdf');",
  },
  {
    question: 'How do you click a button that is covered by another element?',
    answer: 'Use the force option to bypass actionability checks. But first, investigate why the element is covered - it might indicate a real bug.',
    example: "await button.click({ force: true });",
  },
  {
    question: 'How do you select multiple options in a multi-select?',
    answer: 'Pass an array to selectOption(). You can mix values, labels, and indices.',
    example: "await select.selectOption(['option1', 'option2']);",
  },
  {
    question: 'How do you perform drag and drop?',
    answer: 'Use dragTo() method or manual mouse events for complex scenarios.',
    example: "await source.dragTo(target);",
  },
];

// ============================================
// 3. Action Best Practices
// ============================================

const ACTION_BEST_PRACTICES = [
  '✅ Use fill() instead of type() for form inputs',
  '✅ Wait for navigation after click when needed',
  '✅ Use check()/uncheck() for checkboxes',
  '✅ Use selectOption() for dropdowns',
  '✅ Handle dialogs before triggering them',
  '❌ Avoid force: true unless necessary',
  '❌ Avoid arbitrary waits before actions',
  '❌ Avoid clicking by coordinates',
];

// ============================================
// 4. Practice Scenarios
// ============================================

function demonstrateActions(): void {
  console.log('='.repeat(50));
  console.log('🎬 PLAYWRIGHT ACTIONS REVIEW');
  console.log('='.repeat(50));

  // Action types
  console.log('\n1️⃣ Common Actions:\n');
  PLAYWRIGHT_ACTIONS.slice(0, 6).forEach(action => {
    console.log(`   📌 ${action.action}: ${action.description}`);
    console.log(`      ${action.syntax}`);
  });

  // Interview Q&A
  console.log('\n2️⃣ Interview Questions:\n');
  ACTIONS_INTERVIEW_QA.slice(0, 2).forEach((qa, i) => {
    console.log(`   Q${i + 1}: ${qa.question}`);
    console.log(`   A: ${qa.answer.substring(0, 80)}...`);
    console.log();
  });

  // Best practices
  console.log('3️⃣ Best Practices:\n');
  ACTION_BEST_PRACTICES.slice(0, 4).forEach(practice => {
    console.log(`   ${practice}`);
  });
}

// Run demonstration
demonstrateActions();

/**
 * EXERCISE:
 * 1. Fill out a complete form
 * 2. Handle file upload
 * 3. Implement drag and drop
 * 4. Work with keyboard shortcuts
 * 5. Handle hover menus
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you clear an input field?
 * A1: await input.clear(); // or await input.fill('');
 *
 * Q2: How do you right-click an element?
 * A2: await element.click({ button: 'right' });
 */

/**
 * LEARNING:
 * - Actions auto-wait for actionability
 * - fill() is preferred over type()
 * - Use specific actions (check, selectOption)
 * - Handle edge cases with options
 *
 * ONE LINER:
 * "Actions speak louder than waits."
 */

export { PLAYWRIGHT_ACTIONS, ACTIONS_INTERVIEW_QA, ACTION_BEST_PRACTICES };
