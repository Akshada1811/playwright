/**
 * Lab 1259: Serverless Testing Introduction
 *
 * CONCEPT:
 * Serverless functions (AWS Lambda, Azure Functions, Google Cloud Functions)
 * run on-demand without managing servers. Testing serverless requires
 * handling cold starts, event triggers, and stateless execution.
 *
 * BULLET POINTS:
 * - Cold start: First invocation is slower (container spin-up)
 * - Event-driven: Functions triggered by events (HTTP, S3, SQS)
 * - Stateless: No persistent state between invocations
 * - Timeout limits: Functions have max execution time
 * - Local testing: Use SAM, Serverless Framework, or LocalStack
 *
 * EXAMPLES:
 * - Test Lambda function locally
 * - Verify API Gateway integration
 * - Test S3 trigger functions
 */

// ============================================
// 1. Lambda Function Structure
// ============================================

// AWS Lambda event types
interface APIGatewayEvent {
  httpMethod: string;
  path: string;
  headers: Record<string, string>;
  queryStringParameters: Record<string, string> | null;
  body: string | null;
  pathParameters: Record<string, string> | null;
}

interface S3Event {
  Records: Array<{
    s3: {
      bucket: { name: string };
      object: { key: string; size: number };
    };
  }>;
}

interface SQSEvent {
  Records: Array<{
    messageId: string;
    body: string;
    attributes: Record<string, string>;
  }>;
}

interface LambdaContext {
  functionName: string;
  functionVersion: string;
  memoryLimitInMB: string;
  awsRequestId: string;
  getRemainingTimeInMillis: () => number;
}

interface LambdaResponse {
  statusCode: number;
  headers?: Record<string, string>;
  body: string;
}

// ============================================
// 2. Example Lambda Functions
// ============================================

// HTTP API Lambda
async function httpHandler(
  event: APIGatewayEvent,
  context: LambdaContext
): Promise<LambdaResponse> {
  console.log(`Request: ${event.httpMethod} ${event.path}`);
  console.log(`Request ID: ${context.awsRequestId}`);

  try {
    const body = event.body ? JSON.parse(event.body) : {};

    // Business logic
    const result = {
      message: 'Hello from Lambda!',
      input: body,
      timestamp: new Date().toISOString(),
    };

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(result),
    };
  } catch (error: any) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message }),
    };
  }
}

// S3 Trigger Lambda
async function s3Handler(event: S3Event, context: LambdaContext): Promise<void> {
  for (const record of event.Records) {
    const bucket = record.s3.bucket.name;
    const key = record.s3.object.key;

    console.log(`Processing file: s3://${bucket}/${key}`);
    // Process the file...
  }
}

// SQS Trigger Lambda
async function sqsHandler(event: SQSEvent, context: LambdaContext): Promise<void> {
  for (const record of event.Records) {
    const message = JSON.parse(record.body);
    console.log(`Processing message: ${record.messageId}`);
    // Process the message...
  }
}

// ============================================
// 3. Lambda Test Helper
// ============================================

class LambdaTestHelper {
  // Create mock API Gateway event
  static createAPIEvent(options: {
    method?: string;
    path?: string;
    body?: any;
    headers?: Record<string, string>;
    queryParams?: Record<string, string>;
    pathParams?: Record<string, string>;
  } = {}): APIGatewayEvent {
    return {
      httpMethod: options.method || 'GET',
      path: options.path || '/',
      headers: options.headers || {},
      queryStringParameters: options.queryParams || null,
      body: options.body ? JSON.stringify(options.body) : null,
      pathParameters: options.pathParams || null,
    };
  }

  // Create mock S3 event
  static createS3Event(bucket: string, key: string, size: number = 1024): S3Event {
    return {
      Records: [{
        s3: {
          bucket: { name: bucket },
          object: { key, size },
        },
      }],
    };
  }

  // Create mock SQS event
  static createSQSEvent(messages: any[]): SQSEvent {
    return {
      Records: messages.map((msg, i) => ({
        messageId: `msg-${i}`,
        body: JSON.stringify(msg),
        attributes: {},
      })),
    };
  }

  // Create mock Lambda context
  static createContext(options: {
    functionName?: string;
    timeout?: number;
  } = {}): LambdaContext {
    const timeout = options.timeout || 30000;
    const start = Date.now();

    return {
      functionName: options.functionName || 'test-function',
      functionVersion: '$LATEST',
      memoryLimitInMB: '128',
      awsRequestId: `req-${Date.now()}`,
      getRemainingTimeInMillis: () => Math.max(0, timeout - (Date.now() - start)),
    };
  }

  // Test Lambda function
  static async testLambda<T, R>(
    handler: (event: T, context: LambdaContext) => Promise<R>,
    event: T,
    options: { timeout?: number } = {}
  ): Promise<{
    result: R | null;
    error: Error | null;
    duration: number;
  }> {
    const context = this.createContext({ timeout: options.timeout });
    const start = Date.now();

    try {
      const result = await handler(event, context);
      return {
        result,
        error: null,
        duration: Date.now() - start,
      };
    } catch (error: any) {
      return {
        result: null,
        error,
        duration: Date.now() - start,
      };
    }
  }
}

// ============================================
// 4. Cold Start Testing
// ============================================

class ColdStartTester {
  private results: Array<{ invocation: number; duration: number; coldStart: boolean }> = [];

  async measureColdStart(
    invokeFunction: () => Promise<any>,
    invocations: number = 10,
    delayBetween: number = 0
  ): Promise<{
    coldStartDuration: number;
    warmDuration: number;
    coldStartOverhead: number;
  }> {
    this.results = [];

    for (let i = 0; i < invocations; i++) {
      const start = Date.now();
      await invokeFunction();
      const duration = Date.now() - start;

      this.results.push({
        invocation: i + 1,
        duration,
        coldStart: i === 0, // First invocation is cold start
      });

      if (delayBetween > 0 && i < invocations - 1) {
        await new Promise(resolve => setTimeout(resolve, delayBetween));
      }
    }

    const coldStartDuration = this.results[0].duration;
    const warmDurations = this.results.slice(1).map(r => r.duration);
    const warmDuration = warmDurations.reduce((a, b) => a + b, 0) / warmDurations.length;

    return {
      coldStartDuration,
      warmDuration,
      coldStartOverhead: coldStartDuration - warmDuration,
    };
  }

  getResults() {
    return this.results;
  }
}

// ============================================
// 5. Example Tests
// ============================================

async function testLambdaFunctions() {
  console.log('🧪 Testing Lambda Functions\n');

  // Test 1: HTTP Handler
  console.log('Test 1: HTTP Handler');
  const apiEvent = LambdaTestHelper.createAPIEvent({
    method: 'POST',
    path: '/users',
    body: { name: 'John', email: 'john@example.com' },
  });

  const httpResult = await LambdaTestHelper.testLambda(httpHandler, apiEvent);
  console.log(`  Status: ${httpResult.error ? '❌' : '✅'}`);
  console.log(`  Duration: ${httpResult.duration}ms`);
  if (httpResult.result) {
    console.log(`  Response: ${httpResult.result.statusCode}`);
  }

  // Test 2: S3 Handler
  console.log('\nTest 2: S3 Handler');
  const s3Event = LambdaTestHelper.createS3Event('my-bucket', 'uploads/file.txt');
  const s3Result = await LambdaTestHelper.testLambda(s3Handler, s3Event);
  console.log(`  Status: ${s3Result.error ? '❌' : '✅'}`);
  console.log(`  Duration: ${s3Result.duration}ms`);

  // Test 3: SQS Handler
  console.log('\nTest 3: SQS Handler');
  const sqsEvent = LambdaTestHelper.createSQSEvent([
    { orderId: 'ORD-1', action: 'process' },
    { orderId: 'ORD-2', action: 'process' },
  ]);
  const sqsResult = await LambdaTestHelper.testLambda(sqsHandler, sqsEvent);
  console.log(`  Status: ${sqsResult.error ? '❌' : '✅'}`);
  console.log(`  Duration: ${sqsResult.duration}ms`);

  // Test 4: Cold Start
  console.log('\nTest 4: Cold Start Measurement');
  const coldStartTester = new ColdStartTester();
  const coldStartResults = await coldStartTester.measureColdStart(
    async () => {
      const event = LambdaTestHelper.createAPIEvent({ method: 'GET' });
      await httpHandler(event, LambdaTestHelper.createContext());
    },
    5
  );
  console.log(`  Cold start: ${coldStartResults.coldStartDuration}ms`);
  console.log(`  Warm avg: ${coldStartResults.warmDuration.toFixed(1)}ms`);
  console.log(`  Overhead: ${coldStartResults.coldStartOverhead.toFixed(1)}ms`);
}

/**
 * EXERCISE:
 * 1. Set up AWS SAM for local Lambda testing
 * 2. Write tests for different event types
 * 3. Measure and optimize cold start times
 * 4. Test timeout handling
 * 5. Implement integration tests with LocalStack
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you test Lambda functions locally?
 * A1: Use AWS SAM CLI (`sam local invoke`), Serverless Framework
 *     (`serverless invoke local`), or LocalStack for full AWS emulation.
 *
 * Q2: How do you reduce cold start times?
 * A2: Use smaller deployment packages, provision concurrency,
 *     keep functions warm with scheduled pings, use lighter runtimes.
 */

/**
 * LEARNING:
 * - Serverless functions need event-driven testing
 * - Cold starts affect first invocation performance
 * - Local testing tools simulate cloud environment
 * - Test timeout and error handling scenarios
 *
 * ONE LINER:
 * "Serverless testing: Test events, not servers."
 */

export { LambdaTestHelper, ColdStartTester, httpHandler, s3Handler, sqsHandler };
