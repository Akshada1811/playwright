/**
 * Lab 1187: Azure DevOps Introduction for Test Automation
 *
 * CONCEPT:
 * Azure DevOps provides integrated tools for CI/CD, test management,
 * and project tracking. For test automation, it offers Pipelines for
 * running tests, Test Plans for manual testing, and Artifacts for
 * storing test reports.
 *
 * BULLET POINTS:
 * - Azure Pipelines: CI/CD for running automated tests
 * - Azure Test Plans: Manual and exploratory testing
 * - Azure Repos: Git repositories for test code
 * - Azure Artifacts: Store test reports and packages
 * - Azure Boards: Track test-related work items
 *
 * EXAMPLES:
 * - Run Playwright tests in Azure Pipeline
 * - Publish test results to Azure DevOps
 * - Integrate with Azure Test Plans
 */

import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

// ============================================
// 1. Azure DevOps Configuration
// ============================================

interface AzureDevOpsConfig {
  organization: string;
  project: string;
  personalAccessToken: string;
}

interface PipelineRun {
  id: number;
  name: string;
  state: 'inProgress' | 'completed' | 'canceling';
  result?: 'succeeded' | 'failed' | 'canceled';
  createdDate: string;
  finishedDate?: string;
}

interface TestRun {
  id: number;
  name: string;
  state: 'InProgress' | 'Completed' | 'Aborted';
  totalTests: number;
  passedTests: number;
  failedTests: number;
  startedDate: string;
  completedDate?: string;
}

// ============================================
// 2. Azure DevOps API Client
// ============================================

class AzureDevOpsClient {
  private config: AzureDevOpsConfig;
  private baseUrl: string;

  constructor(config: AzureDevOpsConfig) {
    this.config = config;
    this.baseUrl = `https://dev.azure.com/${config.organization}/${config.project}`;
  }

  // Make API request
  private async request<T>(
    endpoint: string,
    method: string = 'GET',
    body?: any
  ): Promise<T> {
    const url = `${this.baseUrl}/_apis/${endpoint}?api-version=7.0`;
    const auth = Buffer.from(`:${this.config.personalAccessToken}`).toString('base64');

    const response = await fetch(url, {
      method,
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      throw new Error(`Azure DevOps API error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  // Get pipeline runs
  async getPipelineRuns(pipelineId: number): Promise<PipelineRun[]> {
    const result = await this.request<{ value: PipelineRun[] }>(
      `pipelines/${pipelineId}/runs`
    );
    return result.value;
  }

  // Trigger pipeline run
  async triggerPipeline(
    pipelineId: number,
    branch: string = 'main',
    variables?: Record<string, string>
  ): Promise<PipelineRun> {
    const body = {
      resources: {
        repositories: {
          self: { refName: `refs/heads/${branch}` },
        },
      },
      variables: variables
        ? Object.fromEntries(
            Object.entries(variables).map(([key, value]) => [key, { value }])
          )
        : undefined,
    };

    return this.request<PipelineRun>(
      `pipelines/${pipelineId}/runs`,
      'POST',
      body
    );
  }

  // Get test runs
  async getTestRuns(): Promise<TestRun[]> {
    const result = await this.request<{ value: TestRun[] }>('test/runs');
    return result.value;
  }

  // Create test run
  async createTestRun(
    name: string,
    planId: number,
    pointIds: number[]
  ): Promise<TestRun> {
    return this.request<TestRun>('test/runs', 'POST', {
      name,
      plan: { id: planId },
      pointIds,
      automated: true,
    });
  }

  // Update test results
  async updateTestResults(
    runId: number,
    results: Array<{
      testCaseId: number;
      outcome: 'Passed' | 'Failed' | 'Blocked';
      errorMessage?: string;
      durationInMs?: number;
    }>
  ): Promise<void> {
    await this.request(`test/runs/${runId}/results`, 'PATCH', results);
  }

  // Complete test run
  async completeTestRun(runId: number): Promise<void> {
    await this.request(`test/runs/${runId}`, 'PATCH', {
      state: 'Completed',
    });
  }
}

// ============================================
// 3. Azure Pipeline YAML Generator
// ============================================

class AzurePipelineGenerator {
  // Generate Playwright pipeline YAML
  static generatePlaywrightPipeline(options: {
    nodeVersion?: string;
    browsers?: string[];
    testCommand?: string;
    publishResults?: boolean;
  }): string {
    const nodeVersion = options.nodeVersion || '18';
    const browsers = options.browsers || ['chromium'];
    const testCommand = options.testCommand || 'npx playwright test';

    return `# Azure Pipeline for Playwright Tests
trigger:
  - main
  - develop

pool:
  vmImage: 'ubuntu-latest'

variables:
  CI: 'true'

stages:
  - stage: Test
    displayName: 'Run Playwright Tests'
    jobs:
      - job: PlaywrightTests
        displayName: 'Playwright Tests'
        strategy:
          matrix:
${browsers.map(browser => `            ${browser}:
              BROWSER: '${browser}'`).join('\n')}
        steps:
          - task: NodeTool@0
            inputs:
              versionSpec: '${nodeVersion}'
            displayName: 'Install Node.js'

          - script: npm ci
            displayName: 'Install dependencies'

          - script: npx playwright install --with-deps $(BROWSER)
            displayName: 'Install Playwright browsers'

          - script: ${testCommand} --project=$(BROWSER)
            displayName: 'Run Playwright tests'
            continueOnError: true

          - task: PublishTestResults@2
            inputs:
              testResultsFormat: 'JUnit'
              testResultsFiles: '**/test-results/*.xml'
              mergeTestResults: true
              testRunTitle: 'Playwright Tests - $(BROWSER)'
            condition: always()
            displayName: 'Publish test results'

          - task: PublishPipelineArtifact@1
            inputs:
              targetPath: 'playwright-report'
              artifact: 'playwright-report-$(BROWSER)'
            condition: always()
            displayName: 'Publish Playwright report'
`;
  }

  // Generate parallel sharded pipeline
  static generateShardedPipeline(shardCount: number): string {
    const shards = Array.from({ length: shardCount }, (_, i) => i + 1);

    return `# Sharded Playwright Pipeline
trigger:
  - main

pool:
  vmImage: 'ubuntu-latest'

stages:
  - stage: Test
    jobs:
${shards.map(shard => `      - job: Shard${shard}
        displayName: 'Shard ${shard}/${shardCount}'
        steps:
          - task: NodeTool@0
            inputs:
              versionSpec: '18'
          - script: npm ci
          - script: npx playwright install --with-deps
          - script: npx playwright test --shard=${shard}/${shardCount}
          - task: PublishTestResults@2
            inputs:
              testResultsFormat: 'JUnit'
              testResultsFiles: '**/test-results/*.xml'
            condition: always()
`).join('\n')}
`;
  }
}

// ============================================
// 4. Test Results Publisher
// ============================================

class AzureTestResultsPublisher {
  private client: AzureDevOpsClient;

  constructor(config: AzureDevOpsConfig) {
    this.client = new AzureDevOpsClient(config);
  }

  // Publish Playwright results to Azure Test Plans
  async publishResults(
    testPlanId: number,
    results: Array<{
      testCaseId: number;
      passed: boolean;
      duration: number;
      error?: string;
    }>
  ): Promise<void> {
    // Create test run
    const testRun = await this.client.createTestRun(
      `Playwright Run ${new Date().toISOString()}`,
      testPlanId,
      results.map(r => r.testCaseId)
    );

    console.log(`📋 Created test run: ${testRun.id}`);

    // Update results
    await this.client.updateTestResults(
      testRun.id,
      results.map(r => ({
        testCaseId: r.testCaseId,
        outcome: r.passed ? 'Passed' : 'Failed',
        errorMessage: r.error,
        durationInMs: r.duration,
      }))
    );

    // Complete run
    await this.client.completeTestRun(testRun.id);

    console.log(`✅ Published ${results.length} test results`);
  }
}

// ============================================
// 5. Example Usage
// ============================================

async function setupAzureDevOps() {
  const config: AzureDevOpsConfig = {
    organization: 'my-org',
    project: 'my-project',
    personalAccessToken: process.env.AZURE_DEVOPS_PAT || '',
  };

  const client = new AzureDevOpsClient(config);

  // Trigger pipeline
  const run = await client.triggerPipeline(123, 'main', {
    TEST_ENV: 'staging',
  });
  console.log(`🚀 Triggered pipeline run: ${run.id}`);

  // Generate pipeline YAML
  const pipelineYaml = AzurePipelineGenerator.generatePlaywrightPipeline({
    nodeVersion: '18',
    browsers: ['chromium', 'firefox', 'webkit'],
    publishResults: true,
  });
  console.log('Generated pipeline:\n', pipelineYaml);
}

/**
 * EXERCISE:
 * 1. Set up Azure DevOps project for test automation
 * 2. Create pipeline for running Playwright tests
 * 3. Configure test result publishing
 * 4. Set up parallel test execution with sharding
 * 5. Integrate with Azure Test Plans
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you run Playwright tests in Azure Pipelines?
 * A1: Use ubuntu-latest agent, install Node.js and Playwright,
 *     run tests with npx playwright test, and publish results
 *     with PublishTestResults@2 task.
 *
 * Q2: How do you parallelize tests in Azure Pipelines?
 * A2: Use matrix strategy for browser parallelization, or
 *     multiple jobs with --shard flag for test sharding.
 *     Each shard runs a subset of tests.
 */

/**
 * LEARNING:
 * - Azure Pipelines runs tests on every commit
 * - Use matrix strategy for cross-browser testing
 * - Publish test results for visibility
 * - Integrate with Azure Test Plans for traceability
 *
 * ONE LINER:
 * "Azure DevOps: Your complete test automation platform."
 */

export { AzureDevOpsClient, AzurePipelineGenerator, AzureTestResultsPublisher };
