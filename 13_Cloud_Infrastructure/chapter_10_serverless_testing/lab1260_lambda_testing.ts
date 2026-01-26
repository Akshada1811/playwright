/**
 * Lab 1260: AWS Lambda Testing Deep Dive
 *
 * CONCEPT:
 * AWS Lambda testing requires testing the handler function, mocking
 * AWS services, handling different event sources, and verifying
 * proper error handling and logging.
 *
 * BULLET POINTS:
 * - Unit testing handler functions
 * - Mocking AWS SDK calls
 * - Testing different event types
 * - Error handling verification
 * - Timeout testing
 *
 * EXAMPLES:
 * - DynamoDB stream Lambda
 * - S3 processing Lambda
 * - API Gateway Lambda
 */

// ============================================
// 1. Lambda Handler Types
// ============================================

interface LambdaEvent {
  source: string;
  data: Record<string, any>;
}

interface LambdaContext {
  awsRequestId: string;
  functionName: string;
  memoryLimitInMB: number;
  getRemainingTimeInMillis(): number;
}

interface LambdaResult {
  statusCode: number;
  body: string;
  headers?: Record<string, string>;
}

type LambdaHandler = (event: LambdaEvent, context: LambdaContext) => Promise<LambdaResult>;

// ============================================
// 2. Sample Lambda Handlers
// ============================================

// User API Lambda
const userApiHandler: LambdaHandler = async (event, context) => {
  console.log(`[${context.awsRequestId}] Processing request...`);

  try {
    const { action, userId } = event.data;

    if (action === 'get' && userId) {
      return {
        statusCode: 200,
        body: JSON.stringify({ userId, name: 'John Doe', email: 'john@example.com' }),
      };
    }

    if (action === 'create') {
      return {
        statusCode: 201,
        body: JSON.stringify({ userId: 'new-user-123', created: true }),
      };
    }

    return { statusCode: 400, body: JSON.stringify({ error: 'Invalid action' }) };
  } catch (error: any) {
    return { statusCode: 500, body: JSON.stringify({ error: error.message }) };
  }
};

// DynamoDB Stream Lambda
const dynamoStreamHandler: LambdaHandler = async (event, context) => {
  const records = event.data.Records || [];
  console.log(`Processing ${records.length} DynamoDB records...`);

  for (const record of records) {
    const { eventName, dynamodb } = record;
    console.log(`  ${eventName}: ${JSON.stringify(dynamodb?.Keys)}`);
  }

  return { statusCode: 200, body: JSON.stringify({ processed: records.length }) };
};

// ============================================
// 3. Lambda Test Framework
// ============================================

class LambdaTestFramework {
  private mockContext: LambdaContext;

  constructor(functionName: string = 'test-function') {
    this.mockContext = {
      awsRequestId: `req-${Date.now()}`,
      functionName,
      memoryLimitInMB: 128,
      getRemainingTimeInMillis: () => 30000,
    };
  }

  // Create mock context
  createContext(overrides: Partial<LambdaContext> = {}): LambdaContext {
    return { ...this.mockContext, ...overrides };
  }

  // Test handler
  async testHandler(
    handler: LambdaHandler,
    event: LambdaEvent,
    options: { timeout?: number } = {}
  ): Promise<{ result: LambdaResult | null; error: Error | null; duration: number }> {
    const start = Date.now();
    const context = this.createContext();

    if (options.timeout) {
      context.getRemainingTimeInMillis = () => options.timeout!;
    }

    try {
      const result = await handler(event, context);
      return { result, error: null, duration: Date.now() - start };
    } catch (error: any) {
      return { result: null, error, duration: Date.now() - start };
    }
  }

  // Test with assertions
  async assertHandler(
    handler: LambdaHandler,
    event: LambdaEvent,
    expected: { statusCode?: number; bodyContains?: string }
  ): Promise<{ passed: boolean; message: string }> {
    const { result, error } = await this.testHandler(handler, event);

    if (error) {
      return { passed: false, message: `Handler threw: ${error.message}` };
    }

    if (!result) {
      return { passed: false, message: 'No result returned' };
    }

    if (expected.statusCode && result.statusCode !== expected.statusCode) {
      return { passed: false, message: `Expected status ${expected.statusCode}, got ${result.statusCode}` };
    }

    if (expected.bodyContains && !result.body.includes(expected.bodyContains)) {
      return { passed: false, message: `Body doesn't contain: ${expected.bodyContains}` };
    }

    return { passed: true, message: 'All assertions passed' };
  }
}

// ============================================
// 4. Lambda Test Cases
// ============================================

interface LambdaTestCase {
  name: string;
  event: LambdaEvent;
  expectedStatus: number;
  expectedBodyContains?: string;
}

const USER_API_TEST_CASES: LambdaTestCase[] = [
  {
    name: 'Get user by ID',
    event: { source: 'api', data: { action: 'get', userId: 'user-123' } },
    expectedStatus: 200,
    expectedBodyContains: 'user-123',
  },
  {
    name: 'Create new user',
    event: { source: 'api', data: { action: 'create', name: 'Jane' } },
    expectedStatus: 201,
    expectedBodyContains: 'created',
  },
  {
    name: 'Invalid action',
    event: { source: 'api', data: { action: 'invalid' } },
    expectedStatus: 400,
    expectedBodyContains: 'Invalid',
  },
];

// ============================================
// 5. Example Usage
// ============================================

async function exampleLambdaTesting(): Promise<void> {
  console.log('='.repeat(50));
  console.log('⚡ AWS LAMBDA TESTING');
  console.log('='.repeat(50));

  const framework = new LambdaTestFramework('user-api-lambda');

  // Run test cases
  console.log('\n1️⃣ Running Test Cases:\n');

  for (const testCase of USER_API_TEST_CASES) {
    const result = await framework.assertHandler(userApiHandler, testCase.event, {
      statusCode: testCase.expectedStatus,
      bodyContains: testCase.expectedBodyContains,
    });

    const icon = result.passed ? '✅' : '❌';
    console.log(`${icon} ${testCase.name}`);
    if (!result.passed) console.log(`   ${result.message}`);
  }

  // Performance test
  console.log('\n2️⃣ Performance Test:\n');
  const perfResult = await framework.testHandler(userApiHandler, USER_API_TEST_CASES[0].event);
  console.log(`   Duration: ${perfResult.duration}ms`);
}

// Run example
exampleLambdaTesting();

/**
 * EXERCISE:
 * 1. Write unit tests for Lambda handler
 * 2. Mock AWS SDK calls
 * 3. Test timeout scenarios
 * 4. Test error handling
 * 5. Test with different event sources
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you mock DynamoDB in Lambda tests?
 * A1: Use aws-sdk-mock or jest mocks to intercept SDK calls.
 *     Verify params passed and return mock data.
 *
 * Q2: How do you test Lambda timeouts?
 * A2: Set short timeout in context.getRemainingTimeInMillis(),
 *     verify handler respects timeout and fails gracefully.
 */

/**
 * LEARNING:
 * - Test handlers as pure functions
 * - Mock all AWS service calls
 * - Test different event source formats
 * - Verify error handling and logging
 *
 * ONE LINER:
 * "Lambda testing: Small functions, big responsibility."
 */

export { LambdaTestFramework, userApiHandler, USER_API_TEST_CASES };
