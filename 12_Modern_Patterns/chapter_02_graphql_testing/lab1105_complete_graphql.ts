/**
 * Lab 1105: Complete GraphQL Testing Project
 *
 * CONCEPT:
 * This lab brings together all GraphQL testing concepts into a complete
 * testing framework. Build comprehensive tests for queries, mutations,
 * subscriptions, and error handling with Playwright.
 *
 * BULLET POINTS:
 * - Complete test framework
 * - Query and mutation tests
 * - Subscription testing
 * - Error scenario coverage
 * - CI integration
 *
 * EXAMPLES:
 * - Full test suite
 * - Helper utilities
 * - Best practices
 */

// ============================================
// 1. GraphQL Test Client
// ============================================

interface GraphQLClientConfig {
  endpoint: string;
  headers?: Record<string, string>;
  timeout?: number;
}

class GraphQLTestClient {
  private config: GraphQLClientConfig;

  constructor(config: GraphQLClientConfig) {
    this.config = {
      timeout: 30000,
      ...config,
    };
  }

  async query<T>(
    query: string,
    variables?: Record<string, unknown>
  ): Promise<{ data: T | null; errors?: unknown[] }> {
    const response = await fetch(this.config.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...this.config.headers,
      },
      body: JSON.stringify({ query, variables }),
    });

    return response.json();
  }

  async mutate<T>(
    mutation: string,
    variables?: Record<string, unknown>
  ): Promise<{ data: T | null; errors?: unknown[] }> {
    return this.query<T>(mutation, variables);
  }

  setAuthToken(token: string): void {
    this.config.headers = {
      ...this.config.headers,
      Authorization: `Bearer ${token}`,
    };
  }
}

// ============================================
// 2. Test Utilities
// ============================================

interface TestUser {
  id: string;
  name: string;
  email: string;
}

class GraphQLTestUtils {
  private client: GraphQLTestClient;

  constructor(client: GraphQLTestClient) {
    this.client = client;
  }

  async createTestUser(name: string = 'Test User'): Promise<TestUser> {
    const result = await this.client.mutate<{ createUser: TestUser }>(`
      mutation CreateUser($input: CreateUserInput!) {
        createUser(input: $input) {
          id
          name
          email
        }
      }
    `, {
      input: {
        name,
        email: `${name.toLowerCase().replace(' ', '.')}@test.com`,
      },
    });

    if (result.errors) {
      throw new Error(`Failed to create test user: ${JSON.stringify(result.errors)}`);
    }

    return result.data!.createUser;
  }

  async deleteTestUser(id: string): Promise<void> {
    await this.client.mutate(`
      mutation DeleteUser($id: ID!) {
        deleteUser(id: $id)
      }
    `, { id });
  }

  async loginAs(email: string, password: string): Promise<string> {
    const result = await this.client.mutate<{ login: { token: string } }>(`
      mutation Login($email: String!, $password: String!) {
        login(email: $email, password: $password) {
          token
        }
      }
    `, { email, password });

    if (result.errors || !result.data) {
      throw new Error('Login failed');
    }

    const token = result.data.login.token;
    this.client.setAuthToken(token);
    return token;
  }
}

// ============================================
// 3. Complete Test Suite
// ============================================

const COMPLETE_TEST_SUITE = `
import { test, expect, Page } from '@playwright/test';

// GraphQL helper
class GraphQLHelper {
  constructor(private page: Page, private endpoint: string = '/graphql') {}

  async query(query: string, variables?: object) {
    return this.page.evaluate(
      async ({ endpoint, query, variables }) => {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query, variables }),
        });
        return response.json();
      },
      { endpoint: this.endpoint, query, variables }
    );
  }

  async mockQuery(operationName: string, response: unknown) {
    await this.page.route('**/graphql', async (route, request) => {
      const body = request.postDataJSON();
      if (body?.operationName === operationName) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ data: response }),
        });
      } else {
        await route.continue();
      }
    });
  }
}

test.describe('GraphQL API Tests', () => {
  let gql: GraphQLHelper;

  test.beforeEach(async ({ page }) => {
    gql = new GraphQLHelper(page);
    await page.goto('/');
  });

  test.describe('Queries', () => {
    test('should fetch user by ID', async () => {
      const result = await gql.query(\`
        query GetUser($id: ID!) {
          user(id: $id) {
            id
            name
            email
          }
        }
      \`, { id: '1' });

      expect(result.errors).toBeUndefined();
      expect(result.data.user).toBeDefined();
      expect(result.data.user.id).toBe('1');
    });

    test('should fetch paginated users', async () => {
      const result = await gql.query(\`
        query GetUsers($first: Int!, $after: String) {
          users(first: $first, after: $after) {
            edges {
              node { id name }
            }
            pageInfo {
              hasNextPage
              endCursor
            }
          }
        }
      \`, { first: 10 });

      expect(result.data.users.edges).toHaveLength(10);
      expect(result.data.users.pageInfo).toBeDefined();
    });
  });

  test.describe('Mutations', () => {
    test('should create a new user', async () => {
      const result = await gql.query(\`
        mutation CreateUser($input: CreateUserInput!) {
          createUser(input: $input) {
            id
            name
            email
          }
        }
      \`, {
        input: { name: 'New User', email: 'new@example.com' }
      });

      expect(result.errors).toBeUndefined();
      expect(result.data.createUser.id).toBeDefined();
    });

    test('should handle validation errors', async () => {
      const result = await gql.query(\`
        mutation CreateUser($input: CreateUserInput!) {
          createUser(input: $input) { id }
        }
      \`, {
        input: { name: '', email: 'invalid-email' }
      });

      expect(result.errors).toBeDefined();
      expect(result.errors[0].extensions.code).toBe('BAD_USER_INPUT');
    });
  });

  test.describe('Error Handling', () => {
    test('should return NOT_FOUND for missing resource', async () => {
      const result = await gql.query(\`
        query { user(id: "nonexistent") { id } }
      \`);

      expect(result.errors).toBeDefined();
      expect(result.errors[0].extensions.code).toBe('NOT_FOUND');
    });

    test('should return UNAUTHENTICATED without token', async () => {
      const result = await gql.query(\`
        query { me { id name } }
      \`);

      expect(result.errors).toBeDefined();
      expect(result.errors[0].extensions.code).toBe('UNAUTHENTICATED');
    });
  });
});
`;

// ============================================
// 4. Test Coverage Checklist
// ============================================

interface TestCoverageItem {
  category: string;
  items: { name: string; priority: 'high' | 'medium' | 'low' }[];
}

const TEST_COVERAGE_CHECKLIST: TestCoverageItem[] = [
  {
    category: 'Queries',
    items: [
      { name: 'Single resource fetch', priority: 'high' },
      { name: 'List with pagination', priority: 'high' },
      { name: 'Filtering and sorting', priority: 'medium' },
      { name: 'Nested relationships', priority: 'medium' },
      { name: 'Field selection', priority: 'low' },
    ],
  },
  {
    category: 'Mutations',
    items: [
      { name: 'Create operations', priority: 'high' },
      { name: 'Update operations', priority: 'high' },
      { name: 'Delete operations', priority: 'high' },
      { name: 'Input validation', priority: 'high' },
      { name: 'Optimistic updates', priority: 'medium' },
    ],
  },
  {
    category: 'Error Handling',
    items: [
      { name: 'Authentication errors', priority: 'high' },
      { name: 'Authorization errors', priority: 'high' },
      { name: 'Validation errors', priority: 'high' },
      { name: 'Not found errors', priority: 'medium' },
      { name: 'Partial data errors', priority: 'medium' },
    ],
  },
  {
    category: 'Performance',
    items: [
      { name: 'Query complexity limits', priority: 'medium' },
      { name: 'Response time thresholds', priority: 'medium' },
      { name: 'N+1 query detection', priority: 'low' },
    ],
  },
];

// ============================================
// 5. Example Usage
// ============================================

function exampleCompleteGraphQL(): void {
  console.log('='.repeat(60));
  console.log('📋 COMPLETE GRAPHQL TESTING');
  console.log('='.repeat(60));

  // 1. Test client
  console.log('\n1️⃣ GraphQL Test Client:\n');
  const client = new GraphQLTestClient({
    endpoint: 'http://localhost:4000/graphql',
    headers: { 'X-Test': 'true' },
  });
  console.log('   Client configured with endpoint and headers');

  // 2. Test utilities
  console.log('\n2️⃣ Test Utilities:\n');
  const utils = new GraphQLTestUtils(client);
  console.log('   - createTestUser()');
  console.log('   - deleteTestUser()');
  console.log('   - loginAs()');

  // 3. Test coverage
  console.log('\n3️⃣ Test Coverage Checklist:\n');
  TEST_COVERAGE_CHECKLIST.forEach(cat => {
    const highPriority = cat.items.filter(i => i.priority === 'high').length;
    console.log(`   ${cat.category}: ${highPriority} high priority items`);
  });

  // 4. Test categories
  console.log('\n4️⃣ Test Categories:\n');
  console.log('   - Query tests');
  console.log('   - Mutation tests');
  console.log('   - Error handling tests');
  console.log('   - Performance tests');

  // 5. Best practices
  console.log('\n5️⃣ Best Practices:\n');
  console.log('   ✓ Use test utilities for setup/teardown');
  console.log('   ✓ Mock external dependencies');
  console.log('   ✓ Test error scenarios');
  console.log('   ✓ Validate response structure');
}

// Run example
exampleCompleteGraphQL();

/**
 * EXERCISE:
 * 1. Set up GraphQL test client
 * 2. Create test utilities
 * 3. Write query tests
 * 4. Write mutation tests
 * 5. Test error scenarios
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do I test subscriptions?
 * A1: Use WebSocket connections in tests.
 *     Playwright can intercept WebSocket messages.
 *     Test connection, message receipt, and cleanup.
 *
 * Q2: Should I test against real or mock API?
 * A2: Use mocks for unit tests and edge cases.
 *     Use real API for integration tests.
 *     Both are valuable for different purposes.
 */

/**
 * LEARNING:
 * - Build reusable test utilities
 * - Cover all operation types
 * - Test error scenarios
 * - Integrate with CI/CD
 *
 * ONE LINER:
 * "Complete GraphQL testing ensures API reliability."
 */

export { GraphQLTestClient, GraphQLTestUtils, TEST_COVERAGE_CHECKLIST };
