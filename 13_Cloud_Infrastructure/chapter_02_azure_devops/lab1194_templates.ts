/**
 * Lab 1194: Azure DevOps Pipeline Templates
 *
 * CONCEPT:
 * Pipeline templates in Azure DevOps enable reusable pipeline components.
 * They reduce duplication, enforce standards, and simplify maintenance
 * across multiple pipelines and projects.
 *
 * BULLET POINTS:
 * - Step templates
 * - Job templates
 * - Stage templates
 * - Template parameters
 * - Template repositories
 *
 * EXAMPLES:
 * - Reusable Playwright test steps
 * - Standard CI/CD stages
 * - Cross-project templates
 */

// ============================================
// 1. Step Template
// ============================================

const STEP_TEMPLATE_YAML = `
# templates/steps/playwright-tests.yml
parameters:
  - name: nodeVersion
    type: string
    default: '20.x'
  - name: browsers
    type: object
    default:
      - chromium
  - name: baseUrl
    type: string
  - name: retries
    type: number
    default: 2

steps:
  - task: NodeTool@0
    displayName: 'Install Node.js \${{ parameters.nodeVersion }}'
    inputs:
      versionSpec: '\${{ parameters.nodeVersion }}'

  - script: npm ci
    displayName: 'Install dependencies'

  - script: npx playwright install --with-deps \${{ join(' ', parameters.browsers) }}
    displayName: 'Install Playwright browsers'

  - script: npx playwright test --retries=\${{ parameters.retries }}
    displayName: 'Run Playwright tests'
    env:
      BASE_URL: \${{ parameters.baseUrl }}
      CI: 'true'

  - task: PublishTestResults@2
    displayName: 'Publish test results'
    condition: always()
    inputs:
      testResultsFormat: 'JUnit'
      testResultsFiles: '**/junit-results.xml'
      mergeTestResults: true

  - task: PublishPipelineArtifact@1
    displayName: 'Publish Playwright report'
    condition: always()
    inputs:
      targetPath: 'playwright-report'
      artifact: 'playwright-report-\${{ join("-", parameters.browsers) }}'
`;

// ============================================
// 2. Job Template
// ============================================

const JOB_TEMPLATE_YAML = `
# templates/jobs/e2e-tests.yml
parameters:
  - name: environment
    type: string
  - name: baseUrl
    type: string
  - name: browsers
    type: object
    default:
      - chromium
      - firefox
  - name: parallel
    type: boolean
    default: true

jobs:
  - \${{ if eq(parameters.parallel, true) }}:
    - \${{ each browser in parameters.browsers }}:
      - job: Test_\${{ browser }}
        displayName: 'E2E Tests - \${{ browser }}'
        pool:
          vmImage: 'ubuntu-latest'
        steps:
          - template: ../steps/playwright-tests.yml
            parameters:
              browsers:
                - \${{ browser }}
              baseUrl: \${{ parameters.baseUrl }}

  - \${{ if eq(parameters.parallel, false) }}:
    - job: Test_All
      displayName: 'E2E Tests - All Browsers'
      pool:
        vmImage: 'ubuntu-latest'
      steps:
        - template: ../steps/playwright-tests.yml
          parameters:
            browsers: \${{ parameters.browsers }}
            baseUrl: \${{ parameters.baseUrl }}
`;

// ============================================
// 3. Stage Template
// ============================================

const STAGE_TEMPLATE_YAML = `
# templates/stages/test-and-deploy.yml
parameters:
  - name: environment
    type: string
  - name: baseUrl
    type: string
  - name: requiresApproval
    type: boolean
    default: false

stages:
  - stage: Test_\${{ parameters.environment }}
    displayName: 'Test - \${{ parameters.environment }}'
    jobs:
      - template: ../jobs/e2e-tests.yml
        parameters:
          environment: \${{ parameters.environment }}
          baseUrl: \${{ parameters.baseUrl }}

  - stage: Deploy_\${{ parameters.environment }}
    displayName: 'Deploy - \${{ parameters.environment }}'
    dependsOn: Test_\${{ parameters.environment }}
    condition: succeeded()
    jobs:
      - deployment: Deploy
        environment: \${{ parameters.environment }}
        pool:
          vmImage: 'ubuntu-latest'
        strategy:
          runOnce:
            deploy:
              steps:
                - script: echo "Deploying to \${{ parameters.environment }}"
`;

// ============================================
// 4. Using Templates
// ============================================

const MAIN_PIPELINE_YAML = `
# azure-pipelines.yml
trigger:
  - main

resources:
  repositories:
    - repository: templates
      type: git
      name: DevOps/pipeline-templates
      ref: refs/heads/main

stages:
  - stage: Build
    jobs:
      - job: Build
        pool:
          vmImage: 'ubuntu-latest'
        steps:
          - script: npm ci && npm run build

  # Use stage template for dev
  - template: templates/stages/test-and-deploy.yml@templates
    parameters:
      environment: 'development'
      baseUrl: 'https://dev.example.com'

  # Use stage template for staging
  - template: templates/stages/test-and-deploy.yml@templates
    parameters:
      environment: 'staging'
      baseUrl: 'https://staging.example.com'
      requiresApproval: true

  # Use stage template for production
  - template: templates/stages/test-and-deploy.yml@templates
    parameters:
      environment: 'production'
      baseUrl: 'https://example.com'
      requiresApproval: true
`;

// ============================================
// 5. Template Types
// ============================================

interface PipelineTemplate {
  name: string;
  type: 'step' | 'job' | 'stage' | 'variable';
  path: string;
  parameters: TemplateParameter[];
  description: string;
}

interface TemplateParameter {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'object';
  default?: any;
  required: boolean;
}

const TEMPLATES: PipelineTemplate[] = [
  {
    name: 'playwright-tests',
    type: 'step',
    path: 'templates/steps/playwright-tests.yml',
    description: 'Reusable Playwright test steps',
    parameters: [
      { name: 'nodeVersion', type: 'string', default: '20.x', required: false },
      { name: 'browsers', type: 'object', default: ['chromium'], required: false },
      { name: 'baseUrl', type: 'string', required: true },
      { name: 'retries', type: 'number', default: 2, required: false },
    ],
  },
  {
    name: 'e2e-tests',
    type: 'job',
    path: 'templates/jobs/e2e-tests.yml',
    description: 'E2E test job with browser matrix',
    parameters: [
      { name: 'environment', type: 'string', required: true },
      { name: 'baseUrl', type: 'string', required: true },
      { name: 'browsers', type: 'object', default: ['chromium', 'firefox'], required: false },
      { name: 'parallel', type: 'boolean', default: true, required: false },
    ],
  },
  {
    name: 'test-and-deploy',
    type: 'stage',
    path: 'templates/stages/test-and-deploy.yml',
    description: 'Complete test and deploy stage',
    parameters: [
      { name: 'environment', type: 'string', required: true },
      { name: 'baseUrl', type: 'string', required: true },
      { name: 'requiresApproval', type: 'boolean', default: false, required: false },
    ],
  },
];

// ============================================
// 6. Example Usage
// ============================================

function exampleTemplates(): void {
  console.log('='.repeat(50));
  console.log('📋 AZURE DEVOPS PIPELINE TEMPLATES');
  console.log('='.repeat(50));

  // Template types
  console.log('\n1️⃣ Template Types:\n');
  TEMPLATES.forEach(template => {
    console.log(`   ${template.name} (${template.type})`);
    console.log(`     Path: ${template.path}`);
    console.log(`     Params: ${template.parameters.length}`);
  });

  // Template hierarchy
  console.log('\n2️⃣ Template Hierarchy:\n');
  console.log('   Stage Template');
  console.log('   └── Job Template');
  console.log('       └── Step Template');

  // Parameters
  console.log('\n3️⃣ Step Template Parameters:\n');
  const stepTemplate = TEMPLATES.find(t => t.name === 'playwright-tests');
  stepTemplate?.parameters.forEach(param => {
    console.log(`   ${param.name}: ${param.type}${param.required ? ' (required)' : ''}`);
  });

  // Best practices
  console.log('\n4️⃣ Best Practices:\n');
  console.log('   • Store templates in dedicated repository');
  console.log('   • Version templates with tags');
  console.log('   • Document all parameters');
  console.log('   • Use sensible defaults');
}

// Run example
exampleTemplates();

/**
 * EXERCISE:
 * 1. Create step template for Playwright tests
 * 2. Create job template with browser matrix
 * 3. Create stage template for test and deploy
 * 4. Set up template repository
 * 5. Use templates in main pipeline
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you share templates across projects?
 * A1: Store templates in a dedicated repository.
 *     Reference using resources.repositories.
 *     Use @alias syntax to reference templates.
 *
 * Q2: How do you version templates?
 * A2: Use Git tags for versioning.
 *     Reference specific versions with ref: refs/tags/v1.0.
 *     Test template changes before updating consumers.
 */

/**
 * LEARNING:
 * - Templates reduce pipeline duplication
 * - Step, job, and stage templates serve different purposes
 * - Parameters make templates flexible
 * - Template repositories enable cross-project sharing
 *
 * ONE LINER:
 * "Templates: Write once, use everywhere."
 */

export { TEMPLATES, STEP_TEMPLATE_YAML, JOB_TEMPLATE_YAML, STAGE_TEMPLATE_YAML };
