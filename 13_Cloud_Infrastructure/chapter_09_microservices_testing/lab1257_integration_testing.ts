/**
 * Lab 1257: Microservices Integration Testing
 *
 * CONCEPT:
 * Integration testing for microservices verifies that services work
 * together correctly. This includes testing API contracts, data flow,
 * and error handling across service boundaries.
 *
 * BULLET POINTS:
 * - Service-to-service communication
 * - Contract testing with Pact
 * - Test containers for dependencies
 * - End-to-end flow testing
 * - Error propagation testing
 *
 * EXAMPLES:
 * - Order flow: user → order → payment → notification
 * - Data sync between services
 * - Event-driven integration
 */

// ============================================
// 1. Integration Test Configuration
// ============================================

interface ServiceEndpoint {
  name: string;
  baseUrl: string;
  healthCheck: string;
}

interface IntegrationTestConfig {
  services: ServiceEndpoint[];
  timeout: number;
  retries: number;
}

const TEST_CONFIG: IntegrationTestConfig = {
  services: [
    { name: 'user-service', baseUrl: 'http://localhost:3001', healthCheck: '/health' },
    { name: 'order-service', baseUrl: 'http://localhost:3002', healthCheck: '/health' },
    { name: 'payment-service', baseUrl: 'http://localhost:3003', healthCheck: '/health' },
  ],
  timeout: 30000,
  retries: 3,
};

// ============================================
// 2. Integration Test Runner
// ============================================

interface TestResult {
  name: string;
  passed: boolean;
  duration: number;
  error?: string;
}

class IntegrationTestRunner {
  private config: IntegrationTestConfig;
  private results: TestResult[] = [];

  constructor(config: IntegrationTestConfig = TEST_CONFIG) {
    this.config = config;
  }

  // Wait for all services to be healthy
  async waitForServices(): Promise<boolean> {
    console.log('⏳ Waiting for services...');

    for (const service of this.config.services) {
      let healthy = false;

      for (let i = 0; i < this.config.retries; i++) {
        try {
          // Simulate health check
          console.log(`   Checking ${service.name}...`);
          healthy = true; // Mock: assume healthy
          break;
        } catch {
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      }

      if (!healthy) {
        console.log(`   ❌ ${service.name} not healthy`);
        return false;
      }
      console.log(`   ✅ ${service.name} healthy`);
    }

    return true;
  }

  // Run integration test
  async runTest(name: string, testFn: () => Promise<void>): Promise<TestResult> {
    console.log(`\n🧪 Running: ${name}`);
    const startTime = Date.now();

    try {
      await testFn();
      const result: TestResult = {
        name,
        passed: true,
        duration: Date.now() - startTime,
      };
      this.results.push(result);
      console.log(`   ✅ PASSED (${result.duration}ms)`);
      return result;
    } catch (error: any) {
      const result: TestResult = {
        name,
        passed: false,
        duration: Date.now() - startTime,
        error: error.message,
      };
      this.results.push(result);
      console.log(`   ❌ FAILED: ${error.message}`);
      return result;
    }
  }

  // Get test summary
  getSummary(): { total: number; passed: number; failed: number; duration: number } {
    const passed = this.results.filter(r => r.passed).length;
    const duration = this.results.reduce((sum, r) => sum + r.duration, 0);

    return {
      total: this.results.length,
      passed,
      failed: this.results.length - passed,
      duration,
    };
  }

  // Print report
  printReport(): void {
    const summary = this.getSummary();

    console.log('\n' + '='.repeat(50));
    console.log('📊 INTEGRATION TEST REPORT');
    console.log('='.repeat(50));
    console.log(`\nTotal: ${summary.total} | Passed: ${summary.passed} | Failed: ${summary.failed}`);
    console.log(`Duration: ${summary.duration}ms\n`);

    for (const result of this.results) {
      const icon = result.passed ? '✅' : '❌';
      console.log(`${icon} ${result.name} (${result.duration}ms)`);
      if (result.error) {
        console.log(`   Error: ${result.error}`);
      }
    }
  }
}

// ============================================
// 3. Sample Integration Tests
// ============================================

class OrderFlowIntegrationTests {
  private runner: IntegrationTestRunner;

  constructor(runner: IntegrationTestRunner) {
    this.runner = runner;
  }

  // Test: Create user and place order
  async testCreateUserAndOrder(): Promise<void> {
    // Step 1: Create user
    console.log('      Creating user...');
    const userId = 'user-123';

    // Step 2: Create order
    console.log('      Creating order...');
    const orderId = 'order-456';

    // Step 3: Verify order has user reference
    console.log('      Verifying order...');

    // Mock verification
    if (!userId || !orderId) {
      throw new Error('Order creation failed');
    }
  }

  // Test: Order payment flow
  async testOrderPaymentFlow(): Promise<void> {
    console.log('      Creating order...');
    console.log('      Processing payment...');
    console.log('      Verifying payment status...');

    // Mock: payment successful
  }

  // Test: Error propagation
  async testErrorPropagation(): Promise<void> {
    console.log('      Triggering error in payment service...');
    console.log('      Verifying error returned to order service...');
    console.log('      Verifying order status is failed...');
  }

  // Run all tests
  async runAll(): Promise<void> {
    await this.runner.runTest('Create User and Order', () => this.testCreateUserAndOrder());
    await this.runner.runTest('Order Payment Flow', () => this.testOrderPaymentFlow());
    await this.runner.runTest('Error Propagation', () => this.testErrorPropagation());
  }
}

// ============================================
// 4. Example Usage
// ============================================

async function exampleIntegrationTesting(): Promise<void> {
  console.log('='.repeat(50));
  console.log('🔗 MICROSERVICES INTEGRATION TESTING');
  console.log('='.repeat(50));

  const runner = new IntegrationTestRunner();

  // Wait for services
  const ready = await runner.waitForServices();
  if (!ready) {
    console.log('❌ Services not ready, aborting tests');
    return;
  }

  // Run integration tests
  const tests = new OrderFlowIntegrationTests(runner);
  await tests.runAll();

  // Print report
  runner.printReport();
}

// Run example
exampleIntegrationTesting();

/**
 * EXERCISE:
 * 1. Set up test containers
 * 2. Write service-to-service tests
 * 3. Test error propagation
 * 4. Test data consistency
 * 5. Test async communication
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you isolate integration tests?
 * A1: Use test containers for databases/queues, mock external
 *     services, use separate test data, clean up after tests.
 *
 * Q2: What's the difference between integration and E2E tests?
 * A2: Integration: Test service interactions (may mock some).
 *     E2E: Test complete user flows through all real services.
 */

/**
 * LEARNING:
 * - Use test containers for dependencies
 * - Test both happy path and error scenarios
 * - Verify data consistency across services
 * - Test async communication patterns
 *
 * ONE LINER:
 * "Integration testing: Where services meet and greet."
 */

export { IntegrationTestRunner, OrderFlowIntegrationTests, TEST_CONFIG };
