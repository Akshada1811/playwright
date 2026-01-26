/**
 * Lab 1104: GraphQL Error Handling Testing
 *
 * CONCEPT:
 * GraphQL has unique error handling patterns - partial data with errors,
 * error extensions, and null propagation. Learn to test error scenarios,
 * validate error formats, and ensure proper client-side error handling.
 *
 * BULLET POINTS:
 * - GraphQL error structure
 * - Error codes and extensions
 * - Partial data responses
 * - Null propagation
 * - Client error handling
 *
 * EXAMPLES:
 * - Error types
 * - Test scenarios
 * - Error assertions
 */

// ============================================
// 1. GraphQL Error Structure
// ============================================

interface GraphQLError {
  message: string;
  locations?: { line: number; column: number }[];
  path?: (string | number)[];
  extensions?: {
    code: string;
    [key: string]: unknown;
  };
}

interface GraphQLResponse<T = unknown> {
  data: T | null;
  errors?: GraphQLError[];
}

const ERROR_CODES = {
  UNAUTHENTICATED: 'User must be logged in',
  FORBIDDEN: 'User does not have permission',
  NOT_FOUND: 'Resource not found',
  BAD_USER_INPUT: 'Invalid input provided',
  INTERNAL_SERVER_ERROR: 'An unexpected error occurred',
  GRAPHQL_VALIDATION_FAILED: 'Query validation failed',
  GRAPHQL_PARSE_FAILED: 'Query parsing failed',
};

// ============================================
// 2. Error Response Builder
// ============================================

class GraphQLErrorBuilder {
  private error: GraphQLError;

  constructor(message: string) {
    this.error = { message };
  }

  withCode(code: keyof typeof ERROR_CODES): this {
    this.error.extensions = {
      ...this.error.extensions,
      code,
    };
    return this;
  }

  withPath(path: (string | number)[]): this {
    this.error.path = path;
    return this;
  }

  withLocation(line: number, column: number): this {
    this.error.locations = [{ line, column }];
    return this;
  }

  withExtension(key: string, value: unknown): this {
    this.error.extensions = {
      ...this.error.extensions,
      [key]: value,
    };
    return this;
  }

  build(): GraphQLError {
    return this.error;
  }
}

// ============================================
// 3. Error Test Scenarios
// ============================================

interface ErrorTestScenario {
  name: string;
  description: string;
  query: string;
  expectedError: Partial<GraphQLError>;
  hasPartialData: boolean;
}

const ERROR_TEST_SCENARIOS: ErrorTestScenario[] = [
  {
    name: 'Authentication Error',
    description: 'Query without valid token',
    query: '{ me { name email } }',
    expectedError: {
      message: 'Not authenticated',
      extensions: { code: 'UNAUTHENTICATED' },
    },
    hasPartialData: false,
  },
  {
    name: 'Not Found Error',
    description: 'Query for non-existent resource',
    query: '{ user(id: "999") { name } }',
    expectedError: {
      message: 'User not found',
      extensions: { code: 'NOT_FOUND' },
      path: ['user'],
    },
    hasPartialData: false,
  },
  {
    name: 'Validation Error',
    description: 'Invalid input data',
    query: 'mutation { createUser(input: { email: "invalid" }) { id } }',
    expectedError: {
      message: 'Invalid email format',
      extensions: { code: 'BAD_USER_INPUT' },
    },
    hasPartialData: false,
  },
  {
    name: 'Partial Data Error',
    description: 'Some fields fail, others succeed',
    query: '{ users { name secretField } }',
    expectedError: {
      path: ['users', 0, 'secretField'],
      extensions: { code: 'FORBIDDEN' },
    },
    hasPartialData: true,
  },
];

// ============================================
// 4. Error Assertion Helpers
// ============================================

class GraphQLErrorAssertions {
  static hasError(response: GraphQLResponse): boolean {
    return !!response.errors && response.errors.length > 0;
  }

  static hasErrorCode(response: GraphQLResponse, code: string): boolean {
    return response.errors?.some(e => e.extensions?.code === code) ?? false;
  }

  static hasErrorAtPath(response: GraphQLResponse, path: (string | number)[]): boolean {
    return response.errors?.some(e => {
      if (!e.path) return false;
      return path.every((p, i) => e.path![i] === p);
    }) ?? false;
  }

  static hasPartialData(response: GraphQLResponse): boolean {
    return response.data !== null && this.hasError(response);
  }

  static getErrorMessages(response: GraphQLResponse): string[] {
    return response.errors?.map(e => e.message) ?? [];
  }

  static assertNoErrors(response: GraphQLResponse): void {
    if (this.hasError(response)) {
      const messages = this.getErrorMessages(response);
      throw new Error(`Expected no errors but got: ${messages.join(', ')}`);
    }
  }
}

// ============================================
// 5. Playwright Error Testing
// ============================================

const PLAYWRIGHT_ERROR_TESTS = `
import { test, expect, Page } from '@playwright/test';

async function executeGraphQL(page: Page, query: string, variables?: object) {
  return page.evaluate(
    async ({ query, variables }) => {
      const response = await fetch('/graphql', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, variables }),
      });
      return response.json();
    },
    { query, variables }
  );
}

test.describe('GraphQL Error Handling', () => {
  test('should return UNAUTHENTICATED for protected queries', async ({ page }) => {
    await page.goto('/');

    const response = await executeGraphQL(page, '{ me { name } }');

    expect(response.errors).toBeDefined();
    expect(response.errors[0].extensions.code).toBe('UNAUTHENTICATED');
    expect(response.data).toBeNull();
  });

  test('should return NOT_FOUND for missing resources', async ({ page }) => {
    await page.goto('/');

    const response = await executeGraphQL(
      page,
      '{ user(id: "nonexistent") { name } }'
    );

    expect(response.errors).toBeDefined();
    expect(response.errors[0].extensions.code).toBe('NOT_FOUND');
    expect(response.errors[0].path).toEqual(['user']);
  });

  test('should return partial data with errors', async ({ page }) => {
    await page.goto('/');

    const response = await executeGraphQL(
      page,
      '{ users { name restrictedField } }'
    );

    // Has both data and errors
    expect(response.data).not.toBeNull();
    expect(response.errors).toBeDefined();
    expect(response.data.users).toHaveLength(2);
  });

  test('should display user-friendly error messages', async ({ page }) => {
    await page.goto('/profile');

    // Trigger an error
    await page.click('[data-testid="delete-account"]');

    // Check error is displayed properly
    await expect(page.locator('[data-testid="error-toast"]')).toBeVisible();
    await expect(page.locator('[data-testid="error-toast"]')).not.toContainText('INTERNAL_SERVER_ERROR');
  });
});
`;

// ============================================
// 6. Example Usage
// ============================================

function exampleGraphQLErrorHandling(): void {
  console.log('='.repeat(60));
  console.log('❌ GRAPHQL ERROR HANDLING');
  console.log('='.repeat(60));

  // 1. Error codes
  console.log('\n1️⃣ Standard Error Codes:\n');
  Object.entries(ERROR_CODES).slice(0, 4).forEach(([code, desc]) => {
    console.log(`   ${code}: ${desc}`);
  });

  // 2. Build error
  console.log('\n2️⃣ Error Builder:\n');
  const error = new GraphQLErrorBuilder('User not found')
    .withCode('NOT_FOUND')
    .withPath(['user'])
    .withExtension('userId', '123')
    .build();
  console.log(`   Message: ${error.message}`);
  console.log(`   Code: ${error.extensions?.code}`);
  console.log(`   Path: ${error.path?.join('.')}`);

  // 3. Test scenarios
  console.log('\n3️⃣ Error Test Scenarios:\n');
  ERROR_TEST_SCENARIOS.forEach(s => {
    console.log(`   ${s.name}: ${s.description}`);
  });

  // 4. Assertions
  console.log('\n4️⃣ Error Assertions:\n');
  const response: GraphQLResponse = {
    data: null,
    errors: [error],
  };
  console.log(`   Has error: ${GraphQLErrorAssertions.hasError(response)}`);
  console.log(`   Has NOT_FOUND: ${GraphQLErrorAssertions.hasErrorCode(response, 'NOT_FOUND')}`);
  console.log(`   Has partial data: ${GraphQLErrorAssertions.hasPartialData(response)}`);

  // 5. Error messages
  console.log('\n5️⃣ Error Messages:\n');
  const messages = GraphQLErrorAssertions.getErrorMessages(response);
  messages.forEach(m => console.log(`   - ${m}`));
}

// Run example
exampleGraphQLErrorHandling();

/**
 * EXERCISE:
 * 1. Test authentication errors
 * 2. Test validation errors
 * 3. Test partial data responses
 * 4. Verify error codes
 * 5. Test client error display
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: Why does GraphQL return 200 for errors?
 * A1: GraphQL can return partial data with errors.
 *     HTTP 200 indicates the request was processed.
 *     Check the errors array for actual errors.
 *
 * Q2: How should clients handle partial data?
 * A2: Display available data and show errors for
 *     failed fields. Use error boundaries in React.
 *     Log errors for debugging.
 */

/**
 * LEARNING:
 * - GraphQL errors have specific structure
 * - Use error codes for categorization
 * - Handle partial data responses
 * - Test all error scenarios
 *
 * ONE LINER:
 * "GraphQL errors are data too - handle them gracefully."
 */

export { GraphQLErrorBuilder, GraphQLErrorAssertions, ERROR_TEST_SCENARIOS, ERROR_CODES };
