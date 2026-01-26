/**
 * Lab 1193: Azure DevOps Variable Groups
 *
 * CONCEPT:
 * Variable Groups in Azure DevOps allow you to store and manage variables
 * that can be shared across multiple pipelines. They support secrets,
 * Azure Key Vault integration, and environment-specific configurations.
 *
 * BULLET POINTS:
 * - Creating and managing variable groups
 * - Secret variables
 * - Azure Key Vault integration
 * - Environment-specific groups
 * - Pipeline variable usage
 *
 * EXAMPLES:
 * - Test configuration variables
 * - Environment URLs
 * - API keys and secrets
 */

// ============================================
// 1. Variable Group Structure
// ============================================

interface VariableGroup {
  name: string;
  description: string;
  type: 'standard' | 'keyVault';
  variables: Variable[];
  keyVaultConfig?: KeyVaultConfig;
}

interface Variable {
  name: string;
  value: string;
  isSecret: boolean;
}

interface KeyVaultConfig {
  serviceEndpoint: string;
  vault: string;
  secrets: string[];
}

// ============================================
// 2. Variable Group Definitions
// ============================================

const VARIABLE_GROUPS: VariableGroup[] = [
  {
    name: 'test-automation-common',
    description: 'Common variables for all test environments',
    type: 'standard',
    variables: [
      { name: 'NODE_VERSION', value: '20.x', isSecret: false },
      { name: 'PLAYWRIGHT_VERSION', value: '1.40.0', isSecret: false },
      { name: 'TEST_TIMEOUT', value: '30000', isSecret: false },
      { name: 'RETRY_COUNT', value: '2', isSecret: false },
      { name: 'PARALLEL_WORKERS', value: '4', isSecret: false },
    ],
  },
  {
    name: 'test-automation-dev',
    description: 'Development environment variables',
    type: 'standard',
    variables: [
      { name: 'BASE_URL', value: 'https://dev.example.com', isSecret: false },
      { name: 'API_URL', value: 'https://api-dev.example.com', isSecret: false },
      { name: 'TEST_USER', value: 'testuser@dev.example.com', isSecret: false },
      { name: 'TEST_PASSWORD', value: '', isSecret: true },
    ],
  },
  {
    name: 'test-automation-staging',
    description: 'Staging environment variables',
    type: 'standard',
    variables: [
      { name: 'BASE_URL', value: 'https://staging.example.com', isSecret: false },
      { name: 'API_URL', value: 'https://api-staging.example.com', isSecret: false },
      { name: 'TEST_USER', value: 'testuser@staging.example.com', isSecret: false },
      { name: 'TEST_PASSWORD', value: '', isSecret: true },
    ],
  },
  {
    name: 'test-automation-secrets',
    description: 'Secrets from Azure Key Vault',
    type: 'keyVault',
    variables: [],
    keyVaultConfig: {
      serviceEndpoint: 'azure-keyvault-connection',
      vault: 'test-automation-kv',
      secrets: ['api-key', 'db-connection-string', 'oauth-client-secret'],
    },
  },
];

// ============================================
// 3. Pipeline Usage
// ============================================

const VARIABLE_GROUP_PIPELINE_YAML = `
# azure-pipelines-variables.yml
trigger:
  - main

# Reference variable groups
variables:
  - group: test-automation-common
  - group: test-automation-\$(ENVIRONMENT)
  - group: test-automation-secrets

parameters:
  - name: environment
    displayName: 'Target Environment'
    type: string
    default: 'dev'
    values:
      - dev
      - staging
      - prod

stages:
  - stage: Test
    variables:
      ENVIRONMENT: \${{ parameters.environment }}
    jobs:
      - job: E2ETests
        pool:
          vmImage: 'ubuntu-latest'
        steps:
          - task: NodeTool@0
            inputs:
              versionSpec: '\$(NODE_VERSION)'

          - script: npm ci
            displayName: 'Install dependencies'

          - script: npx playwright test
            displayName: 'Run Playwright tests'
            env:
              BASE_URL: \$(BASE_URL)
              API_URL: \$(API_URL)
              TEST_USER: \$(TEST_USER)
              TEST_PASSWORD: \$(TEST_PASSWORD)
              API_KEY: \$(api-key)  # From Key Vault
`;

// ============================================
// 4. Variable Group Manager
// ============================================

class VariableGroupManager {
  private groups: Map<string, VariableGroup> = new Map();

  constructor() {
    VARIABLE_GROUPS.forEach(group => this.groups.set(group.name, group));
  }

  // Get variable group
  getGroup(name: string): VariableGroup | undefined {
    return this.groups.get(name);
  }

  // Get variable value
  getVariable(groupName: string, variableName: string): string | undefined {
    const group = this.groups.get(groupName);
    const variable = group?.variables.find(v => v.name === variableName);
    return variable?.value;
  }

  // Get all variables for environment
  getEnvironmentVariables(environment: string): Record<string, string> {
    const commonGroup = this.groups.get('test-automation-common');
    const envGroup = this.groups.get(`test-automation-${environment}`);

    const variables: Record<string, string> = {};

    commonGroup?.variables.forEach(v => {
      if (!v.isSecret) variables[v.name] = v.value;
    });

    envGroup?.variables.forEach(v => {
      if (!v.isSecret) variables[v.name] = v.value;
    });

    return variables;
  }

  // List all groups
  listGroups(): string[] {
    return Array.from(this.groups.keys());
  }

  // Validate group
  validateGroup(group: VariableGroup): string[] {
    const errors: string[] = [];

    if (!group.name) {
      errors.push('Group name is required');
    }

    if (group.type === 'keyVault' && !group.keyVaultConfig) {
      errors.push('Key Vault config required for keyVault type');
    }

    const duplicates = group.variables
      .map(v => v.name)
      .filter((name, index, arr) => arr.indexOf(name) !== index);

    if (duplicates.length > 0) {
      errors.push(`Duplicate variables: ${duplicates.join(', ')}`);
    }

    return errors;
  }
}

// ============================================
// 5. Example Usage
// ============================================

function exampleVariableGroups(): void {
  console.log('='.repeat(50));
  console.log('📦 AZURE DEVOPS VARIABLE GROUPS');
  console.log('='.repeat(50));

  // Variable groups
  console.log('\n1️⃣ Variable Groups:\n');
  const manager = new VariableGroupManager();
  manager.listGroups().forEach(name => {
    const group = manager.getGroup(name);
    console.log(`   ${name}`);
    console.log(`     Type: ${group?.type}`);
    console.log(`     Variables: ${group?.variables.length || 0}`);
  });

  // Environment variables
  console.log('\n2️⃣ Dev Environment Variables:\n');
  const devVars = manager.getEnvironmentVariables('dev');
  Object.entries(devVars).slice(0, 5).forEach(([key, value]) => {
    console.log(`   ${key}: ${value}`);
  });

  // Key Vault integration
  console.log('\n3️⃣ Key Vault Integration:\n');
  const secretsGroup = manager.getGroup('test-automation-secrets');
  console.log(`   Vault: ${secretsGroup?.keyVaultConfig?.vault}`);
  console.log(`   Secrets: ${secretsGroup?.keyVaultConfig?.secrets.join(', ')}`);

  // Best practices
  console.log('\n4️⃣ Best Practices:\n');
  console.log('   • Use Key Vault for sensitive data');
  console.log('   • Create environment-specific groups');
  console.log('   • Share common variables across pipelines');
  console.log('   • Document variable purposes');
}

// Run example
exampleVariableGroups();

/**
 * EXERCISE:
 * 1. Create variable groups for each environment
 * 2. Link Azure Key Vault for secrets
 * 3. Reference groups in pipeline
 * 4. Use variables in Playwright tests
 * 5. Implement variable validation
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you handle secrets in variable groups?
 * A1: Mark variables as secret (isSecret: true).
 *     Use Azure Key Vault for sensitive data.
 *     Secrets are masked in logs automatically.
 *
 * Q2: How do you share variables across pipelines?
 * A2: Create variable groups in Library.
 *     Reference groups using 'group:' syntax.
 *     Grant pipeline permissions to access groups.
 */

/**
 * LEARNING:
 * - Variable groups centralize configuration
 * - Key Vault integration secures secrets
 * - Environment-specific groups simplify management
 * - Always validate variable configurations
 *
 * ONE LINER:
 * "Variable Groups: Configuration as code, secrets secured."
 */

export { VariableGroupManager, VARIABLE_GROUPS };
