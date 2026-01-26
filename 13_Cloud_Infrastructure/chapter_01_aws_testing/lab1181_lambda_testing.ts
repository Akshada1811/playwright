/**
 * Lab 1181: AWS Lambda Testing
 *
 * CONCEPT:
 * AWS Lambda runs serverless functions triggered by events. Testing Lambda
 * functions requires local invocation, mocking AWS services, and verifying
 * responses, errors, and side effects.
 *
 * BULLET POINTS:
 * - Local testing: Use SAM CLI or invoke locally
 * - Event mocking: Create test events for different triggers
 * - Response validation: Check status codes and payloads
 * - Error handling: Test timeouts, exceptions, and retries
 * - Integration: Test with real AWS services in test environment
 *
 * EXAMPLES:
 * - Test API Gateway Lambda handler
 * - Test S3 event trigger
 * - Test DynamoDB stream processor
 */

import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

// ============================================
// 1. Lambda Event Types
// ============================================

interface APIGatewayEvent {
  httpMethod: string;
  path: string;
  headers: Record<string, string>;
  queryStringParameters?: Record<string, string>;
  pathParameters?: Record<string, string>;
  body?: string;
  isBase64Encoded: boolean;
}

interface S3Event {
  Records: Array<{
    eventSource: 'aws:s3';
    eventName: string;
    s3: {
      bucket: { name: string };
      object: { key: string; size: number };
    };
  }>;
}

interface DynamoDBEvent {
  Records: Array<{
    eventSource: 'aws:dynamodb';
    eventName: 'INSERT' | 'MODIFY' | 'REMOVE';
    dynamodb: {
      Keys: Record<string, any>;
      NewImage?: Record<string, any>;
      OldImage?: Record<string, any>;
    };
  }>;
}

interface LambdaResponse {
  statusCode: number;
  headers?: Record<string, string>;
  body: string;
  isBase64Encoded?: boolean;
}

// ============================================
// 2. Lambda Event Builder
// ============================================

class LambdaEventBuilder {
  // Build API Gateway event
  static apiGateway(options: {
    method: string;
    path: string;
    body?: any;
    headers?: Record<string, string>;
    queryParams?: Record<string, string>;
    pathParams?: Record<string, string>;
  }): APIGatewayEvent {
    return {
      httpMethod: options.method,
      path: options.path,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      queryStringParameters: options.queryParams,
      pathParameters: options.pathParams,
      body: options.body ? JSON.stringify(options.body) : undefined,
      isBase64Encoded: false,
    };
  }

  // Build S3 event
  static s3(options: {
    bucket: string;
    key: string;
    eventName?: string;
    size?: number;
  }): S3Event {
    return {
      Records: [
        {
          eventSource: 'aws:s3',
          eventName: options.eventName || 's3:ObjectCreated:Put',
          s3: {
            bucket: { name: options.bucket },
            object: { key: options.key, size: options.size || 1024 },
          },
        },
      ],
    };
  }

  // Build DynamoDB stream event
  static dynamoDB(options: {
    eventName: 'INSERT' | 'MODIFY' | 'REMOVE';
    keys: Record<string, any>;
    newImage?: Record<string, any>;
    oldImage?: Record<string, any>;
  }): DynamoDBEvent {
    return {
      Records: [
        {
          eventSource: 'aws:dynamodb',
          eventName: options.eventName,
          dynamodb: {
            Keys: options.keys,
            NewImage: options.newImage,
            OldImage: options.oldImage,
          },
        },
      ],
    };
  }
}

// ============================================
// 3. Lambda Test Client
// ============================================

class LambdaTestClient {
  private region: string;

  constructor(region: string = 'us-east-1') {
    this.region = region;
  }

  // Invoke Lambda function
  async invoke(
    functionName: string,
    event: any,
    options: { async?: boolean } = {}
  ): Promise<{
    statusCode: number;
    payload: any;
    executedVersion: string;
    logResult?: string;
  }> {
    const eventJson = JSON.stringify(event);
    const invocationType = options.async ? 'Event' : 'RequestResponse';

    const command = `aws lambda invoke \
      --region ${this.region} \
      --function-name ${functionName} \
      --invocation-type ${invocationType} \
      --payload '${eventJson}' \
      --log-type Tail \
      /tmp/lambda-response.json`;

    try {
      const { stdout } = await execAsync(command);
      const result = JSON.parse(stdout);

      // Read response payload
      const { stdout: payload } = await execAsync('cat /tmp/lambda-response.json');

      return {
        statusCode: result.StatusCode,
        payload: JSON.parse(payload),
        executedVersion: result.ExecutedVersion || '$LATEST',
        logResult: result.LogResult
          ? Buffer.from(result.LogResult, 'base64').toString()
          : undefined,
      };
    } catch (error: any) {
      throw new Error(`Lambda invocation failed: ${error.message}`);
    }
  }

  // Invoke locally with SAM CLI
  async invokeLocal(
    templatePath: string,
    functionLogicalId: string,
    event: any
  ): Promise<any> {
    const eventFile = '/tmp/lambda-event.json';
    await execAsync(`echo '${JSON.stringify(event)}' > ${eventFile}`);

    const command = `sam local invoke ${functionLogicalId} \
      --template ${templatePath} \
      --event ${eventFile}`;

    const { stdout } = await execAsync(command);
    return JSON.parse(stdout);
  }
}

// ============================================
// 4. Lambda Test Helper
// ============================================

class LambdaTestHelper {
  private client: LambdaTestClient;

  constructor(region?: string) {
    this.client = new LambdaTestClient(region);
  }

  // Test API Gateway Lambda
  async testAPIHandler(
    functionName: string,
    options: {
      method: string;
      path: string;
      body?: any;
      expectedStatus?: number;
      expectedBody?: any;
    }
  ): Promise<{ passed: boolean; response: LambdaResponse; error?: string }> {
    const event = LambdaEventBuilder.apiGateway({
      method: options.method,
      path: options.path,
      body: options.body,
    });

    const result = await this.client.invoke(functionName, event);
    const response = result.payload as LambdaResponse;

    // Check status code
    if (options.expectedStatus && response.statusCode !== options.expectedStatus) {
      return {
        passed: false,
        response,
        error: `Expected status ${options.expectedStatus}, got ${response.statusCode}`,
      };
    }

    // Check body
    if (options.expectedBody) {
      const actualBody = JSON.parse(response.body);
      const matches = JSON.stringify(actualBody) === JSON.stringify(options.expectedBody);
      if (!matches) {
        return {
          passed: false,
          response,
          error: 'Response body mismatch',
        };
      }
    }

    return { passed: true, response };
  }

  // Test S3 trigger Lambda
  async testS3Handler(
    functionName: string,
    options: {
      bucket: string;
      key: string;
      expectSuccess?: boolean;
    }
  ): Promise<{ passed: boolean; error?: string }> {
    const event = LambdaEventBuilder.s3({
      bucket: options.bucket,
      key: options.key,
    });

    try {
      const result = await this.client.invoke(functionName, event);

      if (options.expectSuccess !== false && result.statusCode !== 200) {
        return {
          passed: false,
          error: `Lambda returned status ${result.statusCode}`,
        };
      }

      return { passed: true };
    } catch (error: any) {
      return { passed: false, error: error.message };
    }
  }

  // Test cold start performance
  async testColdStart(
    functionName: string,
    event: any,
    maxColdStartMs: number = 3000
  ): Promise<{ passed: boolean; coldStartMs: number }> {
    // Force cold start by updating function config
    await execAsync(`aws lambda update-function-configuration \
      --function-name ${functionName} \
      --description "Cold start test ${Date.now()}"`);

    // Wait for update
    await new Promise(resolve => setTimeout(resolve, 5000));

    // Invoke and measure
    const start = Date.now();
    await this.client.invoke(functionName, event);
    const coldStartMs = Date.now() - start;

    return {
      passed: coldStartMs <= maxColdStartMs,
      coldStartMs,
    };
  }
}

// ============================================
// 5. Example Lambda Handler (for testing)
// ============================================

// Example: API Gateway handler
async function apiHandler(event: APIGatewayEvent): Promise<LambdaResponse> {
  try {
    const body = event.body ? JSON.parse(event.body) : {};

    // Handle different methods
    switch (event.httpMethod) {
      case 'GET':
        return {
          statusCode: 200,
          body: JSON.stringify({ message: 'Hello from Lambda!' }),
        };

      case 'POST':
        return {
          statusCode: 201,
          body: JSON.stringify({ id: '123', ...body }),
        };

      default:
        return {
          statusCode: 405,
          body: JSON.stringify({ error: 'Method not allowed' }),
        };
    }
  } catch (error: any) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message }),
    };
  }
}

// Example: S3 trigger handler
async function s3Handler(event: S3Event): Promise<void> {
  for (const record of event.Records) {
    const bucket = record.s3.bucket.name;
    const key = record.s3.object.key;

    console.log(`Processing file: s3://${bucket}/${key}`);
    // Process file...
  }
}

/**
 * EXERCISE:
 * 1. Write tests for your Lambda functions
 * 2. Test different event types (API Gateway, S3, DynamoDB)
 * 3. Test error handling and edge cases
 * 4. Measure and optimize cold start times
 * 5. Set up local testing with SAM CLI
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you test Lambda functions locally?
 * A1: Use SAM CLI (sam local invoke) or invoke the handler
 *     function directly with mock events. For integration tests,
 *     deploy to a test environment and invoke via AWS SDK.
 *
 * Q2: How do you reduce Lambda cold start times?
 * A2: Use smaller deployment packages, provision concurrency,
 *     keep functions warm with scheduled invocations, and use
 *     languages with faster startup (Node.js, Python).
 */

/**
 * LEARNING:
 * - Use event builders to create test events
 * - Test both success and error scenarios
 * - Measure cold start performance
 * - Use SAM CLI for local development
 *
 * ONE LINER:
 * "Lambda testing: Serverless doesn't mean test-less."
 */

export { LambdaEventBuilder, LambdaTestClient, LambdaTestHelper, apiHandler, s3Handler };
