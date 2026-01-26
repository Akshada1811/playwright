/**
 * Lab 1250: Microservices Testing Introduction
 *
 * CONCEPT:
 * Microservices architecture splits applications into small, independent
 * services. Testing microservices requires strategies for service isolation,
 * contract testing, and end-to-end integration.
 *
 * BULLET POINTS:
 * - Service isolation: Test each service independently
 * - Contract testing: Verify API contracts between services
 * - Integration testing: Test service interactions
 * - Service virtualization: Mock dependent services
 * - Distributed tracing: Track requests across services
 *
 * EXAMPLES:
 * - Test user service independently
 * - Verify order service contract with payment service
 * - E2E test: user → order → payment → notification
 */

// ============================================
// 1. Microservice Test Types
// ============================================

/*
Testing Pyramid for Microservices:

                    /\
                   /  \     E2E Tests
                  /----\    (Full system)
                 /      \
                /--------\  Contract Tests
               /          \ (Service boundaries)
              /------------\
             /              \ Integration Tests
            /----------------\ (Service + dependencies)
           /                  \
          /--------------------\ Unit Tests
                                 (Business logic)
*/

interface ServiceConfig {
  name: string;
  baseUrl: string;
  healthEndpoint: string;
  dependencies: string[];
}

interface ContractTest {
  consumer: string;
  provider: string;
  endpoint: string;
  expectedSchema: Record<string, any>;
}

// ============================================
// 2. Service Health Checker
// ============================================

class ServiceHealthChecker {
  private services: Map<string, ServiceConfig> = new Map();

  registerService(config: ServiceConfig): void {
    this.services.set(config.name, config);
  }

  async checkHealth(serviceName: string): Promise<{
    healthy: boolean;
    latency: number;
    error?: string;
  }> {
    const service = this.services.get(serviceName);
    if (!service) {
      return { healthy: false, latency: 0, error: 'Service not registered' };
    }

    const start = Date.now();
    try {
      const response = await fetch(`${service.baseUrl}${service.healthEndpoint}`);
      const latency = Date.now() - start;

      return {
        healthy: response.ok,
        latency,
        error: response.ok ? undefined : `Status: ${response.status}`,
      };
    } catch (error: any) {
      return {
        healthy: false,
        latency: Date.now() - start,
        error: error.message,
      };
    }
  }

  async checkAllServices(): Promise<Map<string, { healthy: boolean; latency: number }>> {
    const results = new Map();

    for (const [name] of this.services) {
      results.set(name, await this.checkHealth(name));
    }

    return results;
  }

  async waitForServices(timeout: number = 30000): Promise<boolean> {
    const start = Date.now();

    while (Date.now() - start < timeout) {
      const results = await this.checkAllServices();
      const allHealthy = Array.from(results.values()).every(r => r.healthy);

      if (allHealthy) {
        console.log('✅ All services healthy');
        return true;
      }

      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    console.log('❌ Timeout waiting for services');
    return false;
  }
}

// ============================================
// 3. Service Mock for Testing
// ============================================

interface MockResponse {
  status: number;
  body: any;
  headers?: Record<string, string>;
}

class ServiceMock {
  private mocks: Map<string, MockResponse> = new Map();
  private calls: Map<string, any[]> = new Map();

  // Register mock response
  mock(endpoint: string, response: MockResponse): void {
    this.mocks.set(endpoint, response);
    this.calls.set(endpoint, []);
  }

  // Get mock response (simulates HTTP call)
  async call(endpoint: string, body?: any): Promise<MockResponse> {
    const mock = this.mocks.get(endpoint);

    if (!mock) {
      return { status: 404, body: { error: 'Not mocked' } };
    }

    // Record the call
    const calls = this.calls.get(endpoint) || [];
    calls.push({ timestamp: new Date(), body });
    this.calls.set(endpoint, calls);

    return mock;
  }

  // Verify mock was called
  verifyCalled(endpoint: string, times?: number): boolean {
    const calls = this.calls.get(endpoint) || [];

    if (times !== undefined) {
      return calls.length === times;
    }

    return calls.length > 0;
  }

  // Get call history
  getCalls(endpoint: string): any[] {
    return this.calls.get(endpoint) || [];
  }

  // Reset all mocks
  reset(): void {
    this.mocks.clear();
    this.calls.clear();
  }
}

// ============================================
// 4. Microservice Test Helper
// ============================================

class MicroserviceTestHelper {
  private healthChecker: ServiceHealthChecker;
  private serviceMocks: Map<string, ServiceMock> = new Map();

  constructor() {
    this.healthChecker = new ServiceHealthChecker();
  }

  // Register service for testing
  registerService(config: ServiceConfig): void {
    this.healthChecker.registerService(config);
    this.serviceMocks.set(config.name, new ServiceMock());
  }

  // Get mock for a service
  getMock(serviceName: string): ServiceMock | undefined {
    return this.serviceMocks.get(serviceName);
  }

  // Test service endpoint
  async testEndpoint(
    serviceName: string,
    endpoint: string,
    options: {
      method?: string;
      body?: any;
      expectedStatus?: number;
      expectedBody?: any;
    } = {}
  ): Promise<{ passed: boolean; error?: string }> {
    const service = this.healthChecker['services'].get(serviceName);
    if (!service) {
      return { passed: false, error: 'Service not registered' };
    }

    try {
      const response = await fetch(`${service.baseUrl}${endpoint}`, {
        method: options.method || 'GET',
        headers: { 'Content-Type': 'application/json' },
        body: options.body ? JSON.stringify(options.body) : undefined,
      });

      // Check status
      if (options.expectedStatus && response.status !== options.expectedStatus) {
        return {
          passed: false,
          error: `Expected status ${options.expectedStatus}, got ${response.status}`,
        };
      }

      // Check body
      if (options.expectedBody) {
        const body = await response.json();
        const matches = JSON.stringify(body) === JSON.stringify(options.expectedBody);
        if (!matches) {
          return { passed: false, error: 'Response body mismatch' };
        }
      }

      return { passed: true };
    } catch (error: any) {
      return { passed: false, error: error.message };
    }
  }

  // Test service contract
  async testContract(contract: ContractTest): Promise<{ passed: boolean; error?: string }> {
    // In real implementation, would verify response matches schema
    console.log(`Testing contract: ${contract.consumer} → ${contract.provider}`);
    return { passed: true };
  }

  // Wait for all services before testing
  async setup(timeout?: number): Promise<boolean> {
    return this.healthChecker.waitForServices(timeout);
  }

  // Reset all mocks
  teardown(): void {
    for (const mock of this.serviceMocks.values()) {
      mock.reset();
    }
  }
}

// ============================================
// 5. Example: E-Commerce Microservices Test
// ============================================

async function testEcommerceServices() {
  const helper = new MicroserviceTestHelper();

  // Register services
  helper.registerService({
    name: 'user-service',
    baseUrl: 'http://localhost:3001',
    healthEndpoint: '/health',
    dependencies: [],
  });

  helper.registerService({
    name: 'order-service',
    baseUrl: 'http://localhost:3002',
    healthEndpoint: '/health',
    dependencies: ['user-service', 'payment-service'],
  });

  helper.registerService({
    name: 'payment-service',
    baseUrl: 'http://localhost:3003',
    healthEndpoint: '/health',
    dependencies: [],
  });

  // Wait for services
  const ready = await helper.setup(30000);
  if (!ready) {
    console.log('❌ Services not ready');
    return;
  }

  // Test user service
  const userTest = await helper.testEndpoint('user-service', '/users/1', {
    expectedStatus: 200,
  });
  console.log(`User service test: ${userTest.passed ? '✅' : '❌'}`);

  // Test order creation with mocked payment
  const paymentMock = helper.getMock('payment-service');
  paymentMock?.mock('/payments', {
    status: 200,
    body: { paymentId: 'PAY-123', status: 'success' },
  });

  const orderTest = await helper.testEndpoint('order-service', '/orders', {
    method: 'POST',
    body: { userId: '1', items: [{ productId: 'P1', quantity: 2 }] },
    expectedStatus: 201,
  });
  console.log(`Order service test: ${orderTest.passed ? '✅' : '❌'}`);

  // Verify payment was called
  const paymentCalled = paymentMock?.verifyCalled('/payments');
  console.log(`Payment service called: ${paymentCalled ? '✅' : '❌'}`);

  helper.teardown();
}

/**
 * EXERCISE:
 * 1. Set up Docker Compose with multiple services
 * 2. Write contract tests using Pact
 * 3. Implement service virtualization for testing
 * 4. Add distributed tracing with Jaeger
 * 5. Create chaos tests for service failures
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you test a service that depends on others?
 * A1: Use service mocks/stubs for unit tests, real services
 *     for integration tests, and contract tests to verify
 *     API compatibility.
 *
 * Q2: What's the difference between mocking and service virtualization?
 * A2: Mocking is simple request/response simulation.
 *     Service virtualization simulates complex behavior,
 *     state, and realistic latency.
 */

/**
 * LEARNING:
 * - Test microservices at multiple levels (unit, integration, E2E)
 * - Use contract testing to verify service boundaries
 * - Mock dependent services for isolation
 * - Health checks ensure services are ready for testing
 *
 * ONE LINER:
 * "Microservices testing: Test in isolation, verify in integration."
 */

export { ServiceHealthChecker, ServiceMock, MicroserviceTestHelper };
