/**
 * Lab 1195: Complete Azure DevOps Testing Framework
 *
 * CONCEPT:
 * This lab brings together all Azure DevOps components into a complete
 * test automation framework. It combines pipelines, test plans, artifacts,
 * environments, approvals, variables, and templates.
 *
 * BULLET POINTS:
 * - Complete Azure DevOps setup
 * - Enterprise pipeline architecture
 * - Test management integration
 * - Multi-environment deployment
 * - Best practices checklist
 *
 * EXAMPLES:
 * - Full CI/CD pipeline
 * - Enterprise test framework
 * - Production-ready setup
 */

// ============================================
// 1. Complete Pipeline Configuration
// ============================================

const COMPLETE_PIPELINE_YAML = `
# azure-pipelines-complete.yml
# Complete Playwright Test Automation Pipeline

trigger:
  branches:
    include:
      - main
      - develop
      - release/*
  paths:
    exclude:
      - '*.md'
      - 'docs/**'

pr:
  branches:
    include:
      - main
      - develop

schedules:
  - cron: '0 6 * * *'
    displayName: 'Daily 6 AM'
    branches:
      include:
        - main
    always: true

resources:
  repositories:
    - repository: templates
      type: git
      name: DevOps/pipeline-templates
      ref: refs/tags/v2.0

variables:
  - group: test-automation-common
  - name: PLAYWRIGHT_JUNIT_OUTPUT_NAME
    value: 'junit-results.xml'

stages:
  # Build Stage
  - stage: Build
    displayName: 'Build & Validate'
    jobs:
      - job: Build
        pool:
          vmImage: 'ubuntu-latest'
        steps:
          - task: NodeTool@0
            inputs:
              versionSpec: '\$(NODE_VERSION)'
          - script: npm ci
          - script: npm run lint
          - script: npm run build
          - script: npm run test:unit

  # Development Testing
  - stage: Test_Dev
    displayName: 'Test - Development'
    dependsOn: Build
    variables:
      - group: test-automation-dev
    jobs:
      - template: templates/jobs/e2e-tests.yml@templates
        parameters:
          environment: 'development'
          baseUrl: '\$(BASE_URL)'
          browsers: ['chromium']
          parallel: false

  # Staging Testing (with approval)
  - stage: Test_Staging
    displayName: 'Test - Staging'
    dependsOn: Test_Dev
    condition: and(succeeded(), in(variables['Build.SourceBranch'], 'refs/heads/main', 'refs/heads/develop'))
    variables:
      - group: test-automation-staging
    jobs:
      - template: templates/jobs/e2e-tests.yml@templates
        parameters:
          environment: 'staging'
          baseUrl: '\$(BASE_URL)'
          browsers: ['chromium', 'firefox', 'webkit']
          parallel: true

  # Production Smoke Tests
  - stage: Smoke_Prod
    displayName: 'Smoke - Production'
    dependsOn: Test_Staging
    condition: and(succeeded(), eq(variables['Build.SourceBranch'], 'refs/heads/main'))
    jobs:
      - deployment: SmokeTests
        environment: 'production'
        pool:
          vmImage: 'ubuntu-latest'
        strategy:
          runOnce:
            deploy:
              steps:
                - script: npx playwright test --grep @smoke
                  env:
                    BASE_URL: 'https://example.com'
`;

// ============================================
// 2. Azure DevOps Framework
// ============================================

interface AzureDevOpsConfig {
  organization: string;
  project: string;
  pipelines: PipelineConfig[];
  variableGroups: string[];
  environments: EnvironmentConfig[];
  testPlans: TestPlanConfig[];
}

interface PipelineConfig {
  name: string;
  path: string;
  triggers: string[];
}

interface EnvironmentConfig {
  name: string;
  approvers: string[];
  checks: string[];
}

interface TestPlanConfig {
  name: string;
  suites: string[];
}

class AzureDevOpsFramework {
  private config: AzureDevOpsConfig;

  constructor(config: AzureDevOpsConfig) {
    this.config = config;
  }

  // Initialize framework
  async initialize(): Promise<void> {
    console.log('🔧 Initializing Azure DevOps Framework...');
    console.log(`   Organization: ${this.config.organization}`);
    console.log(`   Project: ${this.config.project}`);

    // Validate configuration
    await this.validateConfig();

    console.log('   ✅ Framework initialized');
  }

  // Validate configuration
  private async validateConfig(): Promise<void> {
    console.log('   🔍 Validating configuration...');

    // Check pipelines
    if (this.config.pipelines.length === 0) {
      console.warn('   ⚠️ No pipelines configured');
    }

    // Check environments
    if (this.config.environments.length === 0) {
      console.warn('   ⚠️ No environments configured');
    }

    console.log('   ✅ Configuration valid');
  }

  // Get pipeline status
  async getPipelineStatus(pipelineName: string): Promise<string> {
    console.log(`📊 Getting status for pipeline: ${pipelineName}`);
    // Mock - use Azure DevOps REST API
    return 'succeeded';
  }

  // Trigger pipeline
  async triggerPipeline(pipelineName: string, parameters?: Record<string, string>): Promise<number> {
    console.log(`🚀 Triggering pipeline: ${pipelineName}`);
    // Mock - returns build ID
    return 12345;
  }

  // Get test results
  async getTestResults(buildId: number): Promise<{
    total: number;
    passed: number;
    failed: number;
  }> {
    console.log(`📋 Getting test results for build: ${buildId}`);
    // Mock
    return { total: 100, passed: 98, failed: 2 };
  }
}

// ============================================
// 3. Setup Checklist
// ============================================

const AZURE_DEVOPS_CHECKLIST = {
  pipelines: [
    '[ ] Create main pipeline YAML',
    '[ ] Set up pipeline templates',
    '[ ] Configure triggers (push, PR, schedule)',
    '[ ] Add parallel browser testing',
    '[ ] Configure artifact publishing',
  ],
  variableGroups: [
    '[ ] Create common variable group',
    '[ ] Create environment-specific groups',
    '[ ] Link Azure Key Vault for secrets',
    '[ ] Set pipeline permissions',
  ],
  environments: [
    '[ ] Create dev, staging, prod environments',
    '[ ] Configure approval gates',
    '[ ] Set up deployment checks',
    '[ ] Add environment variables',
  ],
  testPlans: [
    '[ ] Create test plan structure',
    '[ ] Link automated tests to test cases',
    '[ ] Configure test result publishing',
    '[ ] Set up test run reporting',
  ],
  security: [
    '[ ] Use service connections for deployments',
    '[ ] Restrict branch policies',
    '[ ] Enable audit logging',
    '[ ] Configure RBAC permissions',
  ],
};

// ============================================
// 4. Example Configuration
// ============================================

const EXAMPLE_CONFIG: AzureDevOpsConfig = {
  organization: 'myorg',
  project: 'test-automation',
  pipelines: [
    { name: 'playwright-tests', path: '/pipelines/playwright.yml', triggers: ['main', 'develop'] },
    { name: 'nightly-tests', path: '/pipelines/nightly.yml', triggers: ['schedule'] },
  ],
  variableGroups: [
    'test-automation-common',
    'test-automation-dev',
    'test-automation-staging',
    'test-automation-secrets',
  ],
  environments: [
    { name: 'development', approvers: [], checks: [] },
    { name: 'staging', approvers: ['qa-team'], checks: ['test-pass'] },
    { name: 'production', approvers: ['qa-lead', 'release-manager'], checks: ['test-pass', 'business-hours'] },
  ],
  testPlans: [
    { name: 'Sprint Tests', suites: ['Smoke', 'Regression', 'E2E'] },
  ],
};

// ============================================
// 5. Example Usage
// ============================================

async function exampleCompleteAzure(): Promise<void> {
  console.log('='.repeat(50));
  console.log('🔧 COMPLETE AZURE DEVOPS FRAMEWORK');
  console.log('='.repeat(50));

  // Initialize framework
  console.log('\n1️⃣ Framework Initialization:\n');
  const framework = new AzureDevOpsFramework(EXAMPLE_CONFIG);
  await framework.initialize();

  // Configuration overview
  console.log('\n2️⃣ Configuration Overview:\n');
  console.log(`   Pipelines: ${EXAMPLE_CONFIG.pipelines.length}`);
  console.log(`   Variable Groups: ${EXAMPLE_CONFIG.variableGroups.length}`);
  console.log(`   Environments: ${EXAMPLE_CONFIG.environments.length}`);

  // Checklist
  console.log('\n3️⃣ Setup Checklist:\n');
  console.log('   Pipelines:');
  AZURE_DEVOPS_CHECKLIST.pipelines.slice(0, 3).forEach(item => {
    console.log(`     ${item}`);
  });

  // Best practices
  console.log('\n4️⃣ Best Practices:\n');
  console.log('   • Use YAML pipelines for version control');
  console.log('   • Implement templates for reusability');
  console.log('   • Configure approvals for sensitive environments');
  console.log('   • Integrate with Test Plans for traceability');
}

// Run example
exampleCompleteAzure();

/**
 * EXERCISE:
 * 1. Set up complete Azure DevOps project
 * 2. Create pipeline with all stages
 * 3. Configure environments with approvals
 * 4. Link Test Plans to automated tests
 * 5. Implement monitoring and alerts
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you structure a large test automation project in Azure DevOps?
 * A1: Use templates for reusable components.
 *     Separate pipelines by purpose (CI, nightly, release).
 *     Use variable groups for configuration.
 *     Implement environments for deployment control.
 *
 * Q2: How do you handle test failures in production pipelines?
 * A2: Configure alerts for failed pipelines.
 *     Use gates to prevent deployment on test failure.
 *     Implement automatic rollback strategies.
 */

/**
 * LEARNING:
 * - Azure DevOps provides complete CI/CD capabilities
 * - Templates and variable groups enable reusability
 * - Environments and approvals add governance
 * - Test Plans integration provides traceability
 *
 * ONE LINER:
 * "Azure DevOps: Your complete test automation platform."
 */

export { AzureDevOpsFramework, EXAMPLE_CONFIG, AZURE_DEVOPS_CHECKLIST };
