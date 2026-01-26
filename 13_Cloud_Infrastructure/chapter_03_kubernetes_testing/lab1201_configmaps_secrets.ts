/**
 * Lab 1201: Kubernetes ConfigMaps and Secrets
 *
 * CONCEPT:
 * ConfigMaps store non-sensitive configuration data, while Secrets store
 * sensitive data like passwords and API keys. Both can be mounted as
 * files or exposed as environment variables in test pods.
 *
 * BULLET POINTS:
 * - ConfigMap for test configuration
 * - Secrets for credentials
 * - Mounting as files vs env vars
 * - External secret management
 * - Best practices for security
 *
 * EXAMPLES:
 * - Playwright config as ConfigMap
 * - Test credentials as Secrets
 * - Environment-specific configs
 */

// ============================================
// 1. ConfigMap Examples
// ============================================

const CONFIGMAP_YAML = `
# ConfigMap for Playwright configuration
apiVersion: v1
kind: ConfigMap
metadata:
  name: playwright-config
  namespace: test-automation
data:
  playwright.config.ts: |
    import { defineConfig } from '@playwright/test';
    export default defineConfig({
      testDir: './tests',
      retries: process.env.CI ? 2 : 0,
      workers: process.env.CI ? 2 : undefined,
      reporter: [['html'], ['junit', { outputFile: 'results.xml' }]],
      use: {
        baseURL: process.env.BASE_URL || 'http://localhost:3000',
        trace: 'on-first-retry',
      },
    });

  test-data.json: |
    {
      "users": [
        { "username": "testuser1", "role": "admin" },
        { "username": "testuser2", "role": "user" }
      ],
      "settings": {
        "timeout": 30000,
        "retries": 2
      }
    }
`;

const ENV_CONFIGMAP_YAML = `
# ConfigMap for environment variables
apiVersion: v1
kind: ConfigMap
metadata:
  name: test-env-config
  namespace: test-automation
data:
  BASE_URL: "https://staging.example.com"
  API_URL: "https://api-staging.example.com"
  LOG_LEVEL: "debug"
  TIMEOUT: "30000"
  RETRIES: "2"
`;

// ============================================
// 2. Secret Examples
// ============================================

const SECRET_YAML = `
# Secret for test credentials (base64 encoded)
apiVersion: v1
kind: Secret
metadata:
  name: test-credentials
  namespace: test-automation
type: Opaque
data:
  # echo -n 'testuser@example.com' | base64
  TEST_USER: dGVzdHVzZXJAZXhhbXBsZS5jb20=
  # echo -n 'SecurePassword123!' | base64
  TEST_PASSWORD: U2VjdXJlUGFzc3dvcmQxMjMh
  # echo -n 'api-key-12345' | base64
  API_KEY: YXBpLWtleS0xMjM0NQ==
`;

const DOCKER_SECRET_YAML = `
# Docker registry secret
apiVersion: v1
kind: Secret
metadata:
  name: docker-registry-secret
  namespace: test-automation
type: kubernetes.io/dockerconfigjson
data:
  .dockerconfigjson: <base64-encoded-docker-config>
`;

// ============================================
// 3. Using ConfigMaps and Secrets in Pods
// ============================================

const POD_WITH_CONFIG_YAML = `
# Pod using ConfigMaps and Secrets
apiVersion: v1
kind: Pod
metadata:
  name: playwright-test-runner
  namespace: test-automation
spec:
  containers:
    - name: playwright
      image: mcr.microsoft.com/playwright:v1.40.0-focal
      command: ["npx", "playwright", "test"]

      # Environment variables from ConfigMap
      envFrom:
        - configMapRef:
            name: test-env-config

      # Environment variables from Secret
      env:
        - name: TEST_USER
          valueFrom:
            secretKeyRef:
              name: test-credentials
              key: TEST_USER
        - name: TEST_PASSWORD
          valueFrom:
            secretKeyRef:
              name: test-credentials
              key: TEST_PASSWORD

      # Mount ConfigMap as files
      volumeMounts:
        - name: playwright-config
          mountPath: /app/playwright.config.ts
          subPath: playwright.config.ts
        - name: test-data
          mountPath: /app/test-data.json
          subPath: test-data.json

  volumes:
    - name: playwright-config
      configMap:
        name: playwright-config
    - name: test-data
      configMap:
        name: playwright-config
`;

// ============================================
// 4. ConfigMap/Secret Manager
// ============================================

class ConfigSecretManager {
  private namespace: string;

  constructor(namespace: string = 'test-automation') {
    this.namespace = namespace;
  }

  // Create ConfigMap from literal values
  createConfigMapCommand(name: string, data: Record<string, string>): string {
    const literals = Object.entries(data)
      .map(([k, v]) => `--from-literal=${k}="${v}"`)
      .join(' ');
    return `kubectl create configmap ${name} ${literals} -n ${this.namespace}`;
  }

  // Create ConfigMap from file
  createConfigMapFromFileCommand(name: string, filePath: string): string {
    return `kubectl create configmap ${name} --from-file=${filePath} -n ${this.namespace}`;
  }

  // Create Secret from literal values
  createSecretCommand(name: string, data: Record<string, string>): string {
    const literals = Object.entries(data)
      .map(([k, v]) => `--from-literal=${k}="${v}"`)
      .join(' ');
    return `kubectl create secret generic ${name} ${literals} -n ${this.namespace}`;
  }

  // Get ConfigMap
  getConfigMapCommand(name: string): string {
    return `kubectl get configmap ${name} -n ${this.namespace} -o yaml`;
  }

  // Describe Secret (doesn't show values)
  describeSecretCommand(name: string): string {
    return `kubectl describe secret ${name} -n ${this.namespace}`;
  }
}

// ============================================
// 5. Example Usage
// ============================================

function exampleConfigMapsSecrets(): void {
  console.log('='.repeat(50));
  console.log('🔐 KUBERNETES CONFIGMAPS & SECRETS');
  console.log('='.repeat(50));

  // ConfigMap vs Secret
  console.log('\n1️⃣ ConfigMap vs Secret:\n');
  console.log('   ConfigMap: Non-sensitive config (URLs, settings)');
  console.log('   Secret: Sensitive data (passwords, API keys)');

  // Manager commands
  console.log('\n2️⃣ Create Commands:\n');
  const manager = new ConfigSecretManager();
  console.log(`   ${manager.createConfigMapCommand('test-config', { BASE_URL: 'https://example.com' })}`);
  console.log(`   ${manager.createSecretCommand('test-creds', { PASSWORD: 'secret' })}`);

  // Usage patterns
  console.log('\n3️⃣ Usage Patterns:\n');
  console.log('   • envFrom: Load all keys as env vars');
  console.log('   • env.valueFrom: Load specific key');
  console.log('   • volumeMounts: Mount as files');

  // Best practices
  console.log('\n4️⃣ Best Practices:\n');
  console.log('   • Never commit Secrets to Git');
  console.log('   • Use external secret managers');
  console.log('   • Rotate secrets regularly');
  console.log('   • Use RBAC to restrict access');
}

// Run example
exampleConfigMapsSecrets();

/**
 * EXERCISE:
 * 1. Create ConfigMap for Playwright config
 * 2. Create Secret for test credentials
 * 3. Mount ConfigMap as file in pod
 * 4. Use Secret as environment variable
 * 5. Implement secret rotation
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you update a ConfigMap without restarting pods?
 * A1: ConfigMaps mounted as volumes auto-update (with delay).
 *     Env vars require pod restart.
 *     Use kubectl rollout restart deployment/name.
 *
 * Q2: How do you manage secrets securely?
 * A2: Use external secret managers (Vault, AWS Secrets Manager).
 *     Enable encryption at rest in K8s.
 *     Use RBAC to restrict secret access.
 */

/**
 * LEARNING:
 * - ConfigMaps store non-sensitive configuration
 * - Secrets store sensitive data (base64 encoded)
 * - Both can be mounted as files or env vars
 * - Use external secret managers for production
 *
 * ONE LINER:
 * "ConfigMaps and Secrets: Configuration, separated and secured."
 */

export { ConfigSecretManager, CONFIGMAP_YAML, SECRET_YAML };
