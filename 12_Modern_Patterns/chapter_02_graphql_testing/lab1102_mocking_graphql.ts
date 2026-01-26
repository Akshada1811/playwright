/**
 * Lab 1102: Mocking GraphQL APIs
 *
 * CONCEPT:
 * Mocking GraphQL APIs enables isolated testing without backend dependencies.
 * Learn to create mock resolvers, generate fake data, and simulate various
 * response scenarios for comprehensive frontend testing.
 *
 * BULLET POINTS:
 * - Mock server setup
 * - Resolver mocking
 * - Data generation
 * - Error simulation
 * - Playwright integration
 *
 * EXAMPLES:
 * - Mock server
 * - Custom resolvers
 * - Test scenarios
 */

// ============================================
// 1. GraphQL Mock Server
// ============================================

interface MockResolver {
  typeName: string;
  fieldName: string;
  resolver: (args: Record<string, unknown>) => unknown;
}

interface MockServerConfig {
  schema: string;
  resolvers: MockResolver[];
  delay?: number;
}

class GraphQLMockServer {
  private resolvers: Map<string, MockResolver> = new Map();
  private delay: number;

  constructor(config: MockServerConfig) {
    this.delay = config.delay || 0;
    config.resolvers.forEach(r => {
      this.resolvers.set(`${r.typeName}.${r.fieldName}`, r);
    });
  }

  async query(
    queryString: string,
    variables?: Record<string, unknown>
  ): Promise<{ data: unknown; errors?: unknown[] }> {
    // Simulate network delay
    if (this.delay > 0) {
      await new Promise(resolve => setTimeout(resolve, this.delay));
    }

    // Parse and execute query (simplified)
    const operationMatch = queryString.match(/query\s+(\w+)/);
    const operationName = operationMatch ? operationMatch[1] : 'anonymous';

    console.log(`Executing mock query: ${operationName}`);

    // Return mock data based on resolvers
    return {
      data: this.executeMockQuery(queryString, variables),
    };
  }

  private executeMockQuery(
    _query: string,
    variables?: Record<string, unknown>
  ): unknown {
    // Simplified mock execution
    return { mock: true, variables };
  }

  addResolver(resolver: MockResolver): void {
    this.resolvers.set(`${resolver.typeName}.${resolver.fieldName}`, resolver);
  }
}

// ============================================
// 2. Mock Data Generators
// ============================================

interface MockDataGenerator {
  type: string;
  generate: () => unknown;
}

const MOCK_GENERATORS: MockDataGenerator[] = [
  {
    type: 'ID',
    generate: () => Math.random().toString(36).substring(2, 11),
  },
  {
    type: 'String',
    generate: () => `Mock String ${Math.floor(Math.random() * 1000)}`,
  },
  {
    type: 'Int',
    generate: () => Math.floor(Math.random() * 1000),
  },
  {
    type: 'Float',
    generate: () => Math.random() * 1000,
  },
  {
    type: 'Boolean',
    generate: () => Math.random() > 0.5,
  },
  {
    type: 'DateTime',
    generate: () => new Date().toISOString(),
  },
];

class MockDataFactory {
  private generators: Map<string, () => unknown> = new Map();

  constructor() {
    MOCK_GENERATORS.forEach(g => {
      this.generators.set(g.type, g.generate);
    });
  }

  generate(type: string): unknown {
    const generator = this.generators.get(type);
    return generator ? generator() : null;
  }

  generateUser(): {
    id: string;
    name: string;
    email: string;
    createdAt: string;
  } {
    return {
      id: this.generate('ID') as string,
      name: `User ${Math.floor(Math.random() * 100)}`,
      email: `user${Math.floor(Math.random() * 1000)}@example.com`,
      createdAt: this.generate('DateTime') as string,
    };
  }

  generateUsers(count: number): unknown[] {
    return Array.from({ length: count }, () => this.generateUser());
  }
}

// ============================================
// 3. Playwright GraphQL Mocking
// ============================================

const PLAYWRIGHT_GRAPHQL_MOCK = `
import { test, expect, Page } from '@playwright/test';

// Helper to mock GraphQL requests
async function mockGraphQL(
  page: Page,
  operationName: string,
  response: unknown
) {
  await page.route('**/graphql', async (route, request) => {
    const postData = request.postDataJSON();

    if (postData?.operationName === operationName) {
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

// Helper to mock GraphQL errors
async function mockGraphQLError(
  page: Page,
  operationName: string,
  errors: { message: string; extensions?: unknown }[]
) {
  await page.route('**/graphql', async (route, request) => {
    const postData = request.postDataJSON();

    if (postData?.operationName === operationName) {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ data: null, errors }),
      });
    } else {
      await route.continue();
    }
  });
}

test.describe('GraphQL Mocking', () => {
  test('should display user data', async ({ page }) => {
    await mockGraphQL(page, 'GetUser', {
      user: {
        id: '1',
        name: 'John Doe',
        email: 'john@example.com',
      },
    });

    await page.goto('/profile');
    await expect(page.locator('[data-testid="user-name"]')).toHaveText('John Doe');
  });

  test('should handle GraphQL errors', async ({ page }) => {
    await mockGraphQLError(page, 'GetUser', [
      { message: 'User not found', extensions: { code: 'NOT_FOUND' } },
    ]);

    await page.goto('/profile');
    await expect(page.locator('[data-testid="error-message"]')).toBeVisible();
  });
});
`;

// ============================================
// 4. Mock Scenarios
// ============================================

interface MockScenario {
  name: string;
  description: string;
  setup: () => unknown;
}

const MOCK_SCENARIOS: MockScenario[] = [
  {
    name: 'Empty List',
    description: 'Returns empty array for list queries',
    setup: () => ({ users: [] }),
  },
  {
    name: 'Single Item',
    description: 'Returns single item',
    setup: () => {
      const factory = new MockDataFactory();
      return { user: factory.generateUser() };
    },
  },
  {
    name: 'Paginated List',
    description: 'Returns paginated results',
    setup: () => {
      const factory = new MockDataFactory();
      return {
        users: {
          edges: factory.generateUsers(10).map(u => ({ node: u })),
          pageInfo: {
            hasNextPage: true,
            endCursor: 'cursor123',
          },
        },
      };
    },
  },
  {
    name: 'Network Error',
    description: 'Simulates network failure',
    setup: () => {
      throw new Error('Network error');
    },
  },
  {
    name: 'Slow Response',
    description: 'Simulates slow API response',
    setup: () => {
      // Would add delay in actual implementation
      const factory = new MockDataFactory();
      return { user: factory.generateUser() };
    },
  },
];

// ============================================
// 5. Example Usage
// ============================================

function exampleGraphQLMocking(): void {
  console.log('='.repeat(60));
  console.log('🎭 GRAPHQL MOCKING');
  console.log('='.repeat(60));

  // 1. Mock server
  console.log('\n1️⃣ Mock Server Setup:\n');
  const mockServer = new GraphQLMockServer({
    schema: 'type Query { user(id: ID!): User }',
    resolvers: [
      {
        typeName: 'Query',
        fieldName: 'user',
        resolver: (args) => ({ id: args.id, name: 'Mock User' }),
      },
    ],
    delay: 100,
  });
  console.log('   Mock server created with 100ms delay');

  // 2. Data factory
  console.log('\n2️⃣ Mock Data Generation:\n');
  const factory = new MockDataFactory();
  const mockUser = factory.generateUser();
  console.log(`   Generated user: ${mockUser.name}`);
  console.log(`   Email: ${mockUser.email}`);

  // 3. Mock scenarios
  console.log('\n3️⃣ Mock Scenarios:\n');
  MOCK_SCENARIOS.forEach(s => {
    console.log(`   ${s.name}: ${s.description}`);
  });

  // 4. Playwright integration
  console.log('\n4️⃣ Playwright Integration:\n');
  console.log('   - mockGraphQL(page, operationName, response)');
  console.log('   - mockGraphQLError(page, operationName, errors)');
  console.log('   - Route interception for /graphql endpoint');

  // 5. Execute mock query
  console.log('\n5️⃣ Mock Query Execution:\n');
  mockServer.query('query GetUser { user(id: "1") { name } }').then(result => {
    console.log(`   Result: ${JSON.stringify(result)}`);
  });
}

// Run example
exampleGraphQLMocking();

/**
 * EXERCISE:
 * 1. Set up a GraphQL mock server
 * 2. Create custom resolvers
 * 3. Generate realistic mock data
 * 4. Test error scenarios
 * 5. Integrate with Playwright tests
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: When should I use mocking vs real API?
 * A1: Use mocking for unit/component tests and
 *     edge cases. Use real API for E2E tests
 *     and integration verification.
 *
 * Q2: How do I keep mocks in sync with schema?
 * A2: Generate mocks from schema using tools
 *     like graphql-codegen. Validate mocks
 *     against schema in CI.
 */

/**
 * LEARNING:
 * - Mock GraphQL for isolated testing
 * - Generate realistic test data
 * - Test error scenarios
 * - Integrate with Playwright
 *
 * ONE LINER:
 * "Good mocks make tests fast, reliable, and comprehensive."
 */

export { GraphQLMockServer, MockDataFactory, MOCK_SCENARIOS };
