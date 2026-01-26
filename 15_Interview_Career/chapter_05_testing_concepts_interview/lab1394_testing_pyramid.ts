/**
 * Lab 1394: Testing Pyramid Interview Questions
 *
 * CONCEPT:
 * The testing pyramid is a strategy for balancing different types of tests.
 * It suggests having many unit tests, fewer integration tests, and even
 * fewer E2E tests. Understanding this is crucial for interviews.
 *
 * BULLET POINTS:
 * - Unit tests: Fast, isolated, test single functions/classes
 * - Integration tests: Test component interactions
 * - E2E tests: Test full user flows, slowest but most realistic
 * - Pyramid shape: More tests at bottom, fewer at top
 * - Cost: E2E > Integration > Unit (time, maintenance, flakiness)
 *
 * EXAMPLES:
 * Common interview questions with detailed answers.
 */

// ============================================
// Q1: Explain the Testing Pyramid
// ============================================

/*
The Testing Pyramid (Mike Cohn):

        /\
       /  \      E2E Tests (10%)
      /----\     - Full user flows
     /      \    - Slowest, most brittle
    /--------\   Integration Tests (20%)
   /          \  - Component interactions
  /------------\ - Medium speed
 /              \ Unit Tests (70%)
/----------------\ - Single functions
                   - Fastest, most stable

ANSWER: The pyramid suggests having many fast unit tests at the base,
fewer integration tests in the middle, and minimal E2E tests at the top.
This balances speed, coverage, and maintenance cost.
*/

// ============================================
// Q2: What are the characteristics of each test type?
// ============================================

interface TestTypeCharacteristics {
  type: string;
  speed: string;
  isolation: string;
  coverage: string;
  maintenance: string;
  examples: string[];
}

const TEST_TYPES: TestTypeCharacteristics[] = [
  {
    type: 'Unit Tests',
    speed: 'Very fast (ms)',
    isolation: 'Complete - mocks all dependencies',
    coverage: 'Single function/method',
    maintenance: 'Low - easy to update',
    examples: [
      'Test calculateTotal() returns correct sum',
      'Test validateEmail() rejects invalid formats',
      'Test formatDate() handles edge cases',
    ],
  },
  {
    type: 'Integration Tests',
    speed: 'Medium (seconds)',
    isolation: 'Partial - real DB, mocked external APIs',
    coverage: 'Multiple components working together',
    maintenance: 'Medium - need test data setup',
    examples: [
      'Test API endpoint creates user in database',
      'Test service calls repository correctly',
      'Test authentication flow with real JWT',
    ],
  },
  {
    type: 'E2E Tests',
    speed: 'Slow (minutes)',
    isolation: 'None - full system',
    coverage: 'Complete user journey',
    maintenance: 'High - brittle, many failure points',
    examples: [
      'Test user can register, login, and checkout',
      'Test admin can create and publish content',
      'Test search returns relevant results',
    ],
  },
];

// ============================================
// Q3: Why is the pyramid shape important?
// ============================================

/*
ANSWER: The pyramid shape optimizes for:

1. SPEED: Unit tests run in milliseconds, E2E in minutes
   - 1000 unit tests: ~10 seconds
   - 100 integration tests: ~2 minutes
   - 10 E2E tests: ~5 minutes

2. FEEDBACK: Fast tests give quick feedback
   - Developers run unit tests constantly
   - Integration tests on commit
   - E2E tests in CI/CD

3. MAINTENANCE: Unit tests are stable, E2E are brittle
   - UI changes break E2E tests
   - Unit tests only break when logic changes

4. DEBUGGING: Unit tests pinpoint issues
   - E2E failure: "Something broke somewhere"
   - Unit failure: "calculateTax() is wrong"

5. COST: E2E tests are expensive
   - Need full environment
   - Slower CI/CD pipelines
   - More flaky failures
*/

// ============================================
// Q4: What is the "Ice Cream Cone" anti-pattern?
// ============================================

/*
The Ice Cream Cone (Anti-pattern):

    ___________
   /           \    Manual Testing (lots)
  /             \
 /---------------\  E2E Tests (many)
|                 | Integration Tests (some)
 \               /
  \_____________/   Unit Tests (few)

PROBLEM: Inverted pyramid with:
- Too many slow E2E tests
- Too few fast unit tests
- Heavy reliance on manual testing

CONSEQUENCES:
- Slow CI/CD pipelines (hours instead of minutes)
- Flaky tests that fail randomly
- Hard to debug failures
- Expensive to maintain
- Developers avoid running tests

SOLUTION: Refactor to proper pyramid
- Add unit tests for business logic
- Replace E2E tests with integration tests where possible
- Keep only critical user journeys as E2E
*/

// ============================================
// Q5: Code Example - Proper Test Distribution
// ============================================

// Example: Shopping Cart Feature

// UNIT TEST (many of these)
function calculateCartTotal(items: Array<{ price: number; quantity: number }>): number {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

// Unit test example
function testCalculateCartTotal() {
  // Test empty cart
  console.assert(calculateCartTotal([]) === 0, 'Empty cart should be 0');

  // Test single item
  console.assert(
    calculateCartTotal([{ price: 10, quantity: 2 }]) === 20,
    'Single item calculation'
  );

  // Test multiple items
  console.assert(
    calculateCartTotal([
      { price: 10, quantity: 2 },
      { price: 5, quantity: 3 },
    ]) === 35,
    'Multiple items calculation'
  );

  console.log('✅ Unit tests passed');
}

// INTEGRATION TEST (fewer of these)
async function testCartAPIIntegration() {
  // Test that cart service correctly saves to database
  // and calculates totals
  console.log('Testing cart API with real database...');

  // Would use real DB connection, test data setup/teardown
  // const cart = await cartService.createCart(userId);
  // await cartService.addItem(cart.id, productId, 2);
  // const total = await cartService.getTotal(cart.id);
  // assert(total === expectedTotal);
}

// E2E TEST (few of these)
async function testCheckoutE2E() {
  // Test complete checkout flow
  console.log('Testing full checkout flow...');

  // Would use Playwright:
  // await page.goto('/products');
  // await page.click('[data-testid="add-to-cart"]');
  // await page.click('[data-testid="checkout"]');
  // await page.fill('#card-number', '4242424242424242');
  // await page.click('[data-testid="pay"]');
  // await expect(page).toHaveURL('/order-confirmation');
}

// ============================================
// Q6: When to break the pyramid rules?
// ============================================

/*
ANSWER: The pyramid is a guideline, not a strict rule.

BREAK IT WHEN:

1. Critical user journeys need E2E coverage
   - Payment flows
   - Authentication
   - Core business processes

2. Integration is the main value
   - API-heavy applications
   - Microservices communication
   - Third-party integrations

3. UI is the product
   - Design systems
   - Component libraries
   - Visual regression testing

4. Legacy code without unit tests
   - Start with E2E for safety net
   - Add unit tests as you refactor

MODERN ALTERNATIVES:

- Testing Trophy (Kent C. Dodds):
  More integration tests, fewer unit tests

- Testing Diamond:
  Heavy integration, light unit and E2E

- Honeycomb:
  Focus on integration, minimal unit/E2E
*/

/**
 * EXERCISE:
 * 1. Analyze your current test distribution
 * 2. Identify tests that could move down the pyramid
 * 3. Add unit tests for untested business logic
 * 4. Reduce E2E tests by using integration tests
 * 5. Measure test suite speed before/after
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q: How do you decide what to test at each level?
 * A: Unit: Pure functions, calculations, validations
 *    Integration: API endpoints, database operations
 *    E2E: Critical user journeys, happy paths
 *
 * Q: What's a good ratio for the pyramid?
 * A: Common ratios: 70/20/10 or 60/30/10 (unit/integration/E2E)
 *    Adjust based on your application type.
 */

/**
 * LEARNING:
 * - Testing pyramid balances speed, coverage, and cost
 * - More unit tests, fewer E2E tests
 * - Ice cream cone is an anti-pattern to avoid
 * - Adapt the pyramid to your specific needs
 *
 * ONE LINER:
 * "Testing pyramid: Fast tests at the base, slow tests at the top."
 */

export { TEST_TYPES, calculateCartTotal, testCalculateCartTotal };
