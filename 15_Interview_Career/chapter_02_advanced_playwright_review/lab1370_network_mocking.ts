/**
 * Lab 1370: Network Mocking Review (Interview Prep)
 *
 * CONCEPT:
 * Network mocking in Playwright intercepts HTTP requests to provide
 * controlled responses. Essential for reliable, fast, offline-capable tests.
 *
 * BULLET POINTS:
 * - Route interception with page.route()
 * - Response mocking and modification
 * - Request/response verification
 * - Error simulation
 * - API contract testing
 *
 * EXAMPLES:
 * - Mock API responses
 * - Simulate network errors
 * - Verify request payloads
 */

// ============================================
// 1. Interview Questions - Network Mocking
// ============================================

interface InterviewQuestion {
  question: string;
  answer: string;
  difficulty: 'easy' | 'medium' | 'hard';
  codeExample?: string;
}

const NETWORK_MOCKING_QUESTIONS: InterviewQuestion[] = [
  {
    question: 'How do you mock API responses in Playwright?',
    answer: `Use page.route() to intercept requests and provide mock responses:`,
    difficulty: 'easy',
    codeExample: `await page.route('**/api/users', route => {
  route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify([{ id: 1, name: 'John' }])
  });
});`,
  },
  {
    question: 'How do you simulate network errors?',
    answer: `Use route.abort() or fulfill with error status:`,
    difficulty: 'medium',
    codeExample: `// Abort the request (network error)
await page.route('**/api/data', route => route.abort());

// Return error status
await page.route('**/api/data', route => {
  route.fulfill({ status: 500, body: 'Server Error' });
});`,
  },
  {
    question: 'How do you verify request payloads?',
    answer: `Access the request object in the route handler:`,
    difficulty: 'medium',
    codeExample: `await page.route('**/api/users', async route => {
  const request = route.request();
  const postData = request.postDataJSON();

  expect(postData.email).toBe('test@example.com');

  await route.fulfill({ status: 201 });
});`,
  },
  {
    question: 'How do you mock responses conditionally?',
    answer: `Check request details and return different responses:`,
    difficulty: 'medium',
    codeExample: `await page.route('**/api/users/*', route => {
  const url = route.request().url();
  const id = url.split('/').pop();

  if (id === '1') {
    route.fulfill({ body: JSON.stringify({ id: 1, name: 'Admin' }) });
  } else {
    route.fulfill({ status: 404 });
  }
});`,
  },
  {
    question: 'What is the difference between route.fulfill() and route.continue()?',
    answer: `fulfill() provides a complete mock response without hitting the server.
continue() lets the request proceed to the server, optionally with modifications.
Use fulfill() for mocking, continue() for modifying real requests (headers, etc).`,
    difficulty: 'hard',
  },
];

// ============================================
// 2. Network Mocking Patterns
// ============================================

const NETWORK_MOCKING_PATTERNS = {
  mockResponse: `// Mock a successful response
await page.route('**/api/products', route => {
  route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ products: [] })
  });
});`,

  mockError: `// Simulate server error
await page.route('**/api/checkout', route => {
  route.fulfill({
    status: 500,
    body: JSON.stringify({ error: 'Payment failed' })
  });
});`,

  modifyRequest: `// Add auth header to requests
await page.route('**/api/**', route => {
  route.continue({
    headers: {
      ...route.request().headers(),
      'Authorization': 'Bearer token123'
    }
  });
});`,

  waitForResponse: `// Wait for specific response
const response = await page.waitForResponse(
  resp => resp.url().includes('/api/users') && resp.status() === 200
);
const data = await response.json();`,

  captureRequests: `// Capture all API requests
const requests: Request[] = [];
page.on('request', req => {
  if (req.url().includes('/api/')) {
    requests.push(req);
  }
});`,
};

// ============================================
// 3. Quick Reference
// ============================================

const NETWORK_MOCKING_CHEATSHEET = {
  interception: [
    "page.route('**/api/**', handler)    // Glob pattern",
    "page.route(/\\/api\\/users/, handler) // Regex pattern",
    "page.route(url => url.includes('api'), handler) // Function",
  ],
  routeActions: [
    'route.fulfill({ status, body })     // Mock response',
    'route.continue({ headers })         // Modify & continue',
    'route.abort()                       // Network error',
    'route.fallback()                    // Try next handler',
  ],
  requestInfo: [
    'route.request().url()               // Request URL',
    'route.request().method()            // GET, POST, etc',
    'route.request().headers()           // Request headers',
    'route.request().postDataJSON()      // POST body as JSON',
  ],
};

// ============================================
// 4. Example Usage
// ============================================

function reviewNetworkMocking(): void {
  console.log('='.repeat(50));
  console.log('🌐 NETWORK MOCKING - INTERVIEW REVIEW');
  console.log('='.repeat(50));

  // Questions
  console.log('\n1️⃣ Interview Questions:\n');
  NETWORK_MOCKING_QUESTIONS.slice(0, 3).forEach((q, i) => {
    console.log(`   Q${i + 1} [${q.difficulty}]: ${q.question}`);
    console.log(`   A: ${q.answer.split('\n')[0]}\n`);
  });

  // Patterns
  console.log('2️⃣ Key Patterns:\n');
  Object.keys(NETWORK_MOCKING_PATTERNS).slice(0, 3).forEach(pattern => {
    console.log(`   📌 ${pattern}`);
  });

  // Cheatsheet
  console.log('\n3️⃣ Quick Reference:\n');
  NETWORK_MOCKING_CHEATSHEET.routeActions.slice(0, 2).forEach(item => {
    console.log(`   ${item}`);
  });
}

// Run review
reviewNetworkMocking();

/**
 * EXERCISE:
 * 1. Review all network mocking questions
 * 2. Practice route interception
 * 3. Mock various response scenarios
 * 4. Verify request payloads
 * 5. Explain patterns in mock interview
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you handle dynamic API responses in tests?
 * A1: Use route handlers with logic based on request data,
 *     or create fixture factories that generate test data.
 *
 * Q2: When should you use real API vs mocked responses?
 * A2: Mock for unit/component tests and CI speed. Use real API
 *     for E2E smoke tests and contract verification.
 */

/**
 * LEARNING:
 * - page.route() intercepts matching requests
 * - fulfill() for mocks, continue() for modifications
 * - Mock errors to test error handling
 * - Verify request payloads for API contracts
 *
 * ONE LINER:
 * "Network mocking: Control the wire, control the test."
 */

export { NETWORK_MOCKING_QUESTIONS, NETWORK_MOCKING_PATTERNS, NETWORK_MOCKING_CHEATSHEET };
