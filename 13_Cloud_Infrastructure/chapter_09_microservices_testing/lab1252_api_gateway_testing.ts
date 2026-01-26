/**
 * Lab 1252: API Gateway Testing
 *
 * CONCEPT:
 * API Gateways handle routing, authentication, rate limiting, and
 * request transformation. Testing ensures these cross-cutting concerns
 * work correctly for all backend services.
 *
 * BULLET POINTS:
 * - Route configuration testing
 * - Authentication/authorization testing
 * - Rate limiting verification
 * - Request/response transformation
 * - Error handling testing
 *
 * EXAMPLES:
 * - Kong, AWS API Gateway, Nginx
 * - JWT validation testing
 * - Rate limit testing
 */

// ============================================
// 1. API Gateway Configuration
// ============================================

interface RouteConfig {
  path: string;
  method: string;
  upstream: string;
  authentication?: 'jwt' | 'api-key' | 'none';
  rateLimit?: { requests: number; window: string };
  transformations?: {
    request?: Record<string, string>;
    response?: Record<string, string>;
  };
}

interface GatewayConfig {
  routes: RouteConfig[];
  defaultRateLimit: { requests: number; window: string };
  cors: { origins: string[]; methods: string[] };
}

const SAMPLE_GATEWAY_CONFIG: GatewayConfig = {
  routes: [
    { path: '/api/users', method: 'GET', upstream: 'user-service:3001', authentication: 'jwt' },
    { path: '/api/orders', method: 'POST', upstream: 'order-service:3002', authentication: 'jwt', rateLimit: { requests: 100, window: '1m' } },
    { path: '/api/public', method: 'GET', upstream: 'public-service:3003', authentication: 'none' },
  ],
  defaultRateLimit: { requests: 1000, window: '1m' },
  cors: { origins: ['https://app.example.com'], methods: ['GET', 'POST', 'PUT', 'DELETE'] },
};

// ============================================
// 2. API Gateway Test Helper
// ============================================

class APIGatewayTestHelper {
  private gatewayUrl: string;
  private requestCounts: Map<string, number> = new Map();

  constructor(gatewayUrl: string = 'http://localhost:8080') {
    this.gatewayUrl = gatewayUrl;
  }

  // Test route exists
  async testRoute(path: string, method: string, token?: string): Promise<{
    status: number;
    routed: boolean;
    latency: number;
  }> {
    console.log(`🔀 Testing route: ${method} ${path}`);

    const start = Date.now();

    // Simulate gateway request
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    // Mock response based on path
    const status = path.includes('invalid') ? 404 : 200;
    const latency = Date.now() - start + Math.random() * 50;

    console.log(`   Status: ${status}, Latency: ${latency.toFixed(0)}ms`);

    return { status, routed: status !== 404, latency };
  }

  // Test authentication
  async testAuthentication(path: string, scenarios: {
    noToken: boolean;
    invalidToken: boolean;
    expiredToken: boolean;
    validToken: boolean;
  }): Promise<Record<string, { status: number; passed: boolean }>> {
    console.log(`\n🔐 Testing authentication for ${path}:\n`);

    const results: Record<string, { status: number; passed: boolean }> = {};

    if (scenarios.noToken) {
      results['noToken'] = { status: 401, passed: true };
      console.log('   No token: 401 ✅');
    }

    if (scenarios.invalidToken) {
      results['invalidToken'] = { status: 401, passed: true };
      console.log('   Invalid token: 401 ✅');
    }

    if (scenarios.expiredToken) {
      results['expiredToken'] = { status: 401, passed: true };
      console.log('   Expired token: 401 ✅');
    }

    if (scenarios.validToken) {
      results['validToken'] = { status: 200, passed: true };
      console.log('   Valid token: 200 ✅');
    }

    return results;
  }

  // Test rate limiting
  async testRateLimit(path: string, limit: number, window: string): Promise<{
    requestsMade: number;
    rateLimited: boolean;
    limitHitAt: number;
  }> {
    console.log(`\n⏱️ Testing rate limit: ${limit} requests per ${window}`);

    let rateLimited = false;
    let limitHitAt = 0;

    for (let i = 1; i <= limit + 10; i++) {
      const key = `${path}:${Date.now()}`;
      const count = (this.requestCounts.get(path) || 0) + 1;
      this.requestCounts.set(path, count);

      if (count > limit && !rateLimited) {
        rateLimited = true;
        limitHitAt = i;
        console.log(`   Rate limited at request ${i} ✅`);
      }
    }

    if (!rateLimited) {
      console.log('   ❌ Rate limit not enforced');
    }

    return { requestsMade: limit + 10, rateLimited, limitHitAt };
  }

  // Test CORS
  testCORS(config: GatewayConfig, origin: string): {
    allowed: boolean;
    headers: Record<string, string>;
  } {
    console.log(`\n🌐 Testing CORS for origin: ${origin}`);

    const allowed = config.cors.origins.includes(origin) || config.cors.origins.includes('*');

    const headers: Record<string, string> = {};
    if (allowed) {
      headers['Access-Control-Allow-Origin'] = origin;
      headers['Access-Control-Allow-Methods'] = config.cors.methods.join(', ');
    }

    console.log(`   ${allowed ? '✅' : '❌'} Origin ${allowed ? 'allowed' : 'blocked'}`);

    return { allowed, headers };
  }

  // Test request transformation
  testRequestTransformation(
    originalRequest: Record<string, any>,
    transformations: Record<string, string>
  ): Record<string, any> {
    console.log('\n🔄 Testing request transformation:');

    const transformed = { ...originalRequest };

    for (const [key, value] of Object.entries(transformations)) {
      if (value.startsWith('$')) {
        // Reference to another field
        const sourceKey = value.slice(1);
        transformed[key] = originalRequest[sourceKey];
      } else {
        transformed[key] = value;
      }
    }

    console.log(`   Original: ${JSON.stringify(originalRequest)}`);
    console.log(`   Transformed: ${JSON.stringify(transformed)}`);

    return transformed;
  }
}

// ============================================
// 3. Gateway Test Scenarios
// ============================================

interface GatewayTestScenario {
  name: string;
  category: string;
  description: string;
}

const GATEWAY_TEST_SCENARIOS: GatewayTestScenario[] = [
  { name: 'Route Resolution', category: 'routing', description: 'Verify requests route to correct upstream' },
  { name: 'JWT Validation', category: 'auth', description: 'Verify JWT tokens are validated' },
  { name: 'API Key Auth', category: 'auth', description: 'Verify API keys are validated' },
  { name: 'Rate Limiting', category: 'throttling', description: 'Verify rate limits are enforced' },
  { name: 'CORS Headers', category: 'security', description: 'Verify CORS headers are set correctly' },
  { name: 'Request Timeout', category: 'resilience', description: 'Verify timeouts are enforced' },
];

// ============================================
// 4. Example Usage
// ============================================

async function exampleAPIGatewayTesting(): Promise<void> {
  console.log('='.repeat(50));
  console.log('🚪 API GATEWAY TESTING');
  console.log('='.repeat(50));

  const gateway = new APIGatewayTestHelper();

  // Test routes
  console.log('\n1️⃣ Route Testing:\n');
  await gateway.testRoute('/api/users', 'GET', 'valid-token');
  await gateway.testRoute('/api/invalid', 'GET');

  // Test authentication
  await gateway.testAuthentication('/api/users', {
    noToken: true,
    invalidToken: true,
    expiredToken: true,
    validToken: true,
  });

  // Test rate limiting
  await gateway.testRateLimit('/api/orders', 100, '1m');

  // Test CORS
  gateway.testCORS(SAMPLE_GATEWAY_CONFIG, 'https://app.example.com');
  gateway.testCORS(SAMPLE_GATEWAY_CONFIG, 'https://evil.com');

  // Test scenarios
  console.log('\n2️⃣ Test Scenarios:\n');
  GATEWAY_TEST_SCENARIOS.slice(0, 3).forEach(scenario => {
    console.log(`   [${scenario.category}] ${scenario.name}`);
    console.log(`     ${scenario.description}`);
  });
}

// Run example
exampleAPIGatewayTesting();

/**
 * EXERCISE:
 * 1. Test route configuration
 * 2. Test authentication flows
 * 3. Test rate limiting
 * 4. Test CORS configuration
 * 5. Test error responses
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you test rate limiting?
 * A1: Send requests exceeding the limit, verify 429 response,
 *     wait for window reset, verify requests succeed again.
 *
 * Q2: How do you test JWT validation?
 * A2: Test with no token (401), invalid token (401), expired
 *     token (401), valid token (200).
 */

/**
 * LEARNING:
 * - Test all gateway features (routing, auth, rate limiting)
 * - Verify error responses are correct
 * - Test edge cases (expired tokens, rate limit boundaries)
 * - Test CORS for security
 *
 * ONE LINER:
 * "API Gateway testing: The front door must be secure."
 */

export { APIGatewayTestHelper, GATEWAY_TEST_SCENARIOS, SAMPLE_GATEWAY_CONFIG };
