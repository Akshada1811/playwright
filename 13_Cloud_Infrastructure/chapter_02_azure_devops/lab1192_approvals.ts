/**
 * Lab 1192: Azure DevOps Approvals and Gates
 *
 * CONCEPT:
 * Approvals and gates in Azure DevOps provide governance controls for
 * deployments. They ensure that deployments only proceed after human
 * approval or automated checks pass.
 *
 * BULLET POINTS:
 * - Manual approvals
 * - Automated gates
 * - Pre and post-deployment checks
 * - Approval policies
 * - Notifications and escalations
 *
 * EXAMPLES:
 * - QA approval before staging
 * - Test pass gate
 * - Business hours check
 */

// ============================================
// 1. Approval Types
// ============================================

interface ApprovalPolicy {
  type: 'manual' | 'automatic';
  approvers: Approver[];
  timeout: number; // hours
  minimumApprovers: number;
  allowSelfApproval: boolean;
  instructions?: string;
  executionOrder: 'any' | 'sequence';
}

interface Approver {
  type: 'user' | 'group';
  id: string;
  name: string;
}

interface Gate {
  name: string;
  type: 'invokeRESTAPI' | 'queryAzureMonitor' | 'evaluateArtifact' | 'invokeFunction';
  timeout: number; // minutes
  samplingInterval: number; // minutes
  minimumSuccessDuration: number; // minutes
  config: Record<string, any>;
}

// ============================================
// 2. Approval Configurations
// ============================================

const APPROVAL_POLICIES: Record<string, ApprovalPolicy> = {
  development: {
    type: 'automatic',
    approvers: [],
    timeout: 0,
    minimumApprovers: 0,
    allowSelfApproval: true,
    executionOrder: 'any',
  },
  staging: {
    type: 'manual',
    approvers: [
      { type: 'group', id: 'qa-team', name: 'QA Team' },
    ],
    timeout: 24,
    minimumApprovers: 1,
    allowSelfApproval: false,
    instructions: 'Review test results and approve for staging deployment',
    executionOrder: 'any',
  },
  production: {
    type: 'manual',
    approvers: [
      { type: 'group', id: 'qa-lead', name: 'QA Lead' },
      { type: 'group', id: 'release-managers', name: 'Release Managers' },
    ],
    timeout: 48,
    minimumApprovers: 2,
    allowSelfApproval: false,
    instructions: 'Ensure all tests pass, stakeholders notified, and release notes ready',
    executionOrder: 'sequence',
  },
};

// ============================================
// 3. Gate Configurations
// ============================================

const GATES: Gate[] = [
  {
    name: 'Check Test Results',
    type: 'invokeRESTAPI',
    timeout: 30,
    samplingInterval: 5,
    minimumSuccessDuration: 5,
    config: {
      url: 'https://dev.azure.com/org/project/_apis/test/runs?api-version=7.0',
      method: 'GET',
      successCriteria: 'eq(root[\'passedTests\'], root[\'totalTests\'])',
    },
  },
  {
    name: 'Check Azure Monitor Alerts',
    type: 'queryAzureMonitor',
    timeout: 60,
    samplingInterval: 10,
    minimumSuccessDuration: 10,
    config: {
      subscription: 'subscription-id',
      resourceGroup: 'rg-production',
      alertRule: 'critical-alerts',
      threshold: 0,
    },
  },
  {
    name: 'Invoke Quality Gate',
    type: 'invokeFunction',
    timeout: 15,
    samplingInterval: 5,
    minimumSuccessDuration: 5,
    config: {
      functionApp: 'quality-gate-function',
      functionName: 'CheckQuality',
      key: '$(FUNCTION_KEY)',
    },
  },
];

// ============================================
// 4. Pipeline with Approvals
// ============================================

const APPROVAL_PIPELINE_YAML = `
# azure-pipelines-approvals.yml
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

  - stage: Test
    dependsOn: Build
    jobs:
      - job: E2ETests
        pool:
          vmImage: 'ubuntu-latest'
        steps:
          - script: npx playwright test
          - task: PublishTestResults@2
            inputs:
              testResultsFormat: 'JUnit'
              testResultsFiles: '**/junit-results.xml'

  - stage: Deploy_Staging
    dependsOn: Test
    jobs:
      - deployment: DeployStaging
        environment: 'staging'  # Has manual approval configured
        pool:
          vmImage: 'ubuntu-latest'
        strategy:
          runOnce:
            deploy:
              steps:
                - script: echo "Deploying to staging"

  - stage: Deploy_Production
    dependsOn: Deploy_Staging
    condition: and(succeeded(), eq(variables['Build.SourceBranch'], 'refs/heads/main'))
    jobs:
      - deployment: DeployProd
        environment: 'production'  # Has multi-approver + gates
        pool:
          vmImage: 'ubuntu-latest'
        strategy:
          runOnce:
            preDeploy:
              steps:
                - script: echo "Pre-deployment checks"
            deploy:
              steps:
                - script: echo "Deploying to production"
            postRouteTraffic:
              steps:
                - script: echo "Running smoke tests"
`;

// ============================================
// 5. Approval Manager
// ============================================

class ApprovalManager {
  // Get approval policy for environment
  getPolicy(environment: string): ApprovalPolicy | undefined {
    return APPROVAL_POLICIES[environment];
  }

  // Check if approval is required
  requiresApproval(environment: string): boolean {
    const policy = this.getPolicy(environment);
    return policy?.type === 'manual';
  }

  // Get approvers for environment
  getApprovers(environment: string): Approver[] {
    const policy = this.getPolicy(environment);
    return policy?.approvers || [];
  }

  // Validate approval configuration
  validatePolicy(policy: ApprovalPolicy): string[] {
    const errors: string[] = [];

    if (policy.type === 'manual' && policy.approvers.length === 0) {
      errors.push('Manual approval requires at least one approver');
    }

    if (policy.minimumApprovers > policy.approvers.length) {
      errors.push('Minimum approvers exceeds available approvers');
    }

    if (policy.timeout <= 0 && policy.type === 'manual') {
      errors.push('Manual approval requires positive timeout');
    }

    return errors;
  }
}

// ============================================
// 6. Example Usage
// ============================================

function exampleApprovals(): void {
  console.log('='.repeat(50));
  console.log('✅ AZURE DEVOPS APPROVALS & GATES');
  console.log('='.repeat(50));

  // Approval policies
  console.log('\n1️⃣ Approval Policies:\n');
  const manager = new ApprovalManager();
  Object.keys(APPROVAL_POLICIES).forEach(env => {
    const policy = manager.getPolicy(env);
    console.log(`   ${env}:`);
    console.log(`     Type: ${policy?.type}`);
    console.log(`     Approvers: ${policy?.approvers.length || 0}`);
    console.log(`     Timeout: ${policy?.timeout}h`);
  });

  // Gates
  console.log('\n2️⃣ Automated Gates:\n');
  GATES.forEach(gate => {
    console.log(`   ${gate.name}`);
    console.log(`     Type: ${gate.type}`);
    console.log(`     Timeout: ${gate.timeout}min`);
  });

  // Validation
  console.log('\n3️⃣ Policy Validation:\n');
  const prodPolicy = APPROVAL_POLICIES.production;
  const errors = manager.validatePolicy(prodPolicy);
  console.log(`   Production policy: ${errors.length === 0 ? '✅ Valid' : '❌ Invalid'}`);

  // Best practices
  console.log('\n4️⃣ Best Practices:\n');
  console.log('   • Use groups instead of individuals');
  console.log('   • Set reasonable timeouts');
  console.log('   • Combine manual approvals with gates');
  console.log('   • Document approval instructions');
}

// Run example
exampleApprovals();

/**
 * EXERCISE:
 * 1. Configure manual approvals for staging
 * 2. Add automated gates for test results
 * 3. Set up multi-approver workflow
 * 4. Configure approval notifications
 * 5. Implement approval escalation
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What's the difference between approvals and gates?
 * A1: Approvals require human intervention.
 *     Gates are automated checks that run periodically.
 *     Both can be combined for comprehensive governance.
 *
 * Q2: How do you handle approval timeouts?
 * A2: Configure timeout in hours for approvals.
 *     Set up notifications before timeout.
 *     Consider escalation to backup approvers.
 */

/**
 * LEARNING:
 * - Approvals add human governance to pipelines
 * - Gates automate quality checks
 * - Combine both for robust deployment control
 * - Always set reasonable timeouts
 *
 * ONE LINER:
 * "Approvals: The human checkpoint in your pipeline."
 */

export { ApprovalManager, APPROVAL_POLICIES, GATES };
