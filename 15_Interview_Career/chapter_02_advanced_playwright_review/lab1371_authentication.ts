/**
 * Lab 1371: Authentication Testing Review (Interview Prep)
 *
 * CONCEPT:
 * Authentication testing in Playwright involves managing login state,
 * reusing sessions, and testing auth flows. Critical for efficient test suites.
 *
 * BULLET POINTS:
 * - Storage state for session reuse
 * - Global setup for authentication
 * - Multi-user testing
 * - OAuth/SSO handling
 * - Session management
 *
 * EXAMPLES:
 * - Login once, reuse in tests
 * - Test multiple user roles
 * - Handle OAuth flows
 */

// ============================================
// 1. Interview Questions - Authentication
// ============================================

interface InterviewQuestion {
  question: string;
  answer: string;
  difficulty: 'easy' | 'medium' | 'hard';
  codeExample?: string;
}

const AUTH_TESTING_QUESTIONS: InterviewQuestion[] = [
  {
    question: 'How do you reuse login state across tests in Playwright?',
    answer: `Use storageState to save and restore browser state (cookies, localStorage):`,
    difficulty: 'easy',
    codeExample: `// Save state after login
await page.context().storageState({ path: 'auth.json' });

// Reuse in tests - playwright.config.ts
export default {
  use: {
    storageState: 'auth.json'
  }
};`,
  },
  {
    question: 'How do you set up global authentication in Playwright?',
    answer: `Use globalSetup to login once before all tests:`,
    difficulty: 'medium',
    codeExample: `// global-setup.ts
import { chromium } from '@playwright/test';

export default async function globalSetup() {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  await page.goto('/login');
  await page.fill('#email', 'admin@test.com');
  await page.fill('#password', 'password');
  await page.click('button[type="submit"]');

  await page.context().storageState({ path: 'auth.json' });
  await browser.close();
}`,
  },
  {
    question: 'How do you test multiple user roles?',
    answer: `Create separate storage states for each role:`,
    difficulty: 'medium',
    codeExample: `// Create role-specific auth states
const adminState = 'admin-auth.json';
const userState = 'user-auth.json';

// Use in test
test.describe('Admin features', () => {
  test.use({ storageState: adminState });

  test('can access admin panel', async ({ page }) => {
    await page.goto('/admin');
    await expect(page).toHaveURL('/admin');
  });
});`,
  },
  {
    question: 'How do you handle OAuth/SSO in Playwright tests?',
    answer: `Options: 1) Mock OAuth responses, 2) Use API to get tokens directly,
3) Use storageState from manual login, 4) Handle popup for real OAuth flow.`,
    difficulty: 'hard',
    codeExample: `// Handle OAuth popup
const [popup] = await Promise.all([
  page.waitForEvent('popup'),
  page.click('button.oauth-login')
]);

await popup.fill('#email', 'user@example.com');
await popup.click('#submit');
await popup.waitForEvent('close');`,
  },
  {
    question: 'How do you test logout functionality?',
    answer: `Clear storage state and verify redirect to login:`,
    difficulty: 'easy',
    codeExample: `test('logout redirects to login', async ({ page, context }) => {
  await page.click('button.logout');

  // Verify redirect
  await expect(page).toHaveURL('/login');

  // Verify session cleared
  const cookies = await context.cookies();
  const sessionCookie = cookies.find(c => c.name === 'session');
  expect(sessionCookie).toBeUndefined();
});`,
  },
];

// ============================================
// 2. Authentication Patterns
// ============================================

const AUTH_TESTING_PATTERNS = {
  globalSetup: `// playwright.config.ts
export default {
  globalSetup: require.resolve('./global-setup'),
  use: {
    storageState: 'auth.json'
  }
};`,

  projectsPerRole: `// Multiple auth states per project
projects: [
  { name: 'admin', use: { storageState: 'admin.json' } },
  { name: 'user', use: { storageState: 'user.json' } },
  { name: 'guest', use: { storageState: undefined } }
]`,

  apiAuth: `// Login via API (faster than UI)
const response = await request.post('/api/auth/login', {
  data: { email: 'user@test.com', password: 'pass' }
});
const { token } = await response.json();

// Set token in storage
await context.addCookies([
  { name: 'auth_token', value: token, domain: 'localhost', path: '/' }
]);`,

  freshContext: `// Test that needs fresh (unauthenticated) context
test.describe('Login page', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('shows login form', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByRole('form')).toBeVisible();
  });
});`,
};

// ============================================
// 3. Quick Reference
// ============================================

const AUTH_CHEATSHEET = {
  saveState: [
    "await context.storageState({ path: 'auth.json' })",
    '// Saves cookies and localStorage',
  ],
  useState: [
    "use: { storageState: 'auth.json' }  // In config",
    "test.use({ storageState: 'auth.json' }) // In test file",
    'browser.newContext({ storageState })  // Programmatic',
  ],
  clearState: [
    'test.use({ storageState: { cookies: [], origins: [] } })',
    'await context.clearCookies()',
  ],
};

// ============================================
// 4. Example Usage
// ============================================

function reviewAuthTesting(): void {
  console.log('='.repeat(50));
  console.log('🔐 AUTHENTICATION TESTING - INTERVIEW REVIEW');
  console.log('='.repeat(50));

  // Questions
  console.log('\n1️⃣ Interview Questions:\n');
  AUTH_TESTING_QUESTIONS.slice(0, 3).forEach((q, i) => {
    console.log(`   Q${i + 1} [${q.difficulty}]: ${q.question}`);
    console.log(`   A: ${q.answer.split('\n')[0]}\n`);
  });

  // Patterns
  console.log('2️⃣ Key Patterns:\n');
  Object.keys(AUTH_TESTING_PATTERNS).forEach(pattern => {
    console.log(`   📌 ${pattern}`);
  });

  // Cheatsheet
  console.log('\n3️⃣ Quick Reference:\n');
  console.log('   Save:', AUTH_CHEATSHEET.saveState[0]);
  console.log('   Use:', AUTH_CHEATSHEET.useState[0]);
}

// Run review
reviewAuthTesting();

/**
 * EXERCISE:
 * 1. Review all authentication questions
 * 2. Practice storageState usage
 * 3. Set up global authentication
 * 4. Test multiple user roles
 * 5. Explain patterns in mock interview
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: Why use API login instead of UI login for tests?
 * A1: API login is faster (no page rendering), more stable,
 *     and tests should focus on feature under test, not login flow.
 *
 * Q2: How do you handle expired sessions?
 * A2: Regenerate storage state in beforeAll or use globalSetup
 *     with a short-lived token check and refresh logic.
 */

/**
 * LEARNING:
 * - storageState saves and reuses login state
 * - globalSetup authenticates once before all tests
 * - Use projects for different user roles
 * - API auth is faster than UI login
 *
 * ONE LINER:
 * "Authentication testing: Login once, test everywhere."
 */

export { AUTH_TESTING_QUESTIONS, AUTH_TESTING_PATTERNS, AUTH_CHEATSHEET };
