/**
 * Lab 1190: Azure DevOps Artifacts for Test Automation
 *
 * CONCEPT:
 * Azure Artifacts provides package management and artifact storage.
 * For test automation, it's used to store test reports, screenshots,
 * videos, and other test artifacts for later analysis.
 *
 * BULLET POINTS:
 * - Pipeline artifacts vs Azure Artifacts
 * - Publishing test reports
 * - Storing screenshots and videos
 * - Artifact retention policies
 * - Downloading artifacts
 *
 * EXAMPLES:
 * - Publish Playwright report
 * - Store test screenshots
 * - Share artifacts across stages
 */

// ============================================
// 1. Pipeline Artifacts Configuration
// ============================================

const PUBLISH_ARTIFACTS_YAML = `
# Publishing artifacts in Azure Pipelines

steps:
  # Run Playwright tests
  - script: npx playwright test
    displayName: 'Run Playwright tests'
    continueOnError: true

  # Publish HTML report
  - task: PublishPipelineArtifact@1
    displayName: 'Publish Playwright Report'
    condition: always()
    inputs:
      targetPath: 'playwright-report'
      artifact: 'playwright-report'
      publishLocation: 'pipeline'

  # Publish test results (screenshots, videos, traces)
  - task: PublishPipelineArtifact@1
    displayName: 'Publish Test Results'
    condition: always()
    inputs:
      targetPath: 'test-results'
      artifact: 'test-results'
      publishLocation: 'pipeline'

  # Publish JUnit results for Azure DevOps integration
  - task: PublishTestResults@2
    displayName: 'Publish Test Results to Azure DevOps'
    condition: always()
    inputs:
      testResultsFormat: 'JUnit'
      testResultsFiles: '**/junit-results.xml'
      mergeTestResults: true
      testRunTitle: 'Playwright E2E Tests'
`;

// ============================================
// 2. Artifact Types
// ============================================

interface ArtifactConfig {
  name: string;
  path: string;
  description: string;
  retention: number; // days
}

const TEST_ARTIFACTS: ArtifactConfig[] = [
  {
    name: 'playwright-report',
    path: 'playwright-report',
    description: 'HTML test report with detailed results',
    retention: 30,
  },
  {
    name: 'screenshots',
    path: 'test-results/**/screenshots',
    description: 'Screenshots from failed tests',
    retention: 14,
  },
  {
    name: 'videos',
    path: 'test-results/**/videos',
    description: 'Video recordings of test execution',
    retention: 7,
  },
  {
    name: 'traces',
    path: 'test-results/**/traces',
    description: 'Playwright trace files for debugging',
    retention: 7,
  },
  {
    name: 'junit-results',
    path: 'test-results/junit-results.xml',
    description: 'JUnit XML for Azure DevOps integration',
    retention: 90,
  },
];

// ============================================
// 3. Artifact Manager
// ============================================

class ArtifactManager {
  private buildId: string;
  private artifacts: Map<string, string> = new Map();

  constructor(buildId?: string) {
    this.buildId = buildId || process.env.BUILD_BUILDID || 'local';
  }

  // Register artifact for publishing
  registerArtifact(name: string, path: string): void {
    this.artifacts.set(name, path);
    console.log(`📦 Registered artifact: ${name} -> ${path}`);
  }

  // Generate publish commands
  generatePublishCommands(): string[] {
    const commands: string[] = [];

    for (const [name, path] of this.artifacts) {
      commands.push(`
- task: PublishPipelineArtifact@1
  displayName: 'Publish ${name}'
  condition: always()
  inputs:
    targetPath: '${path}'
    artifact: '${name}'
    publishLocation: 'pipeline'
`);
    }

    return commands;
  }

  // Get artifact download URL (mock)
  getArtifactUrl(artifactName: string): string {
    return `https://dev.azure.com/org/project/_apis/build/builds/${this.buildId}/artifacts?artifactName=${artifactName}`;
  }
}

// ============================================
// 4. Download Artifacts
// ============================================

const DOWNLOAD_ARTIFACTS_YAML = `
# Downloading artifacts from another stage/job

stages:
  - stage: Test
    jobs:
      - job: RunTests
        steps:
          - script: npx playwright test
          - task: PublishPipelineArtifact@1
            inputs:
              targetPath: 'playwright-report'
              artifact: 'playwright-report'

  - stage: Deploy
    dependsOn: Test
    jobs:
      - job: DeployReport
        steps:
          # Download artifact from Test stage
          - task: DownloadPipelineArtifact@2
            inputs:
              buildType: 'current'
              artifactName: 'playwright-report'
              targetPath: '\$(Pipeline.Workspace)/report'

          # Use the downloaded artifact
          - script: |
              echo "Report downloaded to \$(Pipeline.Workspace)/report"
              ls -la \$(Pipeline.Workspace)/report
`;

// ============================================
// 5. Retention Policies
// ============================================

interface RetentionPolicy {
  artifactType: string;
  daysToKeep: number;
  minimumToKeep: number;
  deleteSourceBranch: boolean;
}

const RETENTION_POLICIES: RetentionPolicy[] = [
  {
    artifactType: 'reports',
    daysToKeep: 30,
    minimumToKeep: 5,
    deleteSourceBranch: false,
  },
  {
    artifactType: 'screenshots',
    daysToKeep: 14,
    minimumToKeep: 3,
    deleteSourceBranch: true,
  },
  {
    artifactType: 'videos',
    daysToKeep: 7,
    minimumToKeep: 2,
    deleteSourceBranch: true,
  },
];

// ============================================
// 6. Example Usage
// ============================================

function exampleArtifacts(): void {
  console.log('='.repeat(50));
  console.log('📦 AZURE DEVOPS ARTIFACTS');
  console.log('='.repeat(50));

  // Artifact types
  console.log('\n1️⃣ Test Artifact Types:\n');
  TEST_ARTIFACTS.forEach(artifact => {
    console.log(`   ${artifact.name}`);
    console.log(`     Path: ${artifact.path}`);
    console.log(`     Retention: ${artifact.retention} days`);
  });

  // Artifact manager
  console.log('\n2️⃣ Artifact Manager:\n');
  const manager = new ArtifactManager('12345');
  manager.registerArtifact('playwright-report', 'playwright-report');
  manager.registerArtifact('screenshots', 'test-results/screenshots');

  // Retention policies
  console.log('\n3️⃣ Retention Policies:\n');
  RETENTION_POLICIES.forEach(policy => {
    console.log(`   ${policy.artifactType}: ${policy.daysToKeep} days, min ${policy.minimumToKeep}`);
  });

  // Best practices
  console.log('\n4️⃣ Best Practices:\n');
  console.log('   • Always publish artifacts with condition: always()');
  console.log('   • Use meaningful artifact names');
  console.log('   • Set appropriate retention policies');
  console.log('   • Compress large artifacts');
}

// Run example
exampleArtifacts();

/**
 * EXERCISE:
 * 1. Configure artifact publishing in pipeline
 * 2. Set up retention policies
 * 3. Download artifacts in deployment stage
 * 4. Create artifact summary report
 * 5. Implement artifact cleanup
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What's the difference between Pipeline and Azure Artifacts?
 * A1: Pipeline Artifacts are build outputs stored temporarily.
 *     Azure Artifacts is a package management service for
 *     npm, NuGet, Maven packages with versioning.
 *
 * Q2: How do you share artifacts between stages?
 * A2: Publish in one stage, download in another using
 *     DownloadPipelineArtifact task with buildType: 'current'.
 */

/**
 * LEARNING:
 * - Always publish test artifacts for debugging
 * - Use condition: always() to capture failure artifacts
 * - Set retention policies to manage storage
 * - Artifacts enable cross-stage data sharing
 *
 * ONE LINER:
 * "Artifacts: Your test evidence, preserved and accessible."
 */

export { ArtifactManager, TEST_ARTIFACTS, RETENTION_POLICIES };
