/**
 * Lab 1091: Provider Verification in Contract Testing
 *
 * CONCEPT:
 * Provider verification ensures the API provider can fulfill all contracts
 * defined by its consumers. The provider replays consumer expectations
 * against its real implementation.
 *
 * BULLET POINTS:
 * - Provider fetches contracts from Pact Broker
 * - Each interaction is replayed against real provider
 * - Provider states set up test data for specific scenarios
 * - Verification results are published back to broker
 * - Failed verification blocks deployment
 *
 * EXAMPLES:
 * - User service verifies it can return user data as expected
 * - Payment service verifies transaction responses match contracts
 */

// ============================================
// 1. Provider Verification Concepts
// ============================================

/*
Provider Verification Flow:
┌─────────────────────────────────────────────────────────┐
│ 1. Provider fetches contracts from Pact Broker          │
│ 2. For each interaction:                                │
│    a. Set up provider state (test data)                 │
│    b. Make request to real provider                     │
│    c. Compare response to expected contract             │
│ 3. Publish verification results to broker               │
│ 4. Deployment allowed only if all verifications pass    │
└─────────────────────────────────────────────────────────┘

Provider States:
- "user with ID 1 exists" → Create user in test DB
- "no users exist" → Clear users table
- "user is authenticated" → Set up auth token
*/

interface ProviderState {
  name: string;
  setup: () => Promise<void>;
  teardown?: () => Promise<void>;
}

interface VerificationResult {
  interaction: string;
  passed: boolean;
  expected: any;
  actual: any;
  diff?: string[];
}

interface Contract {
  consumer: { name: string };
  provider: { name: string };
  interactions: Array<{
    description: string;
    providerState?: string;
    request: any;
    response: any;
  }>;
}

// ============================================
// 2. Provider Verifier
// ============================================

class ProviderVerifier {
  private providerBaseUrl: string;
  private providerStates: Map<string, ProviderState> = new Map();
  private results: VerificationResult[] = [];

  constructor(providerBaseUrl: string) {
    this.providerBaseUrl = providerBaseUrl;
  }

  // Register a provider state handler
  registerState(state: ProviderState): this {
    this.providerStates.set(state.name, state);
    return this;
  }

  // Verify a contract
  async verifyContract(contract: Contract): Promise<{
    success: boolean;
    results: VerificationResult[];
  }> {
    console.log(`\n🔍 Verifying contract with ${contract.consumer.name}`);
    this.results = [];

    for (const interaction of contract.interactions) {
      console.log(`\n  Testing: ${interaction.description}`);

      // Set up provider state if specified
      if (interaction.providerState) {
        await this.setupState(interaction.providerState);
      }

      // Make request to provider
      const result = await this.verifyInteraction(interaction);
      this.results.push(result);

      // Teardown state
      if (interaction.providerState) {
        await this.teardownState(interaction.providerState);
      }

      console.log(`  ${result.passed ? '✅' : '❌'} ${interaction.description}`);
    }

    return {
      success: this.results.every(r => r.passed),
      results: this.results,
    };
  }

  private async setupState(stateName: string): Promise<void> {
    const state = this.providerStates.get(stateName);
    if (state) {
      console.log(`    Setting up state: "${stateName}"`);
      await state.setup();
    } else {
      console.warn(`    ⚠️ No handler for state: "${stateName}"`);
    }
  }

  private async teardownState(stateName: string): Promise<void> {
    const state = this.providerStates.get(stateName);
    if (state?.teardown) {
      await state.teardown();
    }
  }

  private async verifyInteraction(interaction: any): Promise<VerificationResult> {
    try {
      const response = await fetch(
        `${this.providerBaseUrl}${interaction.request.path}`,
        {
          method: interaction.request.method,
          headers: interaction.request.headers,
          body: interaction.request.body
            ? JSON.stringify(interaction.request.body)
            : undefined,
        }
      );

      const actualBody = await response.json();
      const actualStatus = response.status;

      // Compare status
      const statusMatch = actualStatus === interaction.response.status;

      // Compare body (with matcher support)
      const bodyMatch = this.matchBody(
        actualBody,
        interaction.response.body
      );

      const diff: string[] = [];
      if (!statusMatch) {
        diff.push(`Status: expected ${interaction.response.status}, got ${actualStatus}`);
      }
      if (!bodyMatch.matches) {
        diff.push(...bodyMatch.differences);
      }

      return {
        interaction: interaction.description,
        passed: statusMatch && bodyMatch.matches,
        expected: interaction.response,
        actual: { status: actualStatus, body: actualBody },
        diff: diff.length > 0 ? diff : undefined,
      };
    } catch (error: any) {
      return {
        interaction: interaction.description,
        passed: false,
        expected: interaction.response,
        actual: { error: error.message },
        diff: [`Error: ${error.message}`],
      };
    }
  }

  private matchBody(
    actual: any,
    expected: any,
    path: string = ''
  ): { matches: boolean; differences: string[] } {
    const differences: string[] = [];

    // Handle Pact matchers
    if (expected && expected['pact:matcher:type']) {
      return this.matchWithMatcher(actual, expected, path);
    }

    // Handle arrays
    if (Array.isArray(expected)) {
      if (!Array.isArray(actual)) {
        return { matches: false, differences: [`${path}: expected array, got ${typeof actual}`] };
      }
      // For simplicity, just check first element type matches
      if (expected.length > 0 && actual.length > 0) {
        return this.matchBody(actual[0], expected[0], `${path}[0]`);
      }
      return { matches: true, differences: [] };
    }

    // Handle objects
    if (typeof expected === 'object' && expected !== null) {
      if (typeof actual !== 'object' || actual === null) {
        return { matches: false, differences: [`${path}: expected object, got ${typeof actual}`] };
      }

      for (const key of Object.keys(expected)) {
        const result = this.matchBody(
          actual[key],
          expected[key],
          path ? `${path}.${key}` : key
        );
        if (!result.matches) {
          differences.push(...result.differences);
        }
      }

      return { matches: differences.length === 0, differences };
    }

    // Handle primitives
    if (actual !== expected) {
      return {
        matches: false,
        differences: [`${path}: expected "${expected}", got "${actual}"`],
      };
    }

    return { matches: true, differences: [] };
  }

  private matchWithMatcher(
    actual: any,
    matcher: any,
    path: string
  ): { matches: boolean; differences: string[] } {
    const type = matcher['pact:matcher:type'];

    switch (type) {
      case 'type':
        const expectedType = typeof matcher.value;
        const actualType = typeof actual;
        if (expectedType !== actualType) {
          return {
            matches: false,
            differences: [`${path}: expected type ${expectedType}, got ${actualType}`],
          };
        }
        return { matches: true, differences: [] };

      case 'regex':
        const regex = new RegExp(matcher.regex);
        if (!regex.test(actual)) {
          return {
            matches: false,
            differences: [`${path}: "${actual}" doesn't match pattern ${matcher.regex}`],
          };
        }
        return { matches: true, differences: [] };

      case 'integer':
        if (!Number.isInteger(actual)) {
          return {
            matches: false,
            differences: [`${path}: expected integer, got ${actual}`],
          };
        }
        return { matches: true, differences: [] };

      default:
        return { matches: true, differences: [] };
    }
  }
}

// ============================================
// 3. Example: User Service Provider Verification
// ============================================

async function verifyUserServiceProvider() {
  const verifier = new ProviderVerifier('http://localhost:3000');

  // Register provider states
  verifier
    .registerState({
      name: 'user with ID 1 exists',
      setup: async () => {
        // In real app: Insert user into test database
        console.log('    → Creating test user with ID 1');
      },
      teardown: async () => {
        // In real app: Clean up test data
        console.log('    → Cleaning up test user');
      },
    })
    .registerState({
      name: 'no users exist',
      setup: async () => {
        // In real app: Clear users table
        console.log('    → Clearing users table');
      },
    });

  // Contract from consumer (normally fetched from Pact Broker)
  const contract: Contract = {
    consumer: { name: 'WebApp' },
    provider: { name: 'UserService' },
    interactions: [
      {
        description: 'get user by ID',
        providerState: 'user with ID 1 exists',
        request: { method: 'GET', path: '/api/users/1' },
        response: {
          status: 200,
          body: { id: 1, name: 'John Doe', email: 'john@example.com' },
        },
      },
      {
        description: 'get non-existent user',
        providerState: 'no users exist',
        request: { method: 'GET', path: '/api/users/999' },
        response: {
          status: 404,
          body: { error: 'User not found' },
        },
      },
    ],
  };

  const result = await verifier.verifyContract(contract);

  console.log('\n📊 Verification Summary:');
  console.log(`   Status: ${result.success ? '✅ PASSED' : '❌ FAILED'}`);
  console.log(`   Interactions: ${result.results.length}`);
  console.log(`   Passed: ${result.results.filter(r => r.passed).length}`);
  console.log(`   Failed: ${result.results.filter(r => !r.passed).length}`);

  return result;
}

/**
 * EXERCISE:
 * 1. Set up provider verification in your CI/CD
 * 2. Implement provider state handlers for your scenarios
 * 3. Use Pact Broker to fetch contracts
 * 4. Publish verification results
 * 5. Configure can-i-deploy checks
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What are provider states and why are they needed?
 * A1: Provider states set up test data for specific scenarios.
 *     For example, "user exists" creates a test user before
 *     verifying the "get user" interaction.
 *
 * Q2: How do you handle provider verification in CI/CD?
 * A2: Run verification on every PR/commit. Use Pact Broker's
 *     can-i-deploy to check if deployment is safe based on
 *     verification status.
 */

/**
 * LEARNING:
 * - Provider verification replays consumer expectations
 * - Provider states set up required test data
 * - Matchers allow flexible response matching
 * - Verification results determine deployment safety
 *
 * ONE LINER:
 * "Provider verification: Prove you can deliver what consumers expect."
 */

export { ProviderVerifier, verifyUserServiceProvider };
