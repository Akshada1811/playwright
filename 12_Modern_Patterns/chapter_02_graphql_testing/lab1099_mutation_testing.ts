/**
 * Lab 1099: GraphQL Mutation Testing
 *
 * CONCEPT:
 * GraphQL mutations modify server-side data (create, update, delete).
 * Testing mutations requires verifying input validation, side effects,
 * error handling, and response structure.
 *
 * BULLET POINTS:
 * - Mutations: Operations that modify data
 * - Input validation: Test required fields, types, constraints
 * - Side effects: Verify database changes, events triggered
 * - Error handling: Test validation errors, auth errors
 * - Optimistic updates: Test client-side cache updates
 *
 * EXAMPLES:
 * - Create user mutation
 * - Update profile mutation
 * - Delete item mutation
 */

import { test, expect, APIRequestContext } from '@playwright/test';

// ============================================
// 1. GraphQL Mutation Types
// ============================================

interface MutationResult<T> {
  data?: T;
  errors?: GraphQLError[];
}

interface GraphQLError {
  message: string;
  path?: string[];
  extensions?: {
    code: string;
    field?: string;
  };
}

interface CreateUserInput {
  email: string;
  name: string;
  password: string;
}

interface UpdateUserInput {
  id: string;
  name?: string;
  email?: string;
}

interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

// ============================================
// 2. GraphQL Mutation Client
// ============================================

class GraphQLMutationClient {
  private endpoint: string;
  private request: APIRequestContext;
  private authToken?: string;

  constructor(request: APIRequestContext, endpoint: string) {
    this.request = request;
    this.endpoint = endpoint;
  }

  setAuthToken(token: string): void {
    this.authToken = token;
  }

  async mutate<T>(
    mutation: string,
    variables?: Record<string, any>
  ): Promise<MutationResult<T>> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (this.authToken) {
      headers['Authorization'] = `Bearer ${this.authToken}`;
    }

    const response = await this.request.post(this.endpoint, {
      headers,
      data: {
        query: mutation,
        variables,
      },
    });

    return response.json();
  }
}

// ============================================
// 3. Common Mutations
// ============================================

const MUTATIONS = {
  CREATE_USER: `
    mutation CreateUser($input: CreateUserInput!) {
      createUser(input: $input) {
        id
        email
        name
        createdAt
      }
    }
  `,

  UPDATE_USER: `
    mutation UpdateUser($input: UpdateUserInput!) {
      updateUser(input: $input) {
        id
        email
        name
        updatedAt
      }
    }
  `,

  DELETE_USER: `
    mutation DeleteUser($id: ID!) {
      deleteUser(id: $id) {
        success
        message
      }
    }
  `,

  LOGIN: `
    mutation Login($email: String!, $password: String!) {
      login(email: $email, password: $password) {
        token
        user {
          id
          email
          name
        }
      }
    }
  `,
};

// ============================================
// 4. Mutation Test Helper
// ============================================

class MutationTestHelper {
  private client: GraphQLMutationClient;

  constructor(client: GraphQLMutationClient) {
    this.client = client;
  }

  // Test successful mutation
  async testSuccessfulMutation<T>(
    mutation: string,
    variables: Record<string, any>,
    expectedFields: string[]
  ): Promise<T> {
    const result = await this.client.mutate<T>(mutation, variables);

    // Should not have errors
    expect(result.errors).toBeUndefined();

    // Should have data
    expect(result.data).toBeDefined();

    // Check expected fields exist
    const data = result.data as Record<string, any>;
    const mutationName = Object.keys(data)[0];
    const mutationResult = data[mutationName];

    for (const field of expectedFields) {
      expect(mutationResult).toHaveProperty(field);
    }

    return result.data!;
  }

  // Test validation error
  async testValidationError(
    mutation: string,
    variables: Record<string, any>,
    expectedErrorCode: string
  ): Promise<void> {
    const result = await this.client.mutate(mutation, variables);

    expect(result.errors).toBeDefined();
    expect(result.errors!.length).toBeGreaterThan(0);

    const hasExpectedError = result.errors!.some(
      error => error.extensions?.code === expectedErrorCode
    );
    expect(hasExpectedError).toBe(true);
  }

  // Test unauthorized access
  async testUnauthorized(
    mutation: string,
    variables: Record<string, any>
  ): Promise<void> {
    const result = await this.client.mutate(mutation, variables);

    expect(result.errors).toBeDefined();

    const hasAuthError = result.errors!.some(
      error =>
        error.extensions?.code === 'UNAUTHENTICATED' ||
        error.extensions?.code === 'UNAUTHORIZED'
    );
    expect(hasAuthError).toBe(true);
  }
}

// ============================================
// 5. Playwright Tests
// ============================================

test.describe('GraphQL Mutation Tests', () => {
  let client: GraphQLMutationClient;
  let helper: MutationTestHelper;

  test.beforeEach(async ({ request }) => {
    client = new GraphQLMutationClient(request, 'https://api.example.com/graphql');
    helper = new MutationTestHelper(client);
  });

  test.describe('Create User Mutation', () => {
    test('should create user with valid input', async () => {
      const input: CreateUserInput = {
        email: `test-${Date.now()}@example.com`,
        name: 'Test User',
        password: 'SecurePass123!',
      };

      const result = await helper.testSuccessfulMutation<{ createUser: User }>(
        MUTATIONS.CREATE_USER,
        { input },
        ['id', 'email', 'name', 'createdAt']
      );

      expect(result.createUser.email).toBe(input.email);
      expect(result.createUser.name).toBe(input.name);
    });

    test('should fail with invalid email', async () => {
      const input = {
        email: 'invalid-email',
        name: 'Test User',
        password: 'SecurePass123!',
      };

      await helper.testValidationError(
        MUTATIONS.CREATE_USER,
        { input },
        'VALIDATION_ERROR'
      );
    });

    test('should fail with weak password', async () => {
      const input = {
        email: 'test@example.com',
        name: 'Test User',
        password: '123', // Too weak
      };

      await helper.testValidationError(
        MUTATIONS.CREATE_USER,
        { input },
        'VALIDATION_ERROR'
      );
    });

    test('should fail with duplicate email', async () => {
      const input = {
        email: 'existing@example.com',
        name: 'Test User',
        password: 'SecurePass123!',
      };

      // First creation should succeed
      await client.mutate(MUTATIONS.CREATE_USER, { input });

      // Second creation should fail
      const result = await client.mutate(MUTATIONS.CREATE_USER, { input });

      expect(result.errors).toBeDefined();
      expect(result.errors![0].extensions?.code).toBe('DUPLICATE_ERROR');
    });
  });

  test.describe('Update User Mutation', () => {
    test('should update user when authenticated', async () => {
      // Login first
      const loginResult = await client.mutate<{ login: { token: string } }>(
        MUTATIONS.LOGIN,
        { email: 'user@example.com', password: 'password123' }
      );

      client.setAuthToken(loginResult.data!.login.token);

      // Update user
      const input: UpdateUserInput = {
        id: '123',
        name: 'Updated Name',
      };

      const result = await helper.testSuccessfulMutation(
        MUTATIONS.UPDATE_USER,
        { input },
        ['id', 'name', 'updatedAt']
      );

      expect(result).toBeDefined();
    });

    test('should fail when not authenticated', async () => {
      const input: UpdateUserInput = {
        id: '123',
        name: 'Updated Name',
      };

      await helper.testUnauthorized(MUTATIONS.UPDATE_USER, { input });
    });
  });

  test.describe('Delete User Mutation', () => {
    test('should delete user and return success', async () => {
      // Setup auth
      client.setAuthToken('valid-token');

      const result = await client.mutate<{
        deleteUser: { success: boolean; message: string };
      }>(MUTATIONS.DELETE_USER, { id: '123' });

      expect(result.data?.deleteUser.success).toBe(true);
    });

    test('should fail for non-existent user', async () => {
      client.setAuthToken('valid-token');

      const result = await client.mutate(MUTATIONS.DELETE_USER, {
        id: 'non-existent-id',
      });

      expect(result.errors).toBeDefined();
      expect(result.errors![0].extensions?.code).toBe('NOT_FOUND');
    });
  });
});

/**
 * EXERCISE:
 * 1. Test all CRUD mutations for your API
 * 2. Test input validation for all fields
 * 3. Test authorization for protected mutations
 * 4. Test optimistic updates in the UI
 * 5. Test mutation side effects (emails, events)
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you test mutation side effects?
 * A1: Mock external services (email, events), verify they're
 *     called with correct data. Use database queries to verify
 *     data changes.
 *
 * Q2: How do you test optimistic updates?
 * A2: Verify UI updates immediately, then verify final state
 *     matches server response. Test rollback on error.
 */

/**
 * LEARNING:
 * - Mutations modify data - test all CRUD operations
 * - Always test input validation and error cases
 * - Test authentication and authorization
 * - Verify side effects (database, events, emails)
 *
 * ONE LINER:
 * "GraphQL mutations: Test the write path as thoroughly as the read path."
 */

export { GraphQLMutationClient, MutationTestHelper, MUTATIONS };
