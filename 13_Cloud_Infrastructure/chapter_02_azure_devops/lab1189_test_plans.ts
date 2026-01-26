/**
 * Lab 1189: Azure Test Plans Integration
 *
 * CONCEPT:
 * Azure Test Plans provides test management capabilities including test cases,
 * test suites, and test runs. Integrating Playwright with Azure Test Plans
 * enables traceability between automated tests and test management.
 *
 * BULLET POINTS:
 * - Test Plans structure (Plans, Suites, Cases)
 * - Linking automated tests to test cases
 * - Publishing test results to Test Plans
 * - Test run management
 * - Requirements traceability
 *
 * EXAMPLES:
 * - Link Playwright tests to test cases
 * - Publish results to Test Plans
 * - Track test coverage
 */

// ============================================
// 1. Azure Test Plans Structure
// ============================================

interface TestPlan {
  id: number;
  name: string;
  description: string;
  startDate: Date;
  endDate: Date;
  state: 'Active' | 'Inactive';
  rootSuite: TestSuite;
}

interface TestSuite {
  id: number;
  name: string;
  suiteType: 'Static' | 'RequirementBased' | 'QueryBased';
  testCases: TestCase[];
  childSuites: TestSuite[];
}

interface TestCase {
  id: number;
  name: string;
  automatedTestName?: string;
  automatedTestStorage?: string;
  state: 'Design' | 'Ready' | 'Closed';
  priority: 1 | 2 | 3 | 4;
  steps: TestStep[];
}

interface TestStep {
  stepNumber: number;
  action: string;
  expectedResult: string;
}

// ============================================
// 2. Test Plans API Client
// ============================================

interface TestPlansConfig {
  organization: string;
  project: string;
  pat: string; // Personal Access Token
}

class TestPlansClient {
  private config: TestPlansConfig;
  private baseUrl: string;

  constructor(config: TestPlansConfig) {
    this.config = config;
    this.baseUrl = `https://dev.azure.com/${config.organization}/${config.project}/_apis/test`;
  }

  // Get test plans
  async getTestPlans(): Promise<TestPlan[]> {
    console.log('📋 Fetching test plans...');

    // Mock implementation - use Azure DevOps REST API
    /*
    const response = await fetch(`${this.baseUrl}/plans?api-version=7.0`, {
      headers: {
        'Authorization': `Basic ${Buffer.from(':' + this.config.pat).toString('base64')}`,
      },
    });
    return response.json();
    */

    // Mock response
    return [
      {
        id: 1,
        name: 'Sprint 1 Test Plan',
        description: 'Tests for Sprint 1',
        startDate: new Date(),
        endDate: new Date(),
        state: 'Active',
        rootSuite: { id: 1, name: 'Root', suiteType: 'Static', testCases: [], childSuites: [] },
      },
    ];
  }

  // Get test cases for a suite
  async getTestCases(suiteId: number): Promise<TestCase[]> {
    console.log(`📋 Fetching test cases for suite ${suiteId}...`);

    // Mock response
    return [
      {
        id: 101,
        name: 'Verify login with valid credentials',
        automatedTestName: 'login.spec.ts::should login successfully',
        state: 'Ready',
        priority: 1,
        steps: [
          { stepNumber: 1, action: 'Navigate to login page', expectedResult: 'Login page displayed' },
          { stepNumber: 2, action: 'Enter valid credentials', expectedResult: 'Credentials accepted' },
          { stepNumber: 3, action: 'Click login button', expectedResult: 'User logged in' },
        ],
      },
    ];
  }

  // Create test run
  async createTestRun(planId: number, name: string): Promise<number> {
    console.log(`🏃 Creating test run: ${name}`);

    // Mock - returns run ID
    return 12345;
  }

  // Add test results to run
  async addTestResults(runId: number, results: TestResult[]): Promise<void> {
    console.log(`📝 Adding ${results.length} results to run ${runId}`);

    // Mock implementation
  }

  // Complete test run
  async completeTestRun(runId: number): Promise<void> {
    console.log(`✅ Completing test run ${runId}`);
  }
}

interface TestResult {
  testCaseId: number;
  outcome: 'Passed' | 'Failed' | 'NotExecuted' | 'Blocked';
  durationInMs: number;
  errorMessage?: string;
  stackTrace?: string;
}

// ============================================
// 3. Playwright Test Plans Reporter
// ============================================

/*
// playwright-azure-reporter.ts
import { Reporter, TestCase, TestResult } from '@playwright/test/reporter';

class AzureTestPlansReporter implements Reporter {
  private client: TestPlansClient;
  private runId: number | null = null;
  private results: TestResult[] = [];

  constructor(options: TestPlansConfig & { planId: number }) {
    this.client = new TestPlansClient(options);
  }

  async onBegin() {
    this.runId = await this.client.createTestRun(
      this.options.planId,
      `Playwright Run - ${new Date().toISOString()}`
    );
  }

  onTestEnd(test: TestCase, result: TestResult) {
    // Extract test case ID from test title or annotation
    const testCaseId = this.extractTestCaseId(test);
    if (testCaseId) {
      this.results.push({
        testCaseId,
        outcome: result.status === 'passed' ? 'Passed' : 'Failed',
        durationInMs: result.duration,
        errorMessage: result.error?.message,
        stackTrace: result.error?.stack,
      });
    }
  }

  async onEnd() {
    if (this.runId && this.results.length > 0) {
      await this.client.addTestResults(this.runId, this.results);
      await this.client.completeTestRun(this.runId);
    }
  }

  private extractTestCaseId(test: TestCase): number | null {
    // Look for @TC123 pattern in test title
    const match = test.title.match(/@TC(\d+)/);
    return match ? parseInt(match[1]) : null;
  }
}
*/

// ============================================
// 4. Test Case Linking Pattern
// ============================================

const TEST_LINKING_EXAMPLE = `
// tests/login.spec.ts
import { test, expect } from '@playwright/test';

// Link to Azure Test Plans test case using annotation
test('@TC101 should login with valid credentials', async ({ page }) => {
  await page.goto('/login');
  await page.fill('#username', 'testuser');
  await page.fill('#password', 'password123');
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL('/dashboard');
});

// Or use test.info() for more metadata
test('should login with valid credentials', async ({ page }, testInfo) => {
  testInfo.annotations.push({ type: 'testCaseId', description: '101' });
  // ... test code
});
`;

// ============================================
// 5. Example Usage
// ============================================

function exampleTestPlans(): void {
  console.log('='.repeat(50));
  console.log('📋 AZURE TEST PLANS INTEGRATION');
  console.log('='.repeat(50));

  // Test Plans structure
  console.log('\n1️⃣ Test Plans Structure:\n');
  console.log('   Test Plan');
  console.log('   └── Test Suite');
  console.log('       └── Test Case');
  console.log('           └── Test Steps');

  // API operations
  console.log('\n2️⃣ API Operations:\n');
  const client = new TestPlansClient({
    organization: 'myorg',
    project: 'myproject',
    pat: 'xxx',
  });
  client.getTestPlans();
  client.getTestCases(1);

  // Test linking
  console.log('\n3️⃣ Test Case Linking:\n');
  console.log('   Pattern: @TC{id} in test title');
  console.log('   Example: @TC101 should login successfully');

  // Benefits
  console.log('\n4️⃣ Benefits:\n');
  console.log('   • Traceability to requirements');
  console.log('   • Test coverage visibility');
  console.log('   • Historical test results');
  console.log('   • Integration with work items');
}

// Run example
exampleTestPlans();

/**
 * EXERCISE:
 * 1. Create test plan in Azure DevOps
 * 2. Link Playwright tests to test cases
 * 3. Implement custom reporter
 * 4. Publish results to Test Plans
 * 5. Track test coverage
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you link automated tests to test cases?
 * A1: Use naming convention (@TC{id}) or annotations.
 *     Custom reporter extracts ID and maps results.
 *
 * Q2: What's the benefit of Test Plans integration?
 * A2: Provides traceability, coverage tracking,
 *     and historical analysis of test results.
 */

/**
 * LEARNING:
 * - Test Plans provides test management
 * - Link automated tests for traceability
 * - Custom reporters enable integration
 * - Track coverage and trends over time
 *
 * ONE LINER:
 * "Test Plans: Where automation meets management."
 */

export { TestPlansClient, TEST_LINKING_EXAMPLE };
