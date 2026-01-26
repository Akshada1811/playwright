/**
 * Lab 1098: GraphQL Query Testing
 *
 * CONCEPT:
 * GraphQL query testing verifies that queries return expected data,
 * handle variables correctly, and respect field selections. Unlike REST,
 * GraphQL allows clients to request exactly the fields they need.
 *
 * BULLET POINTS:
 * - Query structure: Test field selection and nesting
 * - Variables: Test parameterized queries
 * - Aliases: Test field renaming
 * - Fragments: Test reusable field selections
 * - Directives: Test @include, @skip conditionals
 *
 * EXAMPLES:
 * - Test user query with specific fields
 * - Test nested queries (user → posts → comments)
 * - Test query with variables and aliases
 */

import { test, expect, APIRequestContext } from '@playwright/test';

// ============================================
// 1. GraphQL Query Basics
// ============================================

/*
GraphQL Query Structure:
┌─────────────────────────────────────────────────────────┐
│ query GetUser($id: ID!) {    # Operation name + vars    │
│   user(id: $id) {            # Field with argument      │
│     id                       # Scalar field             │
│     name                     # Scalar field             │
│     posts {                  # Nested object            │
│       title                  # Nested scalar            │
│     }                                                   │
│   }                                                     │
│ }                                                       │
└─────────────────────────────────────────────────────────┘

Variables: { "id": "1" }
*/

interface GraphQLResponse<T = any> {
  data?: T;
  errors?: Array<{
    message: string;
    locations?: Array<{ line: number; column: number }>;
    path?: string[];
    extensions?: Record<string, any>;
  }>;
}

// ============================================
// 2. GraphQL Test Client
// ============================================

class GraphQLTestClient {
  private endpoint: string;
  private request: APIRequestContext;
  private defaultHeaders: Record<string, string> = {};

  constructor(request: APIRequestContext, endpoint: string) {
    this.request = request;
    this.endpoint = endpoint;
  }

  setHeader(name: string, value: string): this {
    this.defaultHeaders[name] = value;
    return this;
  }

  setAuthToken(token: string): this {
    this.defaultHeaders['Authorization'] = `Bearer ${token}`;
    return this;
  }

  async query<T = any>(
    query: string,
    variables?: Record<string, any>,
    operationName?: string
  ): Promise<GraphQLResponse<T>> {
    const response = await this.request.post(this.endpoint, {
      headers: {
        'Content-Type': 'application/json',
        ...this.defaultHeaders,
      },
      data: {
        query,
        variables,
        operationName,
      },
    });

    return response.json();
  }

  // Helper for simple queries
  async queryField<T = any>(
    fieldName: string,
    args: Record<string, any>,
    fields: string
  ): Promise<GraphQLResponse<T>> {
    const argsString = Object.entries(args)
      .map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
      .join(', ');

    const query = `
      query {
        ${fieldName}(${argsString}) {
          ${fields}
        }
      }
    `;

    return this.query(query);
  }
}

// ============================================
// 3. Query Test Helpers
// ============================================

class GraphQLQueryTester {
  private client: GraphQLTestClient;

  constructor(client: GraphQLTestClient) {
    this.client = client;
  }

  // Test that query returns expected fields
  async testQueryFields(
    query: string,
    variables: Record<string, any>,
    expectedFields: string[]
  ): Promise<{ passed: boolean; missingFields: string[] }> {
    const response = await this.client.query(query, variables);

    if (response.errors) {
      return { passed: false, missingFields: ['Query returned errors'] };
    }

    const data = response.data;
    const missingFields: string[] = [];

    for (const field of expectedFields) {
      if (!this.hasField(data, field)) {
        missingFields.push(field);
      }
    }

    return {
      passed: missingFields.length === 0,
      missingFields,
    };
  }

  // Test query with different variable values
  async testQueryVariables(
    query: string,
    testCases: Array<{
      variables: Record<string, any>;
      expectedResult: any;
    }>
  ): Promise<Array<{ passed: boolean; variables: any; actual: any }>> {
    const results = [];

    for (const testCase of testCases) {
      const response = await this.client.query(query, testCase.variables);
      const passed = this.deepEqual(response.data, testCase.expectedResult);

      results.push({
        passed,
        variables: testCase.variables,
        actual: response.data,
      });
    }

    return results;
  }

  // Test query performance
  async testQueryPerformance(
    query: string,
    variables: Record<string, any>,
    maxDurationMs: number
  ): Promise<{ passed: boolean; duration: number }> {
    const start = Date.now();
    await this.client.query(query, variables);
    const duration = Date.now() - start;

    return {
      passed: duration <= maxDurationMs,
      duration,
    };
  }

  // Test query depth limit
  async testQueryDepth(
    deepQuery: string,
    expectedError: boolean
  ): Promise<{ passed: boolean; hasDepthError: boolean }> {
    const response = await this.client.query(deepQuery);
    const hasDepthError = response.errors?.some(e =>
      e.message.toLowerCase().includes('depth')
    ) || false;

    return {
      passed: hasDepthError === expectedError,
      hasDepthError,
    };
  }

  private hasField(obj: any, path: string): boolean {
    const parts = path.split('.');
    let current = obj;

    for (const part of parts) {
      if (current === null || current === undefined) return false;
      current = current[part];
    }

    return current !== undefined;
  }

  private deepEqual(a: any, b: any): boolean {
    return JSON.stringify(a) === JSON.stringify(b);
  }
}

// ============================================
// 4. Example Queries
// ============================================

const EXAMPLE_QUERIES = {
  // Simple query
  getUser: `
    query GetUser($id: ID!) {
      user(id: $id) {
        id
        name
        email
      }
    }
  `,

  // Query with nested fields
  getUserWithPosts: `
    query GetUserWithPosts($id: ID!) {
      user(id: $id) {
        id
        name
        posts {
          id
          title
          comments {
            id
            text
          }
        }
      }
    }
  `,

  // Query with aliases
  compareUsers: `
    query CompareUsers($id1: ID!, $id2: ID!) {
      firstUser: user(id: $id1) {
        id
        name
      }
      secondUser: user(id: $id2) {
        id
        name
      }
    }
  `,

  // Query with fragment
  getUsersWithFragment: `
    fragment UserFields on User {
      id
      name
      email
    }

    query GetUsers {
      users {
        ...UserFields
      }
    }
  `,

  // Query with directive
  getUserConditional: `
    query GetUser($id: ID!, $includePosts: Boolean!) {
      user(id: $id) {
        id
        name
        posts @include(if: $includePosts) {
          title
        }
      }
    }
  `,
};

// ============================================
// 5. Playwright GraphQL Tests
// ============================================

test.describe('GraphQL Query Tests', () => {
  let client: GraphQLTestClient;
  let tester: GraphQLQueryTester;

  test.beforeEach(async ({ request }) => {
    client = new GraphQLTestClient(request, 'https://api.example.com/graphql');
    tester = new GraphQLQueryTester(client);
  });

  test('should return user with requested fields', async () => {
    const result = await tester.testQueryFields(
      EXAMPLE_QUERIES.getUser,
      { id: '1' },
      ['user.id', 'user.name', 'user.email']
    );

    expect(result.passed).toBe(true);
    expect(result.missingFields).toHaveLength(0);
  });

  test('should handle nested queries', async () => {
    const response = await client.query(EXAMPLE_QUERIES.getUserWithPosts, {
      id: '1',
    });

    expect(response.errors).toBeUndefined();
    expect(response.data?.user?.posts).toBeDefined();
  });

  test('should support aliases', async () => {
    const response = await client.query(EXAMPLE_QUERIES.compareUsers, {
      id1: '1',
      id2: '2',
    });

    expect(response.data?.firstUser).toBeDefined();
    expect(response.data?.secondUser).toBeDefined();
  });

  test('should respect @include directive', async () => {
    // With posts
    const withPosts = await client.query(EXAMPLE_QUERIES.getUserConditional, {
      id: '1',
      includePosts: true,
    });
    expect(withPosts.data?.user?.posts).toBeDefined();

    // Without posts
    const withoutPosts = await client.query(EXAMPLE_QUERIES.getUserConditional, {
      id: '1',
      includePosts: false,
    });
    expect(withoutPosts.data?.user?.posts).toBeUndefined();
  });

  test('should complete within performance threshold', async () => {
    const result = await tester.testQueryPerformance(
      EXAMPLE_QUERIES.getUser,
      { id: '1' },
      500 // 500ms max
    );

    expect(result.passed).toBe(true);
  });
});

/**
 * EXERCISE:
 * 1. Write tests for your GraphQL queries
 * 2. Test query variables with edge cases
 * 3. Verify nested query responses
 * 4. Test query complexity limits
 * 5. Measure and optimize query performance
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you test GraphQL query errors?
 * A1: Check response.errors array for error messages.
 *     Test with invalid variables, missing required fields,
 *     and unauthorized access.
 *
 * Q2: What's the difference between query and mutation testing?
 * A2: Queries are read-only and idempotent - safe to repeat.
 *     Mutations change data and need setup/teardown.
 *     Test mutations for side effects.
 */

/**
 * LEARNING:
 * - GraphQL queries request specific fields
 * - Variables make queries reusable
 * - Aliases allow multiple calls to same field
 * - Directives control field inclusion conditionally
 *
 * ONE LINER:
 * "GraphQL query testing: Verify you get exactly what you ask for."
 */

export { GraphQLTestClient, GraphQLQueryTester, EXAMPLE_QUERIES };
