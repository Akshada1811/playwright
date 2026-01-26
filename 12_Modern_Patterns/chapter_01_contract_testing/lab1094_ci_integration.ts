/**
 * Lab 1094: Contract Testing CI Integration
 *
 * CONCEPT:
 * Integrating contract tests into CI/CD pipelines ensures contracts are
 * verified on every change. Learn to set up automated contract testing
 * with GitHub Actions, Jenkins, and Pact Broker webhooks.
 *
 * BULLET POINTS:
 * - CI pipeline configuration
 * - Pact Broker integration
 * - Webhook triggers
 * - Can-I-Deploy checks
 * - Deployment gates
 *
 * EXAMPLES:
 * - GitHub Actions workflow
 * - Jenkins pipeline
 * - Webhook configuration
 */

// ============================================
// 1. GitHub Actions Workflow
// ============================================

const GITHUB_ACTIONS_CONSUMER = `
name: Consumer Contract Tests

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  contract-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: Install dependencies
        run: npm ci

      - name: Run consumer contract tests
        run: npm run test:contract:consumer
        env:
          PACT_BROKER_BASE_URL: \${{ secrets.PACT_BROKER_URL }}
          PACT_BROKER_TOKEN: \${{ secrets.PACT_BROKER_TOKEN }}

      - name: Publish pacts to broker
        run: npm run pact:publish
        env:
          PACT_BROKER_BASE_URL: \${{ secrets.PACT_BROKER_URL }}
          PACT_BROKER_TOKEN: \${{ secrets.PACT_BROKER_TOKEN }}
          GIT_COMMIT: \${{ github.sha }}
          GIT_BRANCH: \${{ github.ref_name }}

      - name: Can I Deploy?
        run: |
          npx pact-broker can-i-deploy \\
            --pacticipant "consumer-service" \\
            --version \${{ github.sha }} \\
            --to-environment production
`;

const GITHUB_ACTIONS_PROVIDER = `
name: Provider Contract Verification

on:
  push:
    branches: [main, develop]
  repository_dispatch:
    types: [contract_requiring_verification_published]

jobs:
  verify-contracts:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: Install dependencies
        run: npm ci

      - name: Start provider service
        run: npm run start:test &
        env:
          PORT: 3001

      - name: Wait for service
        run: npx wait-on http://localhost:3001/health

      - name: Verify provider contracts
        run: npm run test:contract:provider
        env:
          PACT_BROKER_BASE_URL: \${{ secrets.PACT_BROKER_URL }}
          PACT_BROKER_TOKEN: \${{ secrets.PACT_BROKER_TOKEN }}
          PROVIDER_VERSION: \${{ github.sha }}
`;

// ============================================
// 2. CI Pipeline Configuration
// ============================================

interface CIPipelineConfig {
  name: string;
  stages: {
    name: string;
    steps: string[];
    failFast: boolean;
  }[];
  environment: Record<string, string>;
}

const CONTRACT_CI_PIPELINE: CIPipelineConfig = {
  name: 'Contract Testing Pipeline',
  stages: [
    {
      name: 'Consumer Tests',
      steps: [
        'Install dependencies',
        'Run consumer contract tests',
        'Generate pact files',
        'Publish pacts to broker',
      ],
      failFast: true,
    },
    {
      name: 'Can I Deploy Check',
      steps: [
        'Query Pact Broker',
        'Check verification status',
        'Validate deployment safety',
      ],
      failFast: true,
    },
    {
      name: 'Provider Verification',
      steps: [
        'Start provider service',
        'Fetch pacts from broker',
        'Verify all consumer contracts',
        'Publish verification results',
      ],
      failFast: true,
    },
  ],
  environment: {
    PACT_BROKER_BASE_URL: '${PACT_BROKER_URL}',
    PACT_BROKER_TOKEN: '${PACT_BROKER_TOKEN}',
    PACT_PUBLISH_VERIFICATION_RESULTS: 'true',
  },
};

// ============================================
// 3. Can-I-Deploy Implementation
// ============================================

interface DeploymentCheck {
  pacticipant: string;
  version: string;
  environment: string;
  canDeploy: boolean;
  reason: string;
  verificationResults: {
    consumer: string;
    provider: string;
    success: boolean;
    verifiedAt: Date;
  }[];
}

class CanIDeployChecker {
  async check(
    pacticipant: string,
    version: string,
    environment: string
  ): Promise<DeploymentCheck> {
    // Simulate Pact Broker API call
    const verificationResults = [
      {
        consumer: 'frontend-app',
        provider: 'user-service',
        success: true,
        verifiedAt: new Date(),
      },
      {
        consumer: 'mobile-app',
        provider: 'user-service',
        success: true,
        verifiedAt: new Date(),
      },
    ];

    const allVerified = verificationResults.every(r => r.success);

    return {
      pacticipant,
      version,
      environment,
      canDeploy: allVerified,
      reason: allVerified
        ? 'All contracts verified successfully'
        : 'Some contracts failed verification',
      verificationResults,
    };
  }

  generateReport(check: DeploymentCheck): string {
    const lines: string[] = [];
    lines.push(`# Can I Deploy Report`);
    lines.push(`**Service:** ${check.pacticipant}`);
    lines.push(`**Version:** ${check.version}`);
    lines.push(`**Environment:** ${check.environment}`);
    lines.push(`**Result:** ${check.canDeploy ? '✅ Yes' : '❌ No'}`);
    lines.push(`\n## Verification Results`);

    check.verificationResults.forEach(r => {
      const status = r.success ? '✅' : '❌';
      lines.push(`- ${status} ${r.consumer} ↔ ${r.provider}`);
    });

    return lines.join('\n');
  }
}

// ============================================
// 4. Webhook Configuration
// ============================================

interface WebhookConfig {
  event: string;
  description: string;
  url: string;
  method: string;
  headers: Record<string, string>;
  body: string;
}

const PACT_WEBHOOKS: WebhookConfig[] = [
  {
    event: 'contract_content_changed',
    description: 'Trigger provider verification when contract changes',
    url: 'https://api.github.com/repos/{owner}/{repo}/dispatches',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ${GITHUB_TOKEN}',
    },
    body: JSON.stringify({
      event_type: 'contract_requiring_verification_published',
      client_payload: {
        pact_url: '${pactbroker.pactUrl}',
        consumer: '${pactbroker.consumerName}',
        provider: '${pactbroker.providerName}',
      },
    }),
  },
  {
    event: 'provider_verification_published',
    description: 'Notify when provider verification completes',
    url: 'https://hooks.slack.com/services/xxx/yyy/zzz',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: 'Contract verification ${pactbroker.verificationResultStatus}: ${pactbroker.consumerName} ↔ ${pactbroker.providerName}',
    }),
  },
];

// ============================================
// 5. Example Usage
// ============================================

function exampleCIIntegration(): void {
  console.log('='.repeat(60));
  console.log('🔄 CONTRACT TESTING CI INTEGRATION');
  console.log('='.repeat(60));

  // 1. Pipeline stages
  console.log('\n1️⃣ CI Pipeline Stages:\n');
  CONTRACT_CI_PIPELINE.stages.forEach((stage, i) => {
    console.log(`   ${i + 1}. ${stage.name}`);
    stage.steps.forEach(step => console.log(`      - ${step}`));
  });

  // 2. GitHub Actions
  console.log('\n2️⃣ GitHub Actions Workflow:\n');
  console.log('   Consumer workflow: contract-consumer.yml');
  console.log('   Provider workflow: contract-provider.yml');
  console.log('   Trigger: push, PR, repository_dispatch');

  // 3. Can-I-Deploy check
  console.log('\n3️⃣ Can-I-Deploy Check:\n');
  const checker = new CanIDeployChecker();
  checker.check('user-service', 'abc123', 'production').then(result => {
    console.log(`   Service: ${result.pacticipant}`);
    console.log(`   Can Deploy: ${result.canDeploy ? 'Yes ✅' : 'No ❌'}`);
    console.log(`   Reason: ${result.reason}`);
  });

  // 4. Webhooks
  console.log('\n4️⃣ Pact Broker Webhooks:\n');
  PACT_WEBHOOKS.forEach(w => {
    console.log(`   ${w.event}: ${w.description}`);
  });

  // 5. Environment variables
  console.log('\n5️⃣ Required Environment Variables:\n');
  Object.keys(CONTRACT_CI_PIPELINE.environment).forEach(key => {
    console.log(`   ${key}`);
  });
}

// Run example
exampleCIIntegration();

/**
 * EXERCISE:
 * 1. Set up GitHub Actions workflow
 * 2. Configure Pact Broker webhooks
 * 3. Implement can-i-deploy gate
 * 4. Add Slack notifications
 * 5. Test the full pipeline
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: When should can-i-deploy run?
 * A1: Before every deployment to any environment.
 *     It should be a blocking gate that prevents
 *     deployment if contracts aren't verified.
 *
 * Q2: How do I handle webhook failures?
 * A2: Configure retries in Pact Broker, use
 *     dead letter queues, and set up alerting
 *     for repeated failures.
 */

/**
 * LEARNING:
 * - Automate contract tests in CI
 * - Use can-i-deploy as deployment gate
 * - Configure webhooks for notifications
 * - Fail fast on contract violations
 *
 * ONE LINER:
 * "CI integration makes contract testing automatic and reliable."
 */

export { CanIDeployChecker, CONTRACT_CI_PIPELINE, PACT_WEBHOOKS };
