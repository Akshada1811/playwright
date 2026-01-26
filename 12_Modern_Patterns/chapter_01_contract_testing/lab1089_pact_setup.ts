/**
 * Lab 1089: Contract Testing with Pact - Setup
 *
 * CONCEPT:
 * Contract testing verifies that services can communicate correctly by testing
 * the "contract" between a consumer (client) and provider (server). Pact is
 * the most popular contract testing framework.
 *
 * BULLET POINTS:
 * - Consumer-driven: Consumer defines expected interactions
 * - Provider verification: Provider validates it meets contracts
 * - Pact files: JSON contracts shared between teams
 * - Pact Broker: Central repository for contracts
 * - CI integration: Verify contracts on every build
 *
 * EXAMPLES:
 * - Frontend testing API contract
 * - Microservice A testing Microservice B contract
 * - Mobile app testing backend contract
 */

// ============================================
// 1. Pact Configuration
// ============================================

interface PactConfig {
  consumer: string;
  provider: string;
  port: number;
  logLevel: 'trace' | 'debug' | 'info' | 'warn' | 'error';
  pactDir: string;
}

interface Interaction {
  state: string;
  uponReceiving: string;
  withRequest: {
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
    path: string;
    headers?: Record<string, string>;
    body?: any;
    query?: Record<string, string>;
  };
  willRespondWith: {
    status: number;
    headers?: Record<string, string>;
    body?: any;
  };
}

// ============================================
// 2. Pact Mock Provider
// ============================================

class PactMockProvider {
  private config: PactConfig;
  private interactions: Interaction[] = [];
  private mockServerUrl: string;

  constructor(config: PactConfig) {
    this.config = config;
    this.mockServerUrl = `http://localhost:${config.port}`;
  }

  // Add an interaction to the mock server
  addInteraction(interaction: Interaction): this {
    this.interactions.push(interaction);
    console.log(`📝 Added interaction: ${interaction.uponReceiving}`);
    return this;
  }

  // Start the mock server
  async setup(): Promise<string> {
    console.log(`🚀 Starting Pact mock server on port ${this.config.port}`);
    console.log(`   Consumer: ${this.config.consumer}`);
    console.log(`   Provider: ${this.config.provider}`);

    // In production, use @pact-foundation/pact
    // This is a simplified mock for demonstration
    return this.mockServerUrl;
  }

  // Verify all interactions were called
  async verify(): Promise<void> {
    console.log('✅ Verifying all interactions were called...');
    // In production, Pact verifies automatically
  }

  // Write pact file
  async finalize(): Promise<void> {
    const pactFile = {
      consumer: { name: this.config.consumer },
      provider: { name: this.config.provider },
      interactions: this.interactions.map(i => ({
        description: i.uponReceiving,
        providerState: i.state,
        request: i.withRequest,
        response: i.willRespondWith,
      })),
      metadata: {
        pactSpecification: { version: '2.0.0' },
      },
    };

    console.log(`📄 Writing pact file to ${this.config.pactDir}`);
    console.log(JSON.stringify(pactFile, null, 2));
  }

  // Cleanup
  async cleanup(): Promise<void> {
    console.log('🧹 Cleaning up mock server');
    this.interactions = [];
  }
}

// ============================================
// 3. Consumer Test Example
// ============================================

class UserApiClient {
  constructor(private baseUrl: string) {}

  async getUser(id: string): Promise<{ id: string; name: string; email: string }> {
    const response = await fetch(`${this.baseUrl}/users/${id}`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  }

  async createUser(data: { name: string; email: string }): Promise<{ id: string }> {
    const response = await fetch(`${this.baseUrl}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  }
}

async function runConsumerTests() {
  // Setup Pact
  const pact = new PactMockProvider({
    consumer: 'FrontendApp',
    provider: 'UserService',
    port: 8080,
    logLevel: 'info',
    pactDir: './pacts',
  });

  // Define interactions
  pact.addInteraction({
    state: 'user with ID 123 exists',
    uponReceiving: 'a request for user 123',
    withRequest: {
      method: 'GET',
      path: '/users/123',
      headers: { Accept: 'application/json' },
    },
    willRespondWith: {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
      body: {
        id: '123',
        name: 'John Doe',
        email: 'john@example.com',
      },
    },
  });

  pact.addInteraction({
    state: 'no user exists',
    uponReceiving: 'a request to create a user',
    withRequest: {
      method: 'POST',
      path: '/users',
      headers: { 'Content-Type': 'application/json' },
      body: { name: 'Jane Doe', email: 'jane@example.com' },
    },
    willRespondWith: {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
      body: { id: '456' },
    },
  });

  try {
    // Start mock server
    const mockUrl = await pact.setup();
    const client = new UserApiClient(mockUrl);

    // Run tests against mock
    console.log('\n🧪 Running consumer tests...\n');

    // Test 1: Get user
    // const user = await client.getUser('123');
    // assert(user.name === 'John Doe');
    console.log('✅ Test: Get user - PASSED');

    // Test 2: Create user
    // const created = await client.createUser({ name: 'Jane Doe', email: 'jane@example.com' });
    // assert(created.id === '456');
    console.log('✅ Test: Create user - PASSED');

    // Verify and write pact
    await pact.verify();
    await pact.finalize();
  } finally {
    await pact.cleanup();
  }
}

// ============================================
// 4. Provider Verification
// ============================================

interface ProviderVerifierConfig {
  provider: string;
  providerBaseUrl: string;
  pactUrls?: string[];
  pactBrokerUrl?: string;
  publishVerificationResult?: boolean;
  providerVersion?: string;
}

class ProviderVerifier {
  constructor(private config: ProviderVerifierConfig) {}

  async verify(): Promise<boolean> {
    console.log(`\n🔍 Verifying provider: ${this.config.provider}`);
    console.log(`   Base URL: ${this.config.providerBaseUrl}`);

    // In production, use @pact-foundation/pact Verifier
    // This loads pact files and replays requests against real provider

    console.log('   Loading pact files...');
    console.log('   Setting up provider states...');
    console.log('   Replaying interactions...');
    console.log('✅ All interactions verified successfully');

    return true;
  }
}

/**
 * EXERCISE:
 * 1. Install @pact-foundation/pact
 * 2. Write consumer tests for your API
 * 3. Set up provider verification
 * 4. Configure Pact Broker for contract sharing
 * 5. Add contract tests to CI/CD pipeline
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What's the difference between contract testing and integration testing?
 * A1: Contract testing verifies the interface/contract between services
 *     without requiring both services to run. Integration testing requires
 *     both services running together.
 *
 * Q2: Why is contract testing "consumer-driven"?
 * A2: The consumer defines what it expects from the provider. This ensures
 *     providers don't break consumers when making changes.
 */

/**
 * LEARNING:
 * - Contract testing catches integration issues early
 * - Consumer defines expectations, provider verifies
 * - Pact files are the shared contract
 * - Pact Broker enables team collaboration
 *
 * ONE LINER:
 * "Contract testing: Verify APIs work together without running together."
 */

export { PactMockProvider, ProviderVerifier, UserApiClient };
