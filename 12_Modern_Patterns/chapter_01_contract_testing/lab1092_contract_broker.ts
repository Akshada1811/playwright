/**
 * Lab 1092: Pact Broker for Contract Testing
 *
 * CONCEPT:
 * A Pact Broker is a central repository for storing and sharing contracts
 * between consumers and providers. It enables contract versioning, verification
 * status tracking, and deployment safety checks.
 *
 * BULLET POINTS:
 * - Central storage: Single source of truth for all contracts
 * - Versioning: Track contract versions with semantic versioning
 * - Verification matrix: See which provider versions work with which consumers
 * - Webhooks: Trigger CI/CD when contracts change
 * - Can-I-Deploy: Check if it's safe to deploy a version
 *
 * EXAMPLES:
 * - Publish consumer contracts to broker
 * - Verify provider against broker contracts
 * - Check deployment safety with can-i-deploy
 */

import { test, expect } from '@playwright/test';

// ============================================
// 1. Pact Broker Types
// ============================================

interface PactContract {
  consumer: { name: string };
  provider: { name: string };
  interactions: Interaction[];
  metadata: {
    pactSpecification: { version: string };
  };
}

interface Interaction {
  description: string;
  providerState?: string;
  request: {
    method: string;
    path: string;
    headers?: Record<string, string>;
    body?: any;
  };
  response: {
    status: number;
    headers?: Record<string, string>;
    body?: any;
  };
}

interface VerificationResult {
  success: boolean;
  providerName: string;
  providerVersion: string;
  consumerName: string;
  consumerVersion: string;
  verifiedAt: string;
  buildUrl?: string;
}

interface CanIDeployResult {
  summary: {
    deployable: boolean;
    reason: string;
  };
  matrix: MatrixEntry[];
}

interface MatrixEntry {
  consumer: { name: string; version: string };
  provider: { name: string; version: string };
  verificationResult?: { success: boolean };
}

// ============================================
// 2. Pact Broker Client
// ============================================

class PactBrokerClient {
  private baseUrl: string;
  private token: string;

  constructor(baseUrl: string, token: string) {
    this.baseUrl = baseUrl;
    this.token = token;
  }

  private async request(
    method: string,
    path: string,
    body?: any
  ): Promise<any> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.token}`,
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      throw new Error(`Broker request failed: ${response.status}`);
    }

    return response.json();
  }

  // Publish a contract
  async publishContract(
    contract: PactContract,
    consumerVersion: string,
    tags: string[] = []
  ): Promise<void> {
    const { consumer, provider } = contract;

    // Publish the pact
    await this.request(
      'PUT',
      `/pacts/provider/${provider.name}/consumer/${consumer.name}/version/${consumerVersion}`,
      contract
    );

    console.log(`✅ Published contract: ${consumer.name} -> ${provider.name} v${consumerVersion}`);

    // Tag the version
    for (const tag of tags) {
      await this.request(
        'PUT',
        `/pacticipants/${consumer.name}/versions/${consumerVersion}/tags/${tag}`,
        {}
      );
      console.log(`   Tagged with: ${tag}`);
    }
  }

  // Get latest contract for consumer/provider pair
  async getLatestContract(
    consumerName: string,
    providerName: string,
    tag?: string
  ): Promise<PactContract> {
    const path = tag
      ? `/pacts/provider/${providerName}/consumer/${consumerName}/latest/${tag}`
      : `/pacts/provider/${providerName}/consumer/${consumerName}/latest`;

    return this.request('GET', path);
  }

  // Get all contracts for a provider
  async getContractsForProvider(providerName: string): Promise<PactContract[]> {
    const response = await this.request(
      'GET',
      `/pacts/provider/${providerName}/latest`
    );
    return response._embedded?.pacts || [];
  }

  // Publish verification results
  async publishVerificationResult(
    providerName: string,
    providerVersion: string,
    consumerName: string,
    consumerVersion: string,
    success: boolean,
    buildUrl?: string
  ): Promise<void> {
    await this.request(
      'POST',
      `/pacts/provider/${providerName}/consumer/${consumerName}/pact-version/${consumerVersion}/verification-results`,
      {
        success,
        providerApplicationVersion: providerVersion,
        buildUrl,
      }
    );

    const status = success ? '✅' : '❌';
    console.log(`${status} Verification: ${providerName}@${providerVersion} -> ${consumerName}@${consumerVersion}`);
  }

  // Can I Deploy check
  async canIDeploy(
    pacticipant: string,
    version: string,
    to?: string
  ): Promise<CanIDeployResult> {
    let path = `/can-i-deploy?pacticipant=${pacticipant}&version=${version}`;
    if (to) {
      path += `&to=${to}`;
    }

    return this.request('GET', path);
  }

  // Get verification matrix
  async getMatrix(
    consumerName: string,
    providerName: string
  ): Promise<MatrixEntry[]> {
    const response = await this.request(
      'GET',
      `/matrix?q[][pacticipant]=${consumerName}&q[][pacticipant]=${providerName}`
    );
    return response.matrix || [];
  }
}

// ============================================
// 3. Contract Publisher
// ============================================

class ContractPublisher {
  private broker: PactBrokerClient;

  constructor(broker: PactBrokerClient) {
    this.broker = broker;
  }

  // Publish contracts from directory
  async publishFromDirectory(
    directory: string,
    consumerVersion: string,
    tags: string[]
  ): Promise<void> {
    // In real implementation, read pact files from directory
    console.log(`Publishing contracts from ${directory}`);
    console.log(`Version: ${consumerVersion}`);
    console.log(`Tags: ${tags.join(', ')}`);

    // Mock: would iterate over pact files
    const mockContract: PactContract = {
      consumer: { name: 'frontend' },
      provider: { name: 'user-service' },
      interactions: [
        {
          description: 'get user by id',
          request: { method: 'GET', path: '/users/1' },
          response: { status: 200, body: { id: 1, name: 'John' } },
        },
      ],
      metadata: { pactSpecification: { version: '3.0.0' } },
    };

    await this.broker.publishContract(mockContract, consumerVersion, tags);
  }
}

// ============================================
// 4. Deployment Safety Checker
// ============================================

class DeploymentSafetyChecker {
  private broker: PactBrokerClient;

  constructor(broker: PactBrokerClient) {
    this.broker = broker;
  }

  async checkDeployment(
    service: string,
    version: string,
    environment: string
  ): Promise<{ safe: boolean; reason: string }> {
    console.log(`\n🔍 Checking deployment safety for ${service}@${version} to ${environment}`);

    const result = await this.broker.canIDeploy(service, version, environment);

    if (result.summary.deployable) {
      console.log('✅ Safe to deploy!');
      console.log(`   Reason: ${result.summary.reason}`);
    } else {
      console.log('❌ NOT safe to deploy!');
      console.log(`   Reason: ${result.summary.reason}`);

      // Show failing verifications
      const failures = result.matrix.filter(
        m => m.verificationResult && !m.verificationResult.success
      );

      if (failures.length > 0) {
        console.log('\n   Failing verifications:');
        for (const f of failures) {
          console.log(`   - ${f.consumer.name}@${f.consumer.version} <-> ${f.provider.name}@${f.provider.version}`);
        }
      }
    }

    return {
      safe: result.summary.deployable,
      reason: result.summary.reason,
    };
  }
}

// ============================================
// 5. Playwright Tests
// ============================================

test.describe('Pact Broker Integration', () => {
  let broker: PactBrokerClient;

  test.beforeEach(() => {
    broker = new PactBrokerClient(
      'https://your-broker.pactflow.io',
      'your-api-token'
    );
  });

  test('should publish contract to broker', async () => {
    const contract: PactContract = {
      consumer: { name: 'web-app' },
      provider: { name: 'api-service' },
      interactions: [
        {
          description: 'get products',
          request: { method: 'GET', path: '/api/products' },
          response: {
            status: 200,
            body: [{ id: 1, name: 'Product 1' }],
          },
        },
      ],
      metadata: { pactSpecification: { version: '3.0.0' } },
    };

    // Would publish to real broker
    // await broker.publishContract(contract, '1.0.0', ['main']);
    expect(contract.consumer.name).toBe('web-app');
  });

  test('should check can-i-deploy', async () => {
    const checker = new DeploymentSafetyChecker(broker);

    // Would check against real broker
    // const result = await checker.checkDeployment('api-service', '2.0.0', 'production');
    // expect(result.safe).toBe(true);

    expect(checker).toBeDefined();
  });
});

/**
 * EXERCISE:
 * 1. Set up Pact Broker (PactFlow or self-hosted)
 * 2. Publish consumer contracts from CI
 * 3. Verify provider against broker contracts
 * 4. Implement can-i-deploy in deployment pipeline
 * 5. Set up webhooks for contract changes
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What is the purpose of a Pact Broker?
 * A1: Central repository for contracts, enables versioning,
 *     verification tracking, and deployment safety checks.
 *     Teams can see which versions are compatible.
 *
 * Q2: What is can-i-deploy?
 * A2: A safety check that verifies if a version can be deployed
 *     by checking if all contracts have been verified successfully.
 *     Prevents deploying incompatible versions.
 */

/**
 * LEARNING:
 * - Pact Broker centralizes contract management
 * - Use can-i-deploy before every deployment
 * - Tag versions with environment names
 * - Webhooks automate verification triggers
 *
 * ONE LINER:
 * "Pact Broker: The single source of truth for API contracts."
 */

export { PactBrokerClient, ContractPublisher, DeploymentSafetyChecker };
