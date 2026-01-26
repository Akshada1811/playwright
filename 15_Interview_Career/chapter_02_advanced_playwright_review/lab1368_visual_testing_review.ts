/**
 * Lab 1368: Playwright Visual Testing Review - Interview Prep
 *
 * CONCEPT:
 * Visual testing compares screenshots to detect UI regressions.
 * Playwright's built-in visual comparison is powerful for catching
 * unintended visual changes.
 *
 * BULLET POINTS:
 * - Screenshot comparison
 * - Snapshot management
 * - Handling dynamic content
 * - Cross-browser visual testing
 * - CI/CD integration
 *
 * EXAMPLES:
 * - Full page screenshots
 * - Element screenshots
 * - Masking dynamic areas
 */

// ============================================
// 1. Visual Testing Methods
// ============================================

interface VisualMethod {
  method: string;
  syntax: string;
  description: string;
}

const VISUAL_METHODS: VisualMethod[] = [
  { method: 'toHaveScreenshot', syntax: "await expect(page).toHaveScreenshot()", description: 'Full page comparison' },
  { method: 'toHaveScreenshot (named)', syntax: "await expect(page).toHaveScreenshot('home.png')", description: 'Named snapshot' },
  { method: 'Element screenshot', syntax: "await expect(locator).toHaveScreenshot()", description: 'Element comparison' },
  { method: 'With options', syntax: "await expect(page).toHaveScreenshot({ maxDiffPixels: 100 })", description: 'Tolerance settings' },
];

// ============================================
// 2. Visual Test Examples
// ============================================

const VISUAL_TEST_EXAMPLES = {
  basicScreenshot: `
test('homepage visual', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveScreenshot();
});`,

  elementScreenshot: `
test('header visual', async ({ page }) => {
  await page.goto('/');
  const header = page.locator('header');
  await expect(header).toHaveScreenshot('header.png');
});`,

  withMasking: `
test('page with dynamic content', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(page).toHaveScreenshot({
    mask: [page.locator('.timestamp'), page.locator('.avatar')],
  });
});`,

  withThreshold: `
test('allow minor differences', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveScreenshot({
    maxDiffPixels: 100,        // Allow 100 different pixels
    maxDiffPixelRatio: 0.01,   // Or 1% difference
    threshold: 0.2,            // Per-pixel threshold
  });
});`,
};

// ============================================
// 3. Interview Questions & Answers
// ============================================

interface InterviewQA {
  question: string;
  answer: string;
}

const VISUAL_INTERVIEW_QA: InterviewQA[] = [
  {
    question: 'How do you handle dynamic content in visual tests?',
    answer: 'Use mask option to hide dynamic elements, or use CSS to hide them. Can also freeze animations and wait for content to stabilize.',
  },
  {
    question: 'How do you update baseline screenshots?',
    answer: 'Run with --update-snapshots flag. Review changes carefully before committing. Use version control for baselines.',
  },
  {
    question: 'How do you handle cross-browser visual differences?',
    answer: 'Playwright stores separate baselines per browser/platform. Use project-specific snapshot directories. Accept minor rendering differences.',
  },
  {
    question: 'When should you use visual testing vs functional testing?',
    answer: 'Visual for layout, styling, design consistency. Functional for behavior, data, interactions. Visual catches CSS regressions functional tests miss.',
  },
];

// ============================================
// 4. Visual Testing Best Practices
// ============================================

const VISUAL_BEST_PRACTICES = [
  '✅ Mask dynamic content (timestamps, avatars)',
  '✅ Use consistent viewport sizes',
  '✅ Wait for animations to complete',
  '✅ Store baselines in version control',
  '✅ Review baseline updates carefully',
  '❌ Avoid testing third-party content',
  '❌ Avoid too strict thresholds',
  '❌ Avoid visual tests for dynamic pages',
];

// ============================================
// 5. Configuration Options
// ============================================

const VISUAL_CONFIG = `
// playwright.config.ts
export default defineConfig({
  expect: {
    toHaveScreenshot: {
      maxDiffPixels: 100,
      maxDiffPixelRatio: 0.01,
      animations: 'disabled',
    },
  },
  use: {
    viewport: { width: 1280, height: 720 },
  },
});`;

// ============================================
// 6. Practice Scenarios
// ============================================

function demonstrateVisualTesting(): void {
  console.log('='.repeat(50));
  console.log('📸 PLAYWRIGHT VISUAL TESTING REVIEW');
  console.log('='.repeat(50));

  // Visual methods
  console.log('\n1️⃣ Visual Testing Methods:\n');
  VISUAL_METHODS.forEach(method => {
    console.log(`   📌 ${method.method}: ${method.description}`);
    console.log(`      ${method.syntax}`);
  });

  // Interview Q&A
  console.log('\n2️⃣ Interview Questions:\n');
  VISUAL_INTERVIEW_QA.slice(0, 2).forEach((qa, i) => {
    console.log(`   Q${i + 1}: ${qa.question}`);
    console.log(`   A: ${qa.answer.substring(0, 80)}...`);
    console.log();
  });

  // Best practices
  console.log('3️⃣ Best Practices:\n');
  VISUAL_BEST_PRACTICES.slice(0, 4).forEach(practice => {
    console.log(`   ${practice}`);
  });
}

// Run demonstration
demonstrateVisualTesting();

/**
 * EXERCISE:
 * 1. Create visual tests for key pages
 * 2. Handle dynamic content
 * 3. Set up cross-browser baselines
 * 4. Configure thresholds
 * 5. Integrate with CI/CD
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you disable animations for visual tests?
 * A1: await page.goto('/', { waitUntil: 'networkidle' });
 *     Or in config: animations: 'disabled'
 *
 * Q2: How do you compare only a specific region?
 * A2: await expect(page).toHaveScreenshot({
 *       clip: { x: 0, y: 0, width: 500, height: 300 }
 *     });
 */

/**
 * LEARNING:
 * - Visual tests catch CSS regressions
 * - Mask dynamic content
 * - Use appropriate thresholds
 * - Store baselines in version control
 *
 * ONE LINER:
 * "Visual tests: A picture catches a thousand bugs."
 */

export { VISUAL_METHODS, VISUAL_INTERVIEW_QA, VISUAL_BEST_PRACTICES };
