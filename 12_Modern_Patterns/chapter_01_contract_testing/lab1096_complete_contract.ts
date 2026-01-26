/**
 * Lab 1096: Complete Contract Testing Project
 *
 * CONCEPT:
 * This lab brings together all contract testing concepts into a complete
 * working project. Build a full consumer-provider contract testing setup
 * with Pact, including CI integration and Pact Broker.
 *
 * BULLET POINTS:
 * - Full project structure
 * - Consumer and provider tests
 * - Pact Broker setup
 * - CI/CD integration
 * - Best practices
 *
 * EXAMPLES:
 * - Complete project setup
 * - Test examples
 * - Configuration files
 */

// ============================================
// 1. Project Structure
// ============================================

const PROJECT_STRUCTURE = `
contract-testing-project/
├── consumer/
│   ├── src/
│   │   └── api-client.ts
│   ├── tests/
│   │   └── contract/
│   │       └── user-service.consumer.pact.ts
│   └── package.json
├── provider/
│   ├── src/
│   │   ├── app.ts
│   │   └── routes/
│   │       └── users.ts
│   ├── tests/
│   │   └── contract/
│   │       └── user-service.provider.pact.ts
│   └── package.json
├── pacts/
│   └── (generated pact files)
├── docker-compose.yml
├── .github/
│   └── workflows/
│       ├── consumer-contract.yml
│       └── provider-contract.yml
└── README.md
`;

// ============================================
// 2. Consumer API Client
// ============================================

interface User {
  id: number;
  name: string;
  email: string;
}

class UserApiClient {
  constructor(private baseUrl: string) {}

  async getUser(id: number): Promise<User> {
    const response = await fetch(`${this.baseUrl}/users/${id}`);
    if (!response.ok) {
      throw new Error(`Failed to get user: ${response.status}`);
    }
    return response.json();
  }

  async createUser(user: Omit<User, 'id'>): Promise<User> {
    const response = await fetch(`${this.baseUrl}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user),
    });
    if (!response.ok) {
      throw new Error(`Failed to create user: ${response.status}`);
    }
    return response.json();
  }

  async deleteUser(id: number): Promise<void> {
    const response = await fetch(`${this.baseUrl}/users/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error(`Failed to delete user: ${response.status}`);
    }
  }
}

// ============================================
// 3. Consumer Contract Test
// ============================================

const CONSUMER_CONTRACT_TEST = `
import { PactV3, MatchersV3 } from '@pact-foundation/pact';
import { UserApiClient } from '../src/api-client';

const { like, eachLike, integer, string } = MatchersV3;

describe('User Service Contract', () => {
  const provider = new PactV3({
    consumer: 'frontend-app',
    provider: 'user-service',
    dir: './pacts',
  });

  describe('GET /users/:id', () => {
    it('returns a user when found', async () => {
      await provider
        .given('user with id 1 exists')
        .uponReceiving('a request for user 1')
        .withRequest({
          method: 'GET',
          path: '/users/1',
          headers: { Accept: 'application/json' },
        })
        .willRespondWith({
          status: 200,
          headers: { 'Content-Type': 'application/json' },
          body: {
            id: integer(1),
            name: string('John Doe'),
            email: string('john@example.com'),
          },
        });

      await provider.executeTest(async (mockServer) => {
        const client = new UserApiClient(mockServer.url);
        const user = await client.getUser(1);

        expect(user.id).toBe(1);
        expect(user.name).toBeDefined();
        expect(user.email).toBeDefined();
      });
    });

    it('returns 404 when user not found', async () => {
      await provider
        .given('user with id 999 does not exist')
        .uponReceiving('a request for non-existent user')
        .withRequest({
          method: 'GET',
          path: '/users/999',
        })
        .willRespondWith({
          status: 404,
          body: { error: string('User not found') },
        });

      await provider.executeTest(async (mockServer) => {
        const client = new UserApiClient(mockServer.url);
        await expect(client.getUser(999)).rejects.toThrow();
      });
    });
  });
});
`;

// ============================================
// 4. Provider Verification Test
// ============================================

const PROVIDER_VERIFICATION_TEST = `
import { Verifier } from '@pact-foundation/pact';
import { app } from '../src/app';

describe('Provider Verification', () => {
  let server: any;

  beforeAll(async () => {
    server = app.listen(3001);
  });

  afterAll(() => {
    server.close();
  });

  it('validates the expectations of the consumer', async () => {
    const verifier = new Verifier({
      providerBaseUrl: 'http://localhost:3001',
      provider: 'user-service',
      pactBrokerUrl: process.env.PACT_BROKER_BASE_URL,
      pactBrokerToken: process.env.PACT_BROKER_TOKEN,
      publishVerificationResult: true,
      providerVersion: process.env.GIT_COMMIT || '1.0.0',
      stateHandlers: {
        'user with id 1 exists': async () => {
          // Set up test data
          await seedUser({ id: 1, name: 'John Doe', email: 'john@example.com' });
        },
        'user with id 999 does not exist': async () => {
          // Ensure user doesn't exist
          await deleteUser(999);
        },
      },
    });

    await verifier.verifyProvider();
  });
});
`;

// ============================================
// 5. Docker Compose for Pact Broker
// ============================================

const DOCKER_COMPOSE = `
version: '3'
services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_USER: pact
      POSTGRES_PASSWORD: pact
      POSTGRES_DB: pact
    volumes:
      - pact-db:/var/lib/postgresql/data

  pact-broker:
    image: pactfoundation/pact-broker:latest
    ports:
      - "9292:9292"
    environment:
      PACT_BROKER_DATABASE_URL: postgres://pact:pact@postgres/pact
      PACT_BROKER_BASIC_AUTH_USERNAME: admin
      PACT_BROKER_BASIC_AUTH_PASSWORD: admin
      PACT_BROKER_ALLOW_PUBLIC_READ: 'true'
    depends_on:
      - postgres

volumes:
  pact-db:
`;

// ============================================
// 6. Complete Test Runner
// ============================================

class ContractTestRunner {
  async runConsumerTests(): Promise<{ passed: boolean; pactFile: string }> {
    console.log('Running consumer contract tests...');
    // Simulate test execution
    return {
      passed: true,
      pactFile: './pacts/frontend-app-user-service.json',
    };
  }

  async publishPacts(pactFile: string, version: string): Promise<boolean> {
    console.log(`Publishing ${pactFile} version ${version} to Pact Broker...`);
    // Simulate publishing
    return true;
  }

  async verifyProvider(providerUrl: string): Promise<{ passed: boolean; results: string[] }> {
    console.log(`Verifying provider at ${providerUrl}...`);
    // Simulate verification
    return {
      passed: true,
      results: ['GET /users/1 - PASSED', 'GET /users/999 - PASSED'],
    };
  }

  async canIDeploy(service: string, version: string): Promise<boolean> {
    console.log(`Checking if ${service}@${version} can be deployed...`);
    // Simulate can-i-deploy check
    return true;
  }
}

// ============================================
// 7. Example Usage
// ============================================

function exampleCompleteContract(): void {
  console.log('='.repeat(60));
  console.log('📋 COMPLETE CONTRACT TESTING PROJECT');
  console.log('='.repeat(60));

  // 1. Project structure
  console.log('\n1️⃣ Project Structure:\n');
  console.log(PROJECT_STRUCTURE.split('\n').slice(0, 15).join('\n'));

  // 2. API Client
  console.log('\n2️⃣ Consumer API Client:\n');
  console.log('   UserApiClient with getUser, createUser, deleteUser');

  // 3. Consumer test
  console.log('\n3️⃣ Consumer Contract Test:\n');
  console.log('   - Tests GET /users/:id success case');
  console.log('   - Tests GET /users/:id 404 case');
  console.log('   - Generates pact file');

  // 4. Provider verification
  console.log('\n4️⃣ Provider Verification:\n');
  console.log('   - Verifies against Pact Broker');
  console.log('   - Uses state handlers for test data');
  console.log('   - Publishes verification results');

  // 5. Run tests
  console.log('\n5️⃣ Running Contract Tests:\n');
  const runner = new ContractTestRunner();
  runner.runConsumerTests().then(result => {
    console.log(`   Consumer tests: ${result.passed ? 'PASSED ✅' : 'FAILED ❌'}`);
  });
  runner.verifyProvider('http://localhost:3001').then(result => {
    console.log(`   Provider verification: ${result.passed ? 'PASSED ✅' : 'FAILED ❌'}`);
  });

  // 6. Best practices
  console.log('\n6️⃣ Best Practices:\n');
  console.log('   ✓ Use semantic versioning');
  console.log('   ✓ Run can-i-deploy before deployments');
  console.log('   ✓ Use state handlers for test data');
  console.log('   ✓ Publish verification results');
}

// Run example
exampleCompleteContract();

/**
 * EXERCISE:
 * 1. Set up the project structure
 * 2. Write consumer contract tests
 * 3. Implement provider verification
 * 4. Set up Pact Broker with Docker
 * 5. Integrate with CI/CD
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do I handle authentication in contracts?
 * A1: Use provider states to set up auth context.
 *     Don't include actual tokens in pacts - use
 *     matchers for auth headers.
 *
 * Q2: Should I test all endpoints?
 * A2: Test endpoints your consumer actually uses.
 *     Contract tests verify integration, not
 *     complete API coverage.
 */

/**
 * LEARNING:
 * - Structure projects for contract testing
 * - Write consumer-driven contracts
 * - Verify provider implementations
 * - Integrate with CI/CD pipelines
 *
 * ONE LINER:
 * "Contract testing is the safety net for microservices."
 */

export { UserApiClient, ContractTestRunner, PROJECT_STRUCTURE };
