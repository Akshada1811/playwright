/**
 * Lab 1196: Kubernetes Basics for Test Infrastructure
 *
 * CONCEPT:
 * Kubernetes (K8s) orchestrates containerized applications at scale. For test
 * automation, K8s enables parallel test execution, scalable test grids, and
 * consistent test environments across development and CI/CD pipelines.
 *
 * BULLET POINTS:
 * - Pod: Smallest deployable unit (runs your test containers)
 * - Service: Network endpoint for accessing pods
 * - Deployment: Manages pod replicas and updates
 * - ConfigMap/Secret: Store test configuration and credentials
 * - Job: Run tests to completion (batch workloads)
 *
 * EXAMPLES:
 * - Deploy Playwright tests in containers
 * - Scale test runners dynamically
 * - Manage test environments with K8s
 */

import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

// ============================================
// 1. Kubernetes Client for Test Management
// ============================================

interface K8sResource {
  apiVersion: string;
  kind: string;
  metadata: {
    name: string;
    namespace?: string;
    labels?: Record<string, string>;
  };
  spec: Record<string, any>;
}

class K8sTestManager {
  private namespace: string;

  constructor(namespace: string = 'test-automation') {
    this.namespace = namespace;
  }

  // Apply a K8s resource (kubectl apply)
  async apply(resource: K8sResource): Promise<string> {
    const yaml = JSON.stringify(resource);
    const { stdout } = await execAsync(
      `echo '${yaml}' | kubectl apply -n ${this.namespace} -f -`
    );
    return stdout;
  }

  // Delete a K8s resource
  async delete(kind: string, name: string): Promise<void> {
    await execAsync(`kubectl delete ${kind} ${name} -n ${this.namespace}`);
  }

  // Get pod status
  async getPodStatus(name: string): Promise<string> {
    const { stdout } = await execAsync(
      `kubectl get pod ${name} -n ${this.namespace} -o jsonpath='{.status.phase}'`
    );
    return stdout.replace(/'/g, '');
  }

  // Wait for pod to be ready
  async waitForPod(name: string, timeoutSeconds: number = 120): Promise<boolean> {
    const { stdout } = await execAsync(
      `kubectl wait --for=condition=Ready pod/${name} -n ${this.namespace} --timeout=${timeoutSeconds}s`
    );
    return stdout.includes('condition met');
  }

  // Get pod logs
  async getLogs(podName: string, container?: string): Promise<string> {
    const containerFlag = container ? `-c ${container}` : '';
    const { stdout } = await execAsync(
      `kubectl logs ${podName} ${containerFlag} -n ${this.namespace}`
    );
    return stdout;
  }

  // Scale a deployment
  async scale(deploymentName: string, replicas: number): Promise<void> {
    await execAsync(
      `kubectl scale deployment/${deploymentName} --replicas=${replicas} -n ${this.namespace}`
    );
  }
}

// ============================================
// 2. Test Runner Pod Definition
// ============================================

function createTestRunnerPod(
  name: string,
  testCommand: string,
  env: Record<string, string> = {}
): K8sResource {
  return {
    apiVersion: 'v1',
    kind: 'Pod',
    metadata: {
      name,
      labels: {
        app: 'playwright-tests',
        'test-run': name,
      },
    },
    spec: {
      restartPolicy: 'Never',
      containers: [
        {
          name: 'playwright',
          image: 'mcr.microsoft.com/playwright:v1.40.0-focal',
          command: ['npx', 'playwright', 'test'],
          args: testCommand.split(' '),
          env: Object.entries(env).map(([name, value]) => ({ name, value })),
          resources: {
            requests: { memory: '2Gi', cpu: '1' },
            limits: { memory: '4Gi', cpu: '2' },
          },
          volumeMounts: [
            { name: 'test-results', mountPath: '/app/test-results' },
          ],
        },
      ],
      volumes: [
        { name: 'test-results', emptyDir: {} },
      ],
    },
  };
}

// ============================================
// 3. Kubernetes Job for Test Execution
// ============================================

function createTestJob(
  name: string,
  parallelism: number,
  testFiles: string[]
): K8sResource {
  return {
    apiVersion: 'batch/v1',
    kind: 'Job',
    metadata: {
      name,
      labels: { 'test-suite': name },
    },
    spec: {
      parallelism,
      completions: testFiles.length,
      backoffLimit: 2,
      template: {
        metadata: {
          labels: { job: name },
        },
        spec: {
          restartPolicy: 'Never',
          containers: [
            {
              name: 'playwright',
              image: 'mcr.microsoft.com/playwright:v1.40.0-focal',
              command: ['/bin/sh', '-c'],
              args: [
                `npx playwright test --shard=$((JOB_COMPLETION_INDEX + 1))/${testFiles.length}`,
              ],
              env: [
                { name: 'CI', value: 'true' },
                {
                  name: 'JOB_COMPLETION_INDEX',
                  valueFrom: {
                    fieldRef: { fieldPath: 'metadata.annotations[\'batch.kubernetes.io/job-completion-index\']' },
                  },
                },
              ],
            },
          ],
        },
      },
    },
  };
}

// ============================================
// 4. ConfigMap for Test Configuration
// ============================================

function createTestConfigMap(
  name: string,
  config: Record<string, string>
): K8sResource {
  return {
    apiVersion: 'v1',
    kind: 'ConfigMap',
    metadata: { name },
    data: config,
  };
}

// Example: Playwright config as ConfigMap
const playwrightConfig = createTestConfigMap('playwright-config', {
  'playwright.config.ts': `
    import { defineConfig } from '@playwright/test';
    export default defineConfig({
      testDir: './tests',
      workers: process.env.CI ? 2 : undefined,
      reporter: [['html'], ['junit', { outputFile: 'results.xml' }]],
      use: {
        baseURL: process.env.BASE_URL || 'http://app:3000',
        trace: 'on-first-retry',
      },
    });
  `,
});

// ============================================
// 5. Running Tests in Kubernetes
// ============================================

async function runTestsInK8s() {
  const manager = new K8sTestManager('test-automation');

  // Create namespace if it doesn't exist
  await execAsync('kubectl create namespace test-automation --dry-run=client -o yaml | kubectl apply -f -');

  // Create test pod
  const testPod = createTestRunnerPod(
    'playwright-test-run-1',
    '--project=chromium --grep @smoke',
    { BASE_URL: 'https://staging.example.com' }
  );

  console.log('🚀 Deploying test runner pod...');
  await manager.apply(testPod);

  // Wait for pod to complete
  console.log('⏳ Waiting for tests to complete...');
  let status = '';
  while (status !== 'Succeeded' && status !== 'Failed') {
    await new Promise(r => setTimeout(r, 5000));
    status = await manager.getPodStatus('playwright-test-run-1');
    console.log(`   Status: ${status}`);
  }

  // Get test logs
  const logs = await manager.getLogs('playwright-test-run-1');
  console.log('📋 Test Results:\n', logs);

  // Cleanup
  await manager.delete('pod', 'playwright-test-run-1');

  return status === 'Succeeded';
}

/**
 * EXERCISE:
 * 1. Deploy Playwright tests as a K8s Job
 * 2. Scale test runners based on test queue size
 * 3. Use ConfigMaps for environment-specific configs
 * 4. Implement test result collection from pods
 * 5. Create a Helm chart for test infrastructure
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What K8s resource should you use for running tests?
 * A1: Use a Job for one-time test runs, or a CronJob for scheduled
 *     test execution. Pods with restartPolicy: Never also work.
 *
 * Q2: How do you run tests in parallel on K8s?
 * A2: Use Job with parallelism > 1 and indexed completions.
 *     Each pod gets JOB_COMPLETION_INDEX for sharding.
 */

/**
 * LEARNING:
 * - K8s Jobs are ideal for test execution workloads
 * - Use parallelism for concurrent test execution
 * - ConfigMaps store test configuration externally
 * - Secrets store sensitive data (API keys, passwords)
 *
 * ONE LINER:
 * "Kubernetes: Run a thousand tests as easily as one."
 */

export { K8sTestManager, createTestRunnerPod, createTestJob, createTestConfigMap };
