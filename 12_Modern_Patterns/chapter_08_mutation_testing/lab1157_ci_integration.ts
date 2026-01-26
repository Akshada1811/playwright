/**
 * Lab 1157: Mutation Testing CI Integration
 *
 * CONCEPT:
 * Integrating mutation testing into CI/CD pipelines ensures continuous
 * test quality monitoring. This lab covers GitHub Actions, Jenkins,
 * and other CI platforms.
 *
 * BULLET POINTS:
 * - GitHub Actions workflow
 * - Jenkins pipeline
 * - Incremental mutation testing
 * - Stryker Dashboard integration
 * - PR quality gates
 *
 * EXAMPLES:
 * - Complete CI workflows
 * - Caching strategies
 * - Parallel execution
 */

// ============================================
// 1. GitHub Actions Workflow
// ============================================

const GITHUB_ACTIONS_WORKFLOW = `
name: Mutation Testing

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  mutation-test:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0  # Needed for incremental mode

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Run unit tests first
        run: npm test

      - name: Cache Stryker incremental data
        uses: actions/cache@v4
        with:
          path: .stryker-tmp
          key: stryker-\${{ runner.os }}-\${{ hashFiles('**/package-lock.json') }}
          restore-keys: |
            stryker-\${{ runner.os }}-

      - name: Run mutation testing
        run: npx stryker run --incremental
        env:
          STRYKER_DASHBOARD_API_KEY: \${{ secrets.STRYKER_DASHBOARD_API_KEY }}

      - name: Upload mutation report
        uses: actions/upload-artifact@v4
        if: always()
        with:
          name: mutation-report
          path: reports/mutation/
          retention-days: 30
`;

// ============================================
// 2. Jenkins Pipeline
// ============================================

const JENKINS_PIPELINE = `
pipeline {
    agent any

    tools {
        nodejs 'NodeJS-20'
    }

    environment {
        STRYKER_DASHBOARD_API_KEY = credentials('stryker-dashboard-key')
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Install') {
            steps {
                sh 'npm ci'
            }
        }

        stage('Unit Tests') {
            steps {
                sh 'npm test'
            }
        }

        stage('Mutation Testing') {
            steps {
                sh 'npx stryker run --incremental'
            }
            post {
                always {
                    publishHTML([
                        allowMissing: false,
                        alwaysLinkToLastBuild: true,
                        keepAll: true,
                        reportDir: 'reports/mutation',
                        reportFiles: 'index.html',
                        reportName: 'Mutation Report'
                    ])
                }
            }
        }
    }

    post {
        failure {
            slackSend(
                color: 'danger',
                message: "Mutation score below threshold!"
            )
        }
    }
}
`;

// ============================================
// 3. Stryker Dashboard Configuration
// ============================================

const STRYKER_DASHBOARD_CONFIG = `
{
  "reporters": ["html", "clear-text", "progress", "dashboard"],
  "dashboard": {
    "project": "github.com/your-org/your-repo",
    "version": "main",
    "module": "core",
    "baseUrl": "https://dashboard.stryker-mutator.io/api/reports"
  }
}

// Set API key as environment variable:
// STRYKER_DASHBOARD_API_KEY=your-api-key
`;

// ============================================
// 4. PR Quality Gate
// ============================================

interface QualityGateResult {
  passed: boolean;
  score: number;
  threshold: number;
  newMutants: number;
  survivedNew: number;
  message: string;
}

class MutationQualityGate {
  private threshold: number;

  constructor(threshold: number = 80) {
    this.threshold = threshold;
  }

  evaluate(
    currentScore: number,
    previousScore: number,
    newMutants: number,
    survivedNew: number
  ): QualityGateResult {
    const passed = currentScore >= this.threshold && currentScore >= previousScore - 5;

    let message: string;
    if (!passed) {
      if (currentScore < this.threshold) {
        message = `Score ${currentScore}% is below threshold ${this.threshold}%`;
      } else {
        message = `Score dropped by ${previousScore - currentScore}% (max allowed: 5%)`;
      }
    } else {
      message = `Quality gate passed with score ${currentScore}%`;
    }

    return {
      passed,
      score: currentScore,
      threshold: this.threshold,
      newMutants,
      survivedNew,
      message,
    };
  }
}

// ============================================
// 5. Incremental Mode Configuration
// ============================================

const INCREMENTAL_CONFIG = `
{
  "incremental": true,
  "incrementalFile": ".stryker-tmp/incremental.json",
  "force": false
}

// Incremental mode:
// - Only tests mutants in changed files
// - Reuses results from previous runs
// - Much faster for large codebases
// - Perfect for PR checks

// Force full run periodically:
// npx stryker run --force
`;

// ============================================
// 6. CI Helper Functions
// ============================================

interface CIConfig {
  platform: 'github' | 'jenkins' | 'gitlab' | 'azure';
  incremental: boolean;
  threshold: number;
  reportToDashboard: boolean;
}

function generateCIConfig(config: CIConfig): string {
  const baseConfig = {
    incremental: config.incremental,
    thresholds: {
      high: 80,
      low: 60,
      break: config.threshold,
    },
    reporters: ['html', 'clear-text', 'progress'],
  };

  if (config.reportToDashboard) {
    (baseConfig.reporters as string[]).push('dashboard');
  }

  return JSON.stringify(baseConfig, null, 2);
}

// ============================================
// 7. Example Usage
// ============================================

function exampleCIIntegration(): void {
  console.log('='.repeat(50));
  console.log('🔄 MUTATION TESTING CI INTEGRATION');
  console.log('='.repeat(50));

  // Quality gate example
  console.log('\n1️⃣ Quality Gate Example:\n');
  const gate = new MutationQualityGate(80);

  const passResult = gate.evaluate(85, 82, 10, 1);
  console.log(`   Pass: Score ${passResult.score}% - ${passResult.message}`);

  const failResult = gate.evaluate(75, 82, 10, 3);
  console.log(`   Fail: Score ${failResult.score}% - ${failResult.message}`);

  // CI platforms
  console.log('\n2️⃣ Supported CI Platforms:\n');
  console.log('   ✅ GitHub Actions - Full workflow provided');
  console.log('   ✅ Jenkins - Pipeline script provided');
  console.log('   ✅ GitLab CI - Similar to GitHub Actions');
  console.log('   ✅ Azure DevOps - YAML pipeline supported');

  // Best practices
  console.log('\n3️⃣ CI Best Practices:\n');
  console.log('   • Use incremental mode for PRs');
  console.log('   • Run full mutation test nightly');
  console.log('   • Cache .stryker-tmp directory');
  console.log('   • Set break threshold to fail CI');
  console.log('   • Report to Stryker Dashboard');
}

// Run example
exampleCIIntegration();

/**
 * EXERCISE:
 * 1. Set up GitHub Actions workflow for mutation testing
 * 2. Configure Stryker Dashboard for your project
 * 3. Implement quality gate in PR checks
 * 4. Enable incremental mode for faster feedback
 * 5. Set up nightly full mutation test run
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you speed up mutation testing in CI?
 * A1: Use incremental mode, cache results, run in parallel,
 *     and only run on changed files in PRs.
 *
 * Q2: Should mutation testing block PRs?
 * A2: Yes, with reasonable thresholds. Set break threshold
 *     to prevent significant quality regression.
 */

/**
 * LEARNING:
 * - CI integration ensures continuous quality monitoring
 * - Incremental mode is essential for PR feedback
 * - Quality gates prevent test quality regression
 * - Dashboard provides historical tracking
 *
 * ONE LINER:
 * "CI integration: Catch test gaps before they reach production."
 */

export { MutationQualityGate, generateCIConfig };
