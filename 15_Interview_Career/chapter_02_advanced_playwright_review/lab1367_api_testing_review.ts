/**
 * Lab 1367: Playwright API Testing Review - Interview Prep
 *
 * CONCEPT:
 * Playwright's APIRequestContext enables API testing without browser
 * overhead. Understanding API testing patterns is essential for
 * full-stack test automation interviews.
 *
 * BULLET POINTS:
 * - APIRequestContext basics
 * - Request methods (GET, POST, PUT, DELETE)
 * - Response validation
 * - Authentication handling
 * - Combining API and UI tests
 *
 * EXAMPLES:
 * - CRUD operations
 * - API setup for UI tests
 * - Response assertions
 */

// ============================================
// 1. API Testing Methods Reference
// ============================================

interface APIMethod {
  method: string;
  syntax: string;
  useCase: string;
}

const API_METHODS: APIMethod[] = [
  { method: 'GET', syntax: "await request.get('/api/users')", useCase: 'Retrieve data' },
  { method: 'POST', syntax: "await request.post('/api/users', { data: {...} })", useCase: 'Create resource' },
  { method: 'PUT', syntax: "await request.put('/api/users/1', { data: {...} })", useCase: 'Update resource' },
  { method: 'PATCH', syntax: "await request.patch('/api/users/1', { data: {...} })", useCase: 'Partial update' },
  { method: 'DELETE', syntax: "await request.delete('/api/users/1')", useCase: 'Delete resource' },
];

// ============================================
// 2. API Test Examples
// ============================================

const API_TEST_EXAMPLES = {
  basicGet: `
test('GET users', async ({ request }) => {
  const response = await request.get('/api/users');
  expect(response.ok()).toBeTruthy();
  expect(response.status()).toBe(200);

  const users = await response.json();
  expect(users).toHaveLength(10);
});`,

  postWithData: `
test('POST create user', async ({ request }) => {
  const response = await request.post('/api/users', {
    data: {
      name: 'John Doe',
      email: 'john@test.com',
    },
  });
  expect(response.status()).toBe(201);

  const user = await response.json();
  expect(user.id).toBeDefined();
});`,

  withAuth: `
test('authenticated request', async ({ request }) => {
  const response = await request.get('/api/profile', {
    headers: {
      'Authorization': 'Bearer ' + token,
    },
  });
  expect(response.ok()).toBeTruthy();
});`,

  setupForUI: `
test('API setup + UI test', async ({ request, page }) => {
  // Create test data via API
  const response = await request.post('/api/products', {
    data: { name: 'Test Product', price: 99 },
  });
  const product = await response.json();

  // Verify in UI
  await page.goto('/products/' + product.id);
  await expect(page.getByText('Test Product')).toBeVisible();
});`,
};

// ============================================
// 3. Interview Questions & Answers
// ============================================

interface InterviewQA {
  question: string;
  answer: string;
}

const API_INTERVIEW_QA: InterviewQA[] = [
  {
    question: 'Why use Playwright for API testing instead of dedicated tools?',
    answer: 'Playwright allows combining API and UI tests in one framework. Use API for setup/teardown, verify UI reflects API changes. Shared auth context.',
  },
  {
    question: 'How do you handle authentication in API tests?',
    answer: 'Use extraHTTPHeaders in config, or pass headers per request. Can also use storageState for cookie-based auth.',
  },
  {
    question: 'How do you validate API response schema?',
    answer: 'Use JSON schema validation libraries, or write custom assertions. Check required fields, types, and values.',
  },
  {
    question: 'When would you use API tests vs UI tests?',
    answer: 'API tests for business logic, data validation, performance. UI tests for user workflows, visual verification. API for setup/cleanup.',
  },
];

// ============================================
// 4. API Testing Best Practices
// ============================================

const API_BEST_PRACTICES = [
  '✅ Use API for test data setup',
  '✅ Validate response status and body',
  '✅ Handle authentication properly',
  '✅ Clean up test data via API',
  '✅ Use baseURL in config',
  '❌ Avoid testing third-party APIs',
  '❌ Avoid hardcoded auth tokens',
  '❌ Avoid ignoring error responses',
];

// ============================================
// 5. Practice Scenarios
// ============================================

function demonstrateAPITesting(): void {
  console.log('='.repeat(50));
  console.log('🔌 PLAYWRIGHT API TESTING REVIEW');
  console.log('='.repeat(50));

  // API methods
  console.log('\n1️⃣ API Methods:\n');
  API_METHODS.forEach(method => {
    console.log(`   📌 ${method.method}: ${method.useCase}`);
    console.log(`      ${method.syntax}`);
  });

  // Interview Q&A
  console.log('\n2️⃣ Interview Questions:\n');
  API_INTERVIEW_QA.slice(0, 2).forEach((qa, i) => {
    console.log(`   Q${i + 1}: ${qa.question}`);
    console.log(`   A: ${qa.answer.substring(0, 80)}...`);
    console.log();
  });

  // Best practices
  console.log('3️⃣ Best Practices:\n');
  API_BEST_PRACTICES.slice(0, 4).forEach(practice => {
    console.log(`   ${practice}`);
  });
}

// Run demonstration
demonstrateAPITesting();

/**
 * EXERCISE:
 * 1. Write CRUD API tests
 * 2. Implement authentication
 * 3. Combine API and UI tests
 * 4. Validate response schemas
 * 5. Handle error scenarios
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you create a new APIRequestContext?
 * A1: const context = await request.newContext({ baseURL: '...' });
 *     Or use the built-in request fixture.
 *
 * Q2: How do you send form data?
 * A2: await request.post('/api/upload', {
 *       multipart: { file: fs.createReadStream('file.pdf') }
 *     });
 */

/**
 * LEARNING:
 * - API tests are faster than UI tests
 * - Use API for test data management
 * - Combine API and UI for coverage
 * - Validate status, headers, and body
 *
 * ONE LINER:
 * "API tests: Fast setup, reliable verification."
 */

export { API_METHODS, API_INTERVIEW_QA, API_BEST_PRACTICES };
