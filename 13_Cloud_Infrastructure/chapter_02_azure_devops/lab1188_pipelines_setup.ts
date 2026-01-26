/**
 * Lab 1188: Azure DevOps Pipelines Setup for Playwright
 *
 * CONCEPT:
 * Azure DevOps Pipelines provides CI/CD capabilities for running Playwright
 * tests. This lab covers pipeline configuration, agent setup, and best
 * practices for test automation in Azure DevOps.
 *
 * BULLET POINTS:
 * - YAML pipeline configuration
 * - Microsoft-hosted vs self-hosted agents
 * - Parallel test execution
 * - Test result publishing
 * - Pipeline triggers and schedules
 *
 * EXAMPLES:
 * - Basic Playwright pipeline
 * - Multi-stage pipeline
 * - Parallel test execution
 */

// ============================================
// 1. Basic Pipeline Configuration
// ============================================

const BASIC_PIPELINE_YAML = `
# azure-pipelines.yml
trigger:
  branches:
    include:
      - main
      - develop
  paths:
    exclude:
      - '*.md'
      - 'docs/**'

pr:
  branches:
    include:
      - main

pool:
  vmImage: 'ubuntu-latest'

variables:
  NODE_VERSION: '20.x'
  CI: 'true'

stages:
  - stage: Test
    displayName: 'Run Playwright Tests'
    jobs:
      - job: PlaywrightTests
        displayName: 'Playwright E2E Tests'
        steps:
          - task: NodeTool@0
            displayName: 'Install Node.js'
            inputs:
              versionSpec: '\$(NODE_VERSION)'

          - script: npm ci
            displayName: 'Install dependencies'

          - script: npx playwright install --with-deps
            displayName: 'Install Playwright browsers'

          - script: npx playwright test
            displayName: 'Run Playwright tests'
            env:
              BASE_URL: '\$(BASE_URL)'

          - task: PublishTestResults@2
            displayName: 'Publish test results'
            condition: always()
            inputs:
              testResultsFormat: 'JUnit'
              testResultsFiles: '**/test-results.xml'
              mergeTestResults: true
              testRunTitle: 'Playwright Tests'

          - task: PublishPipelineArtifact@1
            displayName: 'Publish test artifacts'
            condition: always()
            inputs:
              targetPath: 'playwright-report'
              artifact: 'playwright-report'
`;

// ============================================
// 2. Multi-Stage Pipeline
// ============================================

const MULTI_STAGE_PIPELINE_YAML = `
# azure-pipelines-multistage.yml
trigger:
  - main

stages:
  - stage: Build
    displayName: 'Build & Lint'
    jobs:
      - job: Build
        pool:
          vmImage: 'ubuntu-latest'
        steps:
          - task: NodeTool@0
            inputs:
              versionSpec: '20.x'
          - script: npm ci
          - script: npm run lint
          - script: npm run build

  - stage: Test_Dev
    displayName: 'Test - Development'
    dependsOn: Build
    jobs:
      - job: E2ETests
        pool:
          vmImage: 'ubuntu-latest'
        steps:
          - template: templates/playwright-tests.yml
            parameters:
              environment: 'dev'
              baseUrl: 'https://dev.example.com'

  - stage: Test_Staging
    displayName: 'Test - Staging'
    dependsOn: Test_Dev
    condition: and(succeeded(), eq(variables['Build.SourceBranch'], 'refs/heads/main'))
    jobs:
      - job: E2ETests
        pool:
          vmImage: 'ubuntu-latest'
        steps:
          - template: templates/playwright-tests.yml
            parameters:
              environment: 'staging'
              baseUrl: 'https://staging.example.com'

  - stage: Deploy_Prod
    displayName: 'Deploy to Production'
    dependsOn: Test_Staging
    condition: succeeded()
    jobs:
      - deployment: DeployProd
        environment: 'production'
        strategy:
          runOnce:
            deploy:
              steps:
                - script: echo "Deploying to production"
`;

// ============================================
// 3. Parallel Test Execution
// ============================================

const PARALLEL_PIPELINE_YAML = `
# azure-pipelines-parallel.yml
trigger:
  - main

pool:
  vmImage: 'ubuntu-latest'

strategy:
  matrix:
    chromium:
      BROWSER: 'chromium'
    firefox:
      BROWSER: 'firefox'
    webkit:
      BROWSER: 'webkit'
  maxParallel: 3

steps:
  - task: NodeTool@0
    inputs:
      versionSpec: '20.x'

  - script: npm ci
    displayName: 'Install dependencies'

  - script: npx playwright install --with-deps \$(BROWSER)
    displayName: 'Install \$(BROWSER)'

  - script: npx playwright test --project=\$(BROWSER)
    displayName: 'Run tests on \$(BROWSER)'

  - task: PublishTestResults@2
    condition: always()
    inputs:
      testResultsFormat: 'JUnit'
      testResultsFiles: '**/test-results.xml'
      testRunTitle: 'Playwright - \$(BROWSER)'
`;

// ============================================
// 4. Pipeline Configuration Helper
// ============================================

interface PipelineConfig {
  trigger: {
    branches: string[];
    paths?: { include?: string[]; exclude?: string[] };
  };
  pool: {
    vmImage?: string;
    name?: string;
  };
  variables: Record<string, string>;
  stages: PipelineStage[];
}

interface PipelineStage {
  name: string;
  displayName: string;
  dependsOn?: string[];
  condition?: string;
  jobs: PipelineJob[];
}

interface PipelineJob {
  name: string;
  displayName: string;
  steps: PipelineStep[];
}

interface PipelineStep {
  task?: string;
  script?: string;
  displayName: string;
  inputs?: Record<string, any>;
  condition?: string;
}

class PipelineConfigGenerator {
  // Generate basic Playwright pipeline
  static generatePlaywrightPipeline(options: {
    nodeVersion: string;
    browsers: string[];
    baseUrl: string;
  }): string {
    return `
trigger:
  - main

pool:
  vmImage: 'ubuntu-latest'

variables:
  NODE_VERSION: '${options.nodeVersion}'
  BASE_URL: '${options.baseUrl}'

steps:
  - task: NodeTool@0
    inputs:
      versionSpec: '\$(NODE_VERSION)'

  - script: npm ci
    displayName: 'Install dependencies'

  - script: npx playwright install --with-deps ${options.browsers.join(' ')}
    displayName: 'Install browsers'

  - script: npx playwright test
    displayName: 'Run Playwright tests'
    env:
      BASE_URL: '\$(BASE_URL)'

  - task: PublishTestResults@2
    condition: always()
    inputs:
      testResultsFormat: 'JUnit'
      testResultsFiles: '**/test-results.xml'

  - task: PublishPipelineArtifact@1
    condition: always()
    inputs:
      targetPath: 'playwright-report'
      artifact: 'playwright-report'
`;
  }
}

// ============================================
// 5. Example Usage
// ============================================

function examplePipelinesSetup(): void {
  console.log('='.repeat(50));
  console.log('🔧 AZURE DEVOPS PIPELINES SETUP');
  console.log('='.repeat(50));

  // Basic pipeline
  console.log('\n1️⃣ Basic Pipeline Structure:\n');
  console.log('   trigger: main, develop');
  console.log('   pool: ubuntu-latest');
  console.log('   steps: install → test → publish');

  // Multi-stage
  console.log('\n2️⃣ Multi-Stage Pipeline:\n');
  console.log('   Build → Test Dev → Test Staging → Deploy Prod');

  // Parallel execution
  console.log('\n3️⃣ Parallel Execution:\n');
  console.log('   Matrix: chromium, firefox, webkit');
  console.log('   maxParallel: 3');

  // Generate pipeline
  console.log('\n4️⃣ Generated Pipeline:\n');
  const pipeline = PipelineConfigGenerator.generatePlaywrightPipeline({
    nodeVersion: '20.x',
    browsers: ['chromium', 'firefox'],
    baseUrl: 'https://example.com',
  });
  console.log(pipeline.split('\n').slice(0, 10).join('\n'));
  console.log('   ...');
}

// Run example
examplePipelinesSetup();

/**
 * EXERCISE:
 * 1. Create basic Playwright pipeline
 * 2. Add parallel browser testing
 * 3. Configure multi-stage pipeline
 * 4. Set up test result publishing
 * 5. Add scheduled test runs
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you run tests in parallel across browsers?
 * A1: Use matrix strategy with browser names.
 *     Set maxParallel to control concurrency.
 *
 * Q2: How do you handle flaky tests in pipelines?
 * A2: Use Playwright's built-in retries.
 *     Configure test.retries in playwright.config.ts.
 */

/**
 * LEARNING:
 * - YAML pipelines are version-controlled
 * - Matrix strategy enables parallel execution
 * - Multi-stage pipelines support complex workflows
 * - Always publish test results and artifacts
 *
 * ONE LINER:
 * "Azure Pipelines: Your tests, automated and scaled."
 */

export { PipelineConfigGenerator, BASIC_PIPELINE_YAML, PARALLEL_PIPELINE_YAML };
