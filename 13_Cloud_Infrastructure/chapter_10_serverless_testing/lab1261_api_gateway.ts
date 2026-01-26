/**
 * Lab 1261: Serverless API Gateway Testing
 *
 * CONCEPT:
 * API Gateway is the entry point for serverless APIs. Testing
 * includes request/response transformation, authorization,
 * throttling, and Lambda integration.
 *
 * BULLET POINTS:
 * - Request mapping templates
 * - Response transformation
 * - Authorization testing
 * - Throttling and quotas
 * - CORS configuration
 *
 * EXAMPLES:
 * - REST API testing
 * - WebSocket API testing
 * - HTTP API testing
 */

// ============================================
// 1. API Gateway Event Types
// ============================================

interface APIGatewayProxyEvent {
  httpMethod: string;
  path: string;
  headers: Record<string, string>;
  queryStringParameters: Record<string, string> | null;
  pathParameters: Record<string, string> | null;
  body: string | null;
  isBase64Encoded: boolean;
  requestContext: {
    authorizer?: { claims?: Record<string, string> };
    identity: { sourceIp: string };
    requestId: string;
  };
}

interface APIGatewayProxyResult {
  statusCode: number;
  headers?: Record<string, string>;
  body: string;
  isBase64Encoded?: boolean;
}

// ============================================
// 2. API Gateway Test Helper
// ============================================

class APIGatewayTestHelper {
  // Create proxy event
  static createEvent(options: {
    method?: string;
    path?: string;
    headers?: Record<string, string>;
    query?: Record<string, string>;
    pathParams?: Record<string, string>;
    body?: any;
    authClaims?: Record<string, string>;
  } = {}): APIGatewayProxyEvent {
    return {
      httpMethod: options.method || 'GET',
      path: options.path || '/',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      queryStringParameters: options.query || null,
      pathParameters: options.pathParams || null,
      body: options.body ? JSON.stringify(options.body) : null,
      isBase64Encoded: false,
      requestContext: {
        authorizer: options.authClaims ? { claims: options.authClaims } : undefined,
        identity: { sourceIp: '127.0.0.1' },
        requestId: `req-${Date.now()}`,
      },
    };
  }

  // Test authorization
  static testAuthorization(
    event: APIGatewayProxyEvent,
    requiredClaims: string[]
  ): { authorized: boolean; missingClaims: string[] } {
    const claims = event.requestContext.authorizer?.claims || {};
    const missingClaims = requiredClaims.filter(claim => !claims[claim]);

    return {
      authorized: missingClaims.length === 0,
      missingClaims,
    };
  }

  // Validate request
  static validateRequest(
    event: APIGatewayProxyEvent,
    schema: { requiredHeaders?: string[]; requiredQuery?: string[]; requiredBody?: string[] }
  ): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (schema.requiredHeaders) {
      for (const header of schema.requiredHeaders) {
        if (!event.headers[header] && !event.headers[header.toLowerCase()]) {
          errors.push(`Missing header: ${header}`);
        }
      }
    }

    if (schema.requiredQuery && event.queryStringParameters) {
      for (const param of schema.requiredQuery) {
        if (!event.queryStringParameters[param]) {
          errors.push(`Missing query param: ${param}`);
        }
      }
    }

    if (schema.requiredBody && event.body) {
      const body = JSON.parse(event.body);
      for (const field of schema.requiredBody) {
        if (!(field in body)) {
          errors.push(`Missing body field: ${field}`);
        }
      }
    }

    return { valid: errors.length === 0, errors };
  }

  // Create response
  static createResponse(
    statusCode: number,
    body: any,
    headers: Record<string, string> = {}
  ): APIGatewayProxyResult {
    return {
      statusCode,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        ...headers,
      },
      body: JSON.stringify(body),
    };
  }
}

// ============================================
// 3. API Gateway Test Scenarios
// ============================================

interface APIGatewayTestScenario {
  name: string;
  event: APIGatewayProxyEvent;
  expectedStatus: number;
  description: string;
}

const API_GATEWAY_TEST_SCENARIOS: APIGatewayTestScenario[] = [
  {
    name: 'Valid GET request',
    event: APIGatewayTestHelper.createEvent({ method: 'GET', path: '/users' }),
    expectedStatus: 200,
    description: 'Should return list of users',
  },
  {
    name: 'Valid POST with body',
    event: APIGatewayTestHelper.createEvent({
      method: 'POST',
      path: '/users',
      body: { name: 'John', email: 'john@example.com' },
    }),
    expectedStatus: 201,
    description: 'Should create new user',
  },
  {
    name: 'Unauthorized request',
    event: APIGatewayTestHelper.createEvent({ method: 'GET', path: '/admin' }),
    expectedStatus: 401,
    description: 'Should reject without auth',
  },
  {
    name: 'Invalid path',
    event: APIGatewayTestHelper.createEvent({ method: 'GET', path: '/invalid' }),
    expectedStatus: 404,
    description: 'Should return not found',
  },
];

// ============================================
// 4. Example Usage
// ============================================

function exampleAPIGatewayTesting(): void {
  console.log('='.repeat(50));
  console.log('🚪 API GATEWAY TESTING');
  console.log('='.repeat(50));

  // Test event creation
  console.log('\n1️⃣ Creating Test Events:\n');

  const getEvent = APIGatewayTestHelper.createEvent({
    method: 'GET',
    path: '/users/123',
    pathParams: { userId: '123' },
    authClaims: { sub: 'user-abc', role: 'admin' },
  });
  console.log(`   GET ${getEvent.path}`);
  console.log(`   Auth: ${JSON.stringify(getEvent.requestContext.authorizer?.claims)}`);

  // Test authorization
  console.log('\n2️⃣ Authorization Testing:\n');
  const authResult = APIGatewayTestHelper.testAuthorization(getEvent, ['sub', 'role']);
  console.log(`   ${authResult.authorized ? '✅' : '❌'} Authorized: ${authResult.authorized}`);

  // Test validation
  console.log('\n3️⃣ Request Validation:\n');
  const postEvent = APIGatewayTestHelper.createEvent({
    method: 'POST',
    body: { name: 'John' }, // Missing email
  });
  const validation = APIGatewayTestHelper.validateRequest(postEvent, {
    requiredBody: ['name', 'email'],
  });
  console.log(`   ${validation.valid ? '✅' : '❌'} Valid: ${validation.valid}`);
  if (validation.errors.length) console.log(`   Errors: ${validation.errors.join(', ')}`);

  // Test scenarios
  console.log('\n4️⃣ Test Scenarios:\n');
  API_GATEWAY_TEST_SCENARIOS.slice(0, 3).forEach(scenario => {
    console.log(`   ${scenario.name} → ${scenario.expectedStatus}`);
  });
}

// Run example
exampleAPIGatewayTesting();

/**
 * EXERCISE:
 * 1. Test request/response transformations
 * 2. Test authorization flows
 * 3. Test rate limiting
 * 4. Test CORS configuration
 * 5. Test error responses
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you test API Gateway locally?
 * A1: Use SAM CLI (`sam local start-api`) or serverless-offline
 *     plugin to emulate API Gateway locally.
 *
 * Q2: How do you test request validation?
 * A2: Send requests missing required fields, verify 400 response
 *     with proper error message. Test boundary values.
 */

/**
 * LEARNING:
 * - Test all HTTP methods and paths
 * - Verify authorization and CORS
 * - Test request validation
 * - Test error response formats
 *
 * ONE LINER:
 * "API Gateway testing: Guard the gate, test the passage."
 */

export { APIGatewayTestHelper, API_GATEWAY_TEST_SCENARIOS };
