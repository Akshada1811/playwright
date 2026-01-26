/**
 * Lab 1090: Consumer-Driven Contract Tests with Pact
 *
 * CONCEPT:
 * Consumer-driven contract testing ensures API consumers and providers
 * agree on the API contract. The consumer defines expectations, and
 * the provider verifies it can meet them.
 *
 * BULLET POINTS:
 * - Consumer defines expected interactions (requests/responses)
 * - Pact generates contract file from consumer tests
 * - Provider verifies it can fulfill the contract
 * - Contracts are versioned and shared via Pact Broker
 * - Catches breaking changes before deployment
 *
 * EXAMPLES:
 * - Frontend tests define expected API responses
 * - Backend verifies it returns expected data
 * - CI/CD prevents incompatible deployments
 */

// ============================================
// 1. Contract Testing Concepts
// ============================================

/*
Consumer-Driven Contract Flow:
┌─────────────────────────────────────────────────────────┐
│ 1. Consumer writes tests defining expected API behavior │
│ 2. Pact mock server records interactions                │
│ 3. Contract (pact file) is generated                    │
│ 4. Contract is published to Pact Broker                 │
│ 5. Provider fetches contract and verifies               │
│ 6. Both sides can deploy if verification passes         │
└─────────────────────────────────────────────────────────┘

Why Consumer-Driven?
- Consumer knows what it actually needs
- Provider doesn't over-engineer or under-deliver
- Changes are validated before deployment
*/

interface Interaction {
  description: string;
  request: {
    method: string;
    path: string;
    headers?: Record<string, string>;
    body?: any;
    query?: Record<string, string>;
  };
  response: {
    status: number;
    headers?: Record<string, string>;
    body: any;
  };
}

interface PactContract {
  consumer: { name: string };
  provider: { name: string };
  interactions: Interaction[];
  metadata: {
    pactSpecification: { version: string };
  };
}

// ============================================
// 2. Pact Consumer Test Helper
// ============================================

class PactConsumerTest {
  private interactions: Interaction[] = [];
  private consumerName: string;
  private providerName: string;
  private mockServerUrl: string = 'http://localhost:8080';

  constructor(consumerName: string, providerName: string) {
    this.consumerName = consumerName;
    this.providerName = providerName;
  }

  // Define an expected interaction
  addInteraction(interaction: Interaction): this {
    this.interactions.push(interaction);
    return this;
  }

  // Helper for GET requests
  expectGet(
    path: string,
    description: string,
    expectedResponse: { status: number; body: any }
  ): this {
    return this.addInteraction({
      description,
      request: {
        method: 'GET',
        path,
      },
      response: {
        status: expectedResponse.status,
        body: expectedResponse.body,
      },
    });
  }

  // Helper for POST requests
  expectPost(
    path: string,
    description: string,
    requestBody: any,
    expectedResponse: { status: number; body: any }
  ): this {
    return this.addInteraction({
      description,
      request: {
        method: 'POST',
        path,
        headers: { 'Content-Type': 'application/json' },
        body: requestBody,
      },
      response: {
        status: expectedResponse.status,
        body: expectedResponse.body,
      },
    });
  }

  // Generate the contract file
  generateContract(): PactContract {
    return {
      consumer: { name: this.consumerName },
      provider: { name: this.providerName },
      interactions: this.interactions,
      metadata: {
        pactSpecification: { version: '2.0.0' },
      },
    };
  }

  // Run consumer tests against mock server
  async runTests(): Promise<{ passed: boolean; results: any[] }> {
    const results: any[] = [];

    for (const interaction of this.interactions) {
      try {
        const response = await fetch(
          `${this.mockServerUrl}${interaction.request.path}`,
          {
            method: interaction.request.method,
            headers: interaction.request.headers,
            body: interaction.request.body
              ? JSON.stringify(interaction.request.body)
              : undefined,
          }
        );

        const body = await response.json();

        // Verify response matches expectation
        const statusMatch = response.status === interaction.response.status;
        const bodyMatch = this.deepEqual(body, interaction.response.body);

        results.push({
          description: interaction.description,
          passed: statusMatch && bodyMatch,
          expected: interaction.response,
          actual: { status: response.status, body },
        });
      } catch (error: any) {
        results.push({
          description: interaction.description,
          passed: false,
          error: error.message,
        });
      }
    }

    return {
      passed: results.every(r => r.passed),
      results,
    };
  }

  private deepEqual(a: any, b: any): boolean {
    return JSON.stringify(a) === JSON.stringify(b);
  }
}

// ============================================
// 3. Example: User Service Consumer Tests
// ============================================

async function userServiceConsumerTests() {
  const pact = new PactConsumerTest('WebApp', 'UserService');

  // Define expected interactions
  pact
    .expectGet('/api/users/1', 'get user by ID', {
      status: 200,
      body: {
        id: 1,
        name: 'John Doe',
        email: 'john@example.com',
      },
    })
    .expectGet('/api/users/999', 'get non-existent user', {
      status: 404,
      body: {
        error: 'User not found',
      },
    })
    .expectPost(
      '/api/users',
      'create new user',
      { name: 'Jane Doe', email: 'jane@example.com' },
      {
        status: 201,
        body: {
          id: 2,
          name: 'Jane Doe',
          email: 'jane@example.com',
        },
      }
    );

  // Generate contract
  const contract = pact.generateContract();
  console.log('📄 Generated Contract:');
  console.log(JSON.stringify(contract, null, 2));

  // Run tests
  const results = await pact.runTests();
  console.log('\n🧪 Test Results:');
  results.results.forEach(r => {
    console.log(`  ${r.passed ? '✅' : '❌'} ${r.description}`);
  });

  return contract;
}

// ============================================
// 4. Pact Matchers for Flexible Contracts
// ============================================

const Matchers = {
  // Match any string
  string: (example: string) => ({
    'pact:matcher:type': 'type',
    value: example,
  }),

  // Match any integer
  integer: (example: number) => ({
    'pact:matcher:type': 'integer',
    value: example,
  }),

  // Match regex pattern
  regex: (pattern: string, example: string) => ({
    'pact:matcher:type': 'regex',
    regex: pattern,
    value: example,
  }),

  // Match array with at least one element
  eachLike: (example: any) => ({
    'pact:matcher:type': 'type',
    value: [example],
    min: 1,
  }),

  // Match ISO date
  isoDate: () => ({
    'pact:matcher:type': 'regex',
    regex: '^\\d{4}-\\d{2}-\\d{2}$',
    value: '2024-01-15',
  }),

  // Match email
  email: () => ({
    'pact:matcher:type': 'regex',
    regex: '^[\\w.-]+@[\\w.-]+\\.\\w+$',
    value: 'test@example.com',
  }),
};

// Example with matchers
const userWithMatchers = {
  id: Matchers.integer(1),
  name: Matchers.string('John Doe'),
  email: Matchers.email(),
  createdAt: Matchers.isoDate(),
};

/**
 * EXERCISE:
 * 1. Write consumer tests for your API
 * 2. Use Pact matchers for flexible matching
 * 3. Set up Pact Broker for contract sharing
 * 4. Integrate contract tests in CI/CD
 * 5. Handle contract versioning
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What's the difference between contract testing and integration testing?
 * A1: Contract testing verifies API agreements without running real services.
 *     Integration testing runs actual services together. Contract tests are
 *     faster and can run independently.
 *
 * Q2: When should you use contract testing?
 * A2: When you have multiple services that communicate via APIs,
 *     especially in microservices. It catches breaking changes early
 *     without needing all services running.
 */

/**
 * LEARNING:
 * - Consumer defines what it needs from the provider
 * - Contracts are generated from consumer tests
 * - Matchers allow flexible response matching
 * - Pact Broker enables contract sharing and versioning
 *
 * ONE LINER:
 * "Consumer-driven contracts: Let the consumer define the API agreement."
 */

export { PactConsumerTest, Matchers, userServiceConsumerTests };
