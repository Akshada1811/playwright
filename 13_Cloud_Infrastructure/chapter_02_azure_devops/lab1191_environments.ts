/**
 * Lab 1191: Azure DevOps Environments for Test Automation
 *
 * CONCEPT:
 * Azure DevOps Environments represent deployment targets and enable
 * approval workflows, deployment history, and resource management.
 * For testing, environments help manage test execution across different stages.
 *
 * BULLET POINTS:
 * - Environment configuration
 * - Approval gates
 * - Deployment strategies
 * - Environment variables
 * - Resource management
 *
 * EXAMPLES:
 * - Dev/Test/Staging/Prod environments
 * - Approval workflows
 * - Environment-specific testing
 */

// ============================================
// 1. Environment Configuration
// ============================================

interface Environment {
  name: string;
  description: string;
  url: string;
  approvals: ApprovalConfig[];
  checks: EnvironmentCheck[];
  variables: Record<string, string>;
}

interface ApprovalConfig {
  type: 'manual' | 'automatic';
  approvers?: string[];
  timeout: number; // hours
  instructions?: string;
}

interface EnvironmentCheck {
  type: 'branchControl' | 'businessHours' | 'requiredTemplate' | 'evaluateArtifact';
  config: Record<string, any>;
}

const ENVIRONMENTS: Environment[] = [
  {
    name: 'development',
    description: 'Development environment for initial testing',
    url: 'https://dev.example.com',
    approvals: [],
    checks: [],
    variables: {
      BASE_URL: 'https://dev.example.com',
      API_URL: 'https://api-dev.example.com',
      LOG_LEVEL: 'debug',
    },
  },
  {
    name: 'staging',
    description: 'Staging environment for pre-production testing',
    url: 'https://staging.example.com',
    approvals: [
      {
        type: 'manual',
        approvers: ['qa-team'],
        timeout: 24,
        instructions: 'Review test results before approving',
      },
    ],
    checks: [
      {
        type: 'branchControl',
        config: { allowedBranches: ['main', 'release/*'] },
      },
    ],
    variables: {
      BASE_URL: 'https://staging.example.com',
      API_URL: 'https://api-staging.example.com',
      LOG_LEVEL: 'info',
    },
  },
  {
    name: 'production',
    description: 'Production environment',
    url: 'https://example.com',
    approvals: [
      {
        type: 'manual',
        approvers: ['release-managers', 'qa-lead'],
        timeout: 48,
        instructions: 'Ensure all tests pass and stakeholders are notified',
      },
    ],
    checks: [
      {
        type: 'branchControl',
        config: { allowedBranches: ['main'] },
      },
      {
        type: 'businessHours',
        config: { timezone: 'America/New_York', startTime: '09:00', endTime: '17:00' },
      },
    ],
    variables: {
      BASE_URL: 'https://example.com',
      API_URL: 'https://api.example.com',
      LOG_LEVEL: 'warn',
    },
  },
];

// ============================================
// 2. Environment Pipeline YAML
// ============================================

const ENVIRONMENT_PIPELINE_YAML = `
# azure-pipelines-environments.yml
trigger:
  - main

stages:
  - stage: Build
    jobs:
      - job: Build
        pool:
          vmImage: 'ubuntu-latest'
        steps:
          - script: npm ci && npm run build
            displayName: 'Build application'

  - stage: Test_Dev
    dependsOn: Build
    jobs:
      - deployment: DeployAndTest
        environment: 'development'
        pool:
          vmImage: 'ubuntu-latest'
        strategy:
          runOnce:
            deploy:
              steps:
                - script: |
                    echo "Testing against \$(BASE_URL)"
                    npx playwright test --project=chromium
                  displayName: 'Run E2E tests'
                  env:
                    BASE_URL: \$(BASE_URL)

  - stage: Test_Staging
    dependsOn: Test_Dev
    jobs:
      - deployment: DeployAndTest
        environment: 'staging'  # Requires approval
        pool:
          vmImage: 'ubuntu-latest'
        strategy:
          runOnce:
            deploy:
              steps:
                - script: |
                    echo "Testing against \$(BASE_URL)"
                    npx playwright test
                  displayName: 'Run full E2E suite'
                  env:
                    BASE_URL: \$(BASE_URL)

  - stage: Deploy_Prod
    dependsOn: Test_Staging
    condition: and(succeeded(), eq(variables['Build.SourceBranch'], 'refs/heads/main'))
    jobs:
      - deployment: DeployProd
        environment: 'production'  # Requires approval + business hours
        pool:
          vmImage: 'ubuntu-latest'
        strategy:
          runOnce:
            deploy:
              steps:
                - script: echo "Deploying to production"
                  displayName: 'Deploy'
`;

// ============================================
// 3. Environment Manager
// ============================================

class EnvironmentManager {
  private environments: Map<string, Environment> = new Map();

  constructor() {
    ENVIRONMENTS.forEach(env => this.environments.set(env.name, env));
  }

  // Get environment configuration
  getEnvironment(name: string): Environment | undefined {
    return this.environments.get(name);
  }

  // Get environment variables
  getVariables(name: string): Record<string, string> {
    const env = this.environments.get(name);
    return env?.variables || {};
  }

  // Check if environment requires approval
  requiresApproval(name: string): boolean {
    const env = this.environments.get(name);
    return (env?.approvals.length || 0) > 0;
  }

  // Get environment URL
  getUrl(name: string): string {
    const env = this.environments.get(name);
    return env?.url || '';
  }

  // List all environments
  listEnvironments(): string[] {
    return Array.from(this.environments.keys());
  }
}

// ============================================
// 4. Environment-Specific Test Config
// ============================================

const PLAYWRIGHT_ENV_CONFIG = `
// playwright.config.ts with environment support
import { defineConfig, devices } from '@playwright/test';

const environment = process.env.TEST_ENVIRONMENT || 'development';

const envConfig = {
  development: {
    baseURL: 'https://dev.example.com',
    retries: 2,
    workers: 4,
  },
  staging: {
    baseURL: 'https://staging.example.com',
    retries: 1,
    workers: 2,
  },
  production: {
    baseURL: 'https://example.com',
    retries: 0,
    workers: 1,
  },
};

const config = envConfig[environment] || envConfig.development;

export default defineConfig({
  testDir: './tests',
  retries: config.retries,
  workers: config.workers,
  use: {
    baseURL: config.baseURL,
    trace: environment === 'production' ? 'off' : 'on-first-retry',
  },
});
`;

// ============================================
// 5. Example Usage
// ============================================

function exampleEnvironments(): void {
  console.log('='.repeat(50));
  console.log('🌍 AZURE DEVOPS ENVIRONMENTS');
  console.log('='.repeat(50));

  // Environments
  console.log('\n1️⃣ Configured Environments:\n');
  const manager = new EnvironmentManager();
  manager.listEnvironments().forEach(name => {
    const env = manager.getEnvironment(name);
    console.log(`   ${name}`);
    console.log(`     URL: ${env?.url}`);
    console.log(`     Approval: ${manager.requiresApproval(name) ? 'Required' : 'None'}`);
  });

  // Variables
  console.log('\n2️⃣ Environment Variables:\n');
  const stagingVars = manager.getVariables('staging');
  Object.entries(stagingVars).forEach(([key, value]) => {
    console.log(`   ${key}: ${value}`);
  });

  // Approval flow
  console.log('\n3️⃣ Approval Flow:\n');
  console.log('   development → (auto) → staging → (manual) → production');

  // Best practices
  console.log('\n4️⃣ Best Practices:\n');
  console.log('   • Use environments for deployment targets');
  console.log('   • Configure approvals for sensitive environments');
  console.log('   • Use environment variables for configuration');
  console.log('   • Track deployment history');
}

// Run example
exampleEnvironments();

/**
 * EXERCISE:
 * 1. Create environments in Azure DevOps
 * 2. Configure approval gates
 * 3. Set environment variables
 * 4. Implement environment-specific tests
 * 5. Track deployment history
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: When should you use environments vs stages?
 * A1: Environments represent deployment targets with approvals.
 *     Stages are pipeline execution phases. Use environments
 *     when you need approvals, history, or resource management.
 *
 * Q2: How do you handle environment-specific test data?
 * A2: Use environment variables for configuration.
 *     Store test data in environment-specific fixtures.
 */

/**
 * LEARNING:
 * - Environments enable controlled deployments
 * - Approvals add governance to pipelines
 * - Environment variables simplify configuration
 * - Deployment history aids troubleshooting
 *
 * ONE LINER:
 * "Environments: Control where and when your tests run."
 */

export { EnvironmentManager, ENVIRONMENTS, PLAYWRIGHT_ENV_CONFIG };
