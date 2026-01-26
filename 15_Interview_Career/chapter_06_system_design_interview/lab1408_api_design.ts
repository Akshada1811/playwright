/**
 * Lab 1408: API Design for Test Automation Platforms
 *
 * CONCEPT:
 * Well-designed APIs are crucial for test automation platforms.
 * Understanding REST principles, versioning, error handling,
 * and documentation helps create maintainable, scalable APIs.
 *
 * BULLET POINTS:
 * - RESTful design principles
 * - API versioning strategies
 * - Error handling patterns
 * - Rate limiting
 * - API documentation
 *
 * EXAMPLES:
 * - Test execution API
 * - Results reporting API
 * - Configuration management API
 */

// ============================================
// 1. REST API Design Principles
// ============================================

interface RESTEndpoint {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  path: string;
  description: string;
  requestBody?: string;
  responseBody: string;
  statusCodes: { code: number; meaning: string }[];
}

const TEST_EXECUTION_API: RESTEndpoint[] = [
  {
    method: 'GET',
    path: '/api/v1/tests',
    description: 'List all tests with pagination',
    responseBody: '{ tests: Test[], pagination: Pagination }',
    statusCodes: [
      { code: 200, meaning: 'Success' },
      { code: 401, meaning: 'Unauthorized' },
    ],
  },
  {
    method: 'GET',
    path: '/api/v1/tests/:id',
    description: 'Get a specific test by ID',
    responseBody: '{ test: Test }',
    statusCodes: [
      { code: 200, meaning: 'Success' },
      { code: 404, meaning: 'Test not found' },
    ],
  },
  {
    method: 'POST',
    path: '/api/v1/tests',
    description: 'Create a new test',
    requestBody: '{ name: string, type: string, config: object }',
    responseBody: '{ test: Test }',
    statusCodes: [
      { code: 201, meaning: 'Created' },
      { code: 400, meaning: 'Invalid request' },
    ],
  },
  {
    method: 'POST',
    path: '/api/v1/executions',
    description: 'Start a test execution',
    requestBody: '{ testIds: string[], environment: string }',
    responseBody: '{ execution: Execution }',
    statusCodes: [
      { code: 202, meaning: 'Accepted (async)' },
      { code: 400, meaning: 'Invalid request' },
    ],
  },
  {
    method: 'GET',
    path: '/api/v1/executions/:id/results',
    description: 'Get execution results',
    responseBody: '{ results: TestResult[] }',
    statusCodes: [
      { code: 200, meaning: 'Success' },
      { code: 404, meaning: 'Execution not found' },
    ],
  },
];

// ============================================
// 2. API Versioning
// ============================================

interface VersioningStrategy {
  name: string;
  example: string;
  pros: string[];
  cons: string[];
}

const VERSIONING_STRATEGIES: VersioningStrategy[] = [
  {
    name: 'URL Path Versioning',
    example: '/api/v1/tests, /api/v2/tests',
    pros: ['Clear and explicit', 'Easy to implement', 'Cache-friendly'],
    cons: ['URL pollution', 'Breaking change for clients'],
  },
  {
    name: 'Query Parameter',
    example: '/api/tests?version=1',
    pros: ['Optional versioning', 'Single URL'],
    cons: ['Easy to forget', 'Caching issues'],
  },
  {
    name: 'Header Versioning',
    example: 'Accept: application/vnd.api.v1+json',
    pros: ['Clean URLs', 'Follows HTTP standards'],
    cons: ['Hidden from URL', 'Harder to test'],
  },
  {
    name: 'Content Negotiation',
    example: 'Accept: application/json; version=1',
    pros: ['Flexible', 'Standard HTTP'],
    cons: ['Complex implementation', 'Client complexity'],
  },
];

// ============================================
// 3. Error Handling
// ============================================

interface APIError {
  code: string;
  message: string;
  details?: Record<string, any>;
  timestamp: string;
  requestId: string;
}

interface ErrorResponse {
  error: APIError;
}

class APIErrorHandler {
  static badRequest(message: string, details?: Record<string, any>): ErrorResponse {
    return {
      error: {
        code: 'BAD_REQUEST',
        message,
        details,
        timestamp: new Date().toISOString(),
        requestId: this.generateRequestId(),
      },
    };
  }

  static notFound(resource: string, id: string): ErrorResponse {
    return {
      error: {
        code: 'NOT_FOUND',
        message: `${resource} with id '${id}' not found`,
        timestamp: new Date().toISOString(),
        requestId: this.generateRequestId(),
      },
    };
  }

  static unauthorized(message = 'Authentication required'): ErrorResponse {
    return {
      error: {
        code: 'UNAUTHORIZED',
        message,
        timestamp: new Date().toISOString(),
        requestId: this.generateRequestId(),
      },
    };
  }

  static forbidden(message = 'Access denied'): ErrorResponse {
    return {
      error: {
        code: 'FORBIDDEN',
        message,
        timestamp: new Date().toISOString(),
        requestId: this.generateRequestId(),
      },
    };
  }

  static conflict(message: string): ErrorResponse {
    return {
      error: {
        code: 'CONFLICT',
        message,
        timestamp: new Date().toISOString(),
        requestId: this.generateRequestId(),
      },
    };
  }

  static rateLimited(retryAfter: number): ErrorResponse {
    return {
      error: {
        code: 'RATE_LIMITED',
        message: 'Too many requests',
        details: { retryAfter },
        timestamp: new Date().toISOString(),
        requestId: this.generateRequestId(),
      },
    };
  }

  static internalError(message = 'Internal server error'): ErrorResponse {
    return {
      error: {
        code: 'INTERNAL_ERROR',
        message,
        timestamp: new Date().toISOString(),
        requestId: this.generateRequestId(),
      },
    };
  }

  private static generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
  }
}

// ============================================
// 4. Rate Limiting
// ============================================

interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
  keyGenerator: (request: any) => string;
}

class RateLimiter {
  private windows: Map<string, { count: number; resetAt: number }> = new Map();
  private config: RateLimitConfig;

  constructor(config: RateLimitConfig) {
    this.config = config;
  }

  check(request: any): RateLimitResult {
    const key = this.config.keyGenerator(request);
    const now = Date.now();

    let window = this.windows.get(key);

    // Create new window or reset expired
    if (!window || now > window.resetAt) {
      window = {
        count: 0,
        resetAt: now + this.config.windowMs,
      };
      this.windows.set(key, window);
    }

    window.count++;

    const remaining = Math.max(0, this.config.maxRequests - window.count);
    const resetIn = Math.ceil((window.resetAt - now) / 1000);

    if (window.count > this.config.maxRequests) {
      return {
        allowed: false,
        remaining: 0,
        resetIn,
        headers: {
          'X-RateLimit-Limit': this.config.maxRequests.toString(),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': window.resetAt.toString(),
          'Retry-After': resetIn.toString(),
        },
      };
    }

    return {
      allowed: true,
      remaining,
      resetIn,
      headers: {
        'X-RateLimit-Limit': this.config.maxRequests.toString(),
        'X-RateLimit-Remaining': remaining.toString(),
        'X-RateLimit-Reset': window.resetAt.toString(),
      },
    };
  }
}

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetIn: number;
  headers: Record<string, string>;
}

// ============================================
// 5. Request/Response Types
// ============================================

// Test API Types
interface Test {
  id: string;
  name: string;
  type: 'unit' | 'integration' | 'e2e' | 'api';
  status: 'active' | 'disabled';
  config: TestConfig;
  createdAt: string;
  updatedAt: string;
}

interface TestConfig {
  timeout: number;
  retries: number;
  parallel: boolean;
  tags: string[];
}

interface CreateTestRequest {
  name: string;
  type: Test['type'];
  config?: Partial<TestConfig>;
}

interface ListTestsResponse {
  tests: Test[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

// Execution API Types
interface Execution {
  id: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  testIds: string[];
  environment: string;
  startedAt?: string;
  completedAt?: string;
  results?: TestResult[];
}

interface TestResult {
  testId: string;
  status: 'passed' | 'failed' | 'skipped';
  duration: number;
  error?: string;
}

interface StartExecutionRequest {
  testIds: string[];
  environment: string;
  config?: {
    parallel?: number;
    retryFailed?: boolean;
  };
}

// ============================================
// 6. API Documentation (OpenAPI)
// ============================================

const OPENAPI_SPEC = {
  openapi: '3.0.0',
  info: {
    title: 'Test Automation Platform API',
    version: '1.0.0',
    description: 'API for managing and executing automated tests',
  },
  servers: [
    { url: 'https://api.testplatform.com/v1', description: 'Production' },
    { url: 'https://staging-api.testplatform.com/v1', description: 'Staging' },
  ],
  paths: {
    '/tests': {
      get: {
        summary: 'List tests',
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'pageSize', in: 'query', schema: { type: 'integer', default: 20 } },
          { name: 'type', in: 'query', schema: { type: 'string' } },
        ],
        responses: {
          '200': { description: 'List of tests' },
          '401': { description: 'Unauthorized' },
        },
      },
      post: {
        summary: 'Create test',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CreateTestRequest' },
            },
          },
        },
        responses: {
          '201': { description: 'Test created' },
          '400': { description: 'Invalid request' },
        },
      },
    },
  },
  components: {
    schemas: {
      Test: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          name: { type: 'string' },
          type: { type: 'string', enum: ['unit', 'integration', 'e2e', 'api'] },
        },
      },
    },
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
};

// ============================================
// 7. Example Usage
// ============================================

function exampleAPIDesign(): void {
  console.log('='.repeat(60));
  console.log('🔌 API DESIGN PATTERNS');
  console.log('='.repeat(60));

  // 1. REST Endpoints
  console.log('\n1️⃣ REST API Endpoints:\n');
  TEST_EXECUTION_API.slice(0, 3).forEach(ep =>
    console.log(`   ${ep.method.padEnd(6)} ${ep.path}`)
  );

  // 2. Error Handling
  console.log('\n2️⃣ Error Responses:\n');

  const notFound = APIErrorHandler.notFound('Test', 'test-123');
  console.log(`   404: ${JSON.stringify(notFound.error.code)}`);

  const badRequest = APIErrorHandler.badRequest('Invalid test type', { field: 'type' });
  console.log(`   400: ${JSON.stringify(badRequest.error.code)}`);

  // 3. Rate Limiting
  console.log('\n3️⃣ Rate Limiting:\n');

  const limiter = new RateLimiter({
    windowMs: 60000, // 1 minute
    maxRequests: 100,
    keyGenerator: (req) => req.apiKey,
  });

  const request = { apiKey: 'key-123' };
  const result = limiter.check(request);
  console.log(`   Allowed: ${result.allowed}`);
  console.log(`   Remaining: ${result.remaining}`);

  // 4. Versioning
  console.log('\n4️⃣ Versioning Strategies:\n');
  VERSIONING_STRATEGIES.slice(0, 2).forEach(v =>
    console.log(`   ${v.name}: ${v.example}`)
  );

  // 5. OpenAPI
  console.log('\n5️⃣ OpenAPI Spec:\n');
  console.log(`   Title: ${OPENAPI_SPEC.info.title}`);
  console.log(`   Version: ${OPENAPI_SPEC.info.version}`);
  console.log(`   Endpoints: ${Object.keys(OPENAPI_SPEC.paths).length}`);
}

// Run example
exampleAPIDesign();

/**
 * EXERCISE:
 * 1. Design a webhook API
 * 2. Implement pagination cursor
 * 3. Add request validation
 * 4. Create API client SDK
 * 5. Implement HATEOAS
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you handle API versioning?
 * A1: Use URL path versioning (/v1/, /v2/) for clarity.
 *     Support multiple versions during transition.
 *     Deprecate old versions with advance notice.
 *
 * Q2: How do you design idempotent APIs?
 * A2: Use idempotency keys for POST requests,
 *     make PUT/DELETE naturally idempotent,
 *     return same response for repeated requests.
 */

/**
 * LEARNING:
 * - REST principles guide API design
 * - Consistent error responses aid debugging
 * - Rate limiting protects resources
 * - Documentation enables adoption
 *
 * ONE LINER:
 * "Good APIs are intuitive, consistent, and well-documented."
 */

export { APIErrorHandler, RateLimiter, TEST_EXECUTION_API, OPENAPI_SPEC };
