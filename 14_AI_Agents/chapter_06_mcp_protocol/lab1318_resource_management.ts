/**
 * Lab 1318: MCP Resource Management for Test Automation
 *
 * CONCEPT:
 * MCP resources expose data to AI agents. For test automation,
 * resources provide access to test files, results, configurations,
 * and other test artifacts.
 *
 * BULLET POINTS:
 * - URI-based resource identification
 * - Content types (text, binary, templates)
 * - Resource subscriptions for updates
 * - Caching and lazy loading
 * - Access control
 *
 * EXAMPLES:
 * - Test file resources
 * - Test result resources
 * - Configuration resources
 */

// ============================================
// 1. Resource Types
// ============================================

interface MCPResource {
  uri: string;
  name: string;
  description?: string;
  mimeType?: string;
}

interface ResourceContent {
  uri: string;
  mimeType?: string;
  text?: string;
  blob?: string; // Base64 encoded binary
}

interface ResourceTemplate {
  uriTemplate: string;
  name: string;
  description?: string;
  mimeType?: string;
}

interface ResourceSubscription {
  uri: string;
  callback: (content: ResourceContent) => void;
}

// ============================================
// 2. Resource Provider Interface
// ============================================

interface ResourceProvider {
  getResource(uri: string): Promise<MCPResource | null>;
  readResource(uri: string): Promise<ResourceContent>;
  listResources(): Promise<MCPResource[]>;
  supportsSubscription(): boolean;
}

// ============================================
// 3. Test File Resource Provider
// ============================================

class TestFileResourceProvider implements ResourceProvider {
  private testDirectory: string;
  private fileCache: Map<string, { content: string; mtime: number }> = new Map();

  constructor(testDirectory: string = 'tests') {
    this.testDirectory = testDirectory;
  }

  async getResource(uri: string): Promise<MCPResource | null> {
    if (!uri.startsWith('test://files/')) {
      return null;
    }

    const filePath = uri.replace('test://files/', '');

    return {
      uri,
      name: filePath,
      description: `Test file: ${filePath}`,
      mimeType: 'text/typescript',
    };
  }

  async readResource(uri: string): Promise<ResourceContent> {
    const filePath = uri.replace('test://files/', '');

    // Check cache
    const cached = this.fileCache.get(filePath);
    if (cached) {
      return {
        uri,
        mimeType: 'text/typescript',
        text: cached.content,
      };
    }

    // Mock file content
    const content = this.getMockFileContent(filePath);

    // Cache it
    this.fileCache.set(filePath, { content, mtime: Date.now() });

    return {
      uri,
      mimeType: 'text/typescript',
      text: content,
    };
  }

  async listResources(): Promise<MCPResource[]> {
    // Mock test files
    const files = [
      'login.spec.ts',
      'dashboard.spec.ts',
      'checkout.spec.ts',
      'api/users.spec.ts',
      'api/products.spec.ts',
    ];

    return files.map(file => ({
      uri: `test://files/${file}`,
      name: file,
      description: `Test file: ${file}`,
      mimeType: 'text/typescript',
    }));
  }

  supportsSubscription(): boolean {
    return true;
  }

  private getMockFileContent(filePath: string): string {
    return `
import { test, expect } from '@playwright/test';

test.describe('${filePath.replace('.spec.ts', '')}', () => {
  test('should work correctly', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Expected/);
  });
});
    `.trim();
  }
}

// ============================================
// 4. Test Results Resource Provider
// ============================================

class TestResultsResourceProvider implements ResourceProvider {
  private results: Map<string, TestRunResult> = new Map();

  addResult(result: TestRunResult): void {
    this.results.set(result.runId, result);
  }

  async getResource(uri: string): Promise<MCPResource | null> {
    if (!uri.startsWith('test://results/')) {
      return null;
    }

    const runId = uri.replace('test://results/', '');

    if (runId === 'latest') {
      return {
        uri,
        name: 'Latest Test Results',
        description: 'Results from the most recent test run',
        mimeType: 'application/json',
      };
    }

    const result = this.results.get(runId);
    if (!result) return null;

    return {
      uri,
      name: `Test Run ${runId}`,
      description: `Results from test run ${runId}`,
      mimeType: 'application/json',
    };
  }

  async readResource(uri: string): Promise<ResourceContent> {
    const runId = uri.replace('test://results/', '');

    let result: TestRunResult | undefined;

    if (runId === 'latest') {
      const allResults = Array.from(this.results.values());
      result = allResults[allResults.length - 1];
    } else {
      result = this.results.get(runId);
    }

    if (!result) {
      throw new Error(`Result not found: ${runId}`);
    }

    return {
      uri,
      mimeType: 'application/json',
      text: JSON.stringify(result, null, 2),
    };
  }

  async listResources(): Promise<MCPResource[]> {
    const resources: MCPResource[] = [
      {
        uri: 'test://results/latest',
        name: 'Latest Results',
        description: 'Most recent test run results',
        mimeType: 'application/json',
      },
    ];

    for (const [runId, result] of this.results) {
      resources.push({
        uri: `test://results/${runId}`,
        name: `Run ${runId}`,
        description: `${result.status} - ${result.passed}/${result.total} passed`,
        mimeType: 'application/json',
      });
    }

    return resources;
  }

  supportsSubscription(): boolean {
    return true;
  }
}

interface TestRunResult {
  runId: string;
  status: 'passed' | 'failed' | 'running';
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  duration: number;
  timestamp: string;
}

// ============================================
// 5. Resource Manager
// ============================================

class ResourceManager {
  private providers: Map<string, ResourceProvider> = new Map();
  private subscriptions: Map<string, ResourceSubscription[]> = new Map();
  private cache: Map<string, { content: ResourceContent; expires: number }> = new Map();
  private cacheTTL = 60000; // 1 minute

  registerProvider(scheme: string, provider: ResourceProvider): void {
    this.providers.set(scheme, provider);
    console.log(`   Registered provider for: ${scheme}://`);
  }

  async listResources(): Promise<MCPResource[]> {
    const allResources: MCPResource[] = [];

    for (const provider of this.providers.values()) {
      const resources = await provider.listResources();
      allResources.push(...resources);
    }

    return allResources;
  }

  async readResource(uri: string): Promise<ResourceContent> {
    // Check cache
    const cached = this.cache.get(uri);
    if (cached && cached.expires > Date.now()) {
      console.log(`   Cache hit: ${uri}`);
      return cached.content;
    }

    // Find provider
    const scheme = uri.split('://')[0];
    const provider = this.providers.get(scheme);

    if (!provider) {
      throw new Error(`No provider for scheme: ${scheme}`);
    }

    // Read resource
    const content = await provider.readResource(uri);

    // Cache it
    this.cache.set(uri, {
      content,
      expires: Date.now() + this.cacheTTL,
    });

    return content;
  }

  subscribe(uri: string, callback: (content: ResourceContent) => void): () => void {
    const subs = this.subscriptions.get(uri) || [];
    const subscription: ResourceSubscription = { uri, callback };
    subs.push(subscription);
    this.subscriptions.set(uri, subs);

    console.log(`   Subscribed to: ${uri}`);

    // Return unsubscribe function
    return () => {
      const currentSubs = this.subscriptions.get(uri) || [];
      const index = currentSubs.indexOf(subscription);
      if (index > -1) {
        currentSubs.splice(index, 1);
      }
    };
  }

  notifyChange(uri: string, content: ResourceContent): void {
    const subs = this.subscriptions.get(uri) || [];

    for (const sub of subs) {
      sub.callback(content);
    }

    // Invalidate cache
    this.cache.delete(uri);
  }

  clearCache(): void {
    this.cache.clear();
  }
}

// ============================================
// 6. Resource Templates
// ============================================

class ResourceTemplateManager {
  private templates: Map<string, ResourceTemplate> = new Map();

  registerTemplate(template: ResourceTemplate): void {
    this.templates.set(template.uriTemplate, template);
  }

  matchTemplate(uri: string): { template: ResourceTemplate; params: Record<string, string> } | null {
    for (const [pattern, template] of this.templates) {
      const params = this.extractParams(pattern, uri);
      if (params) {
        return { template, params };
      }
    }
    return null;
  }

  private extractParams(pattern: string, uri: string): Record<string, string> | null {
    // Simple pattern matching: test://results/{runId}
    const patternParts = pattern.split('/');
    const uriParts = uri.split('/');

    if (patternParts.length !== uriParts.length) {
      return null;
    }

    const params: Record<string, string> = {};

    for (let i = 0; i < patternParts.length; i++) {
      const patternPart = patternParts[i];
      const uriPart = uriParts[i];

      if (patternPart.startsWith('{') && patternPart.endsWith('}')) {
        const paramName = patternPart.slice(1, -1);
        params[paramName] = uriPart;
      } else if (patternPart !== uriPart) {
        return null;
      }
    }

    return params;
  }

  listTemplates(): ResourceTemplate[] {
    return Array.from(this.templates.values());
  }
}

// ============================================
// 7. Example Usage
// ============================================

async function exampleResourceManagement() {
  console.log('='.repeat(50));
  console.log('📁 MCP RESOURCE MANAGEMENT');
  console.log('='.repeat(50));

  const manager = new ResourceManager();

  // Register providers
  console.log('\n1️⃣ Register Providers:');
  manager.registerProvider('test', new TestFileResourceProvider());

  const resultsProvider = new TestResultsResourceProvider();
  resultsProvider.addResult({
    runId: 'run-001',
    status: 'passed',
    total: 10,
    passed: 9,
    failed: 1,
    skipped: 0,
    duration: 5000,
    timestamp: new Date().toISOString(),
  });
  manager.registerProvider('test', resultsProvider);

  // List resources
  console.log('\n2️⃣ List Resources:');
  const resources = await manager.listResources();
  resources.slice(0, 5).forEach(r => console.log(`   - ${r.uri}: ${r.name}`));

  // Read resource
  console.log('\n3️⃣ Read Resource:');
  const content = await manager.readResource('test://files/login.spec.ts');
  console.log(`   Content (first 100 chars): ${content.text?.substring(0, 100)}...`);

  // Subscribe to changes
  console.log('\n4️⃣ Subscribe to Changes:');
  const unsubscribe = manager.subscribe('test://results/latest', (newContent) => {
    console.log(`   Update received: ${newContent.uri}`);
  });

  // Simulate change
  manager.notifyChange('test://results/latest', {
    uri: 'test://results/latest',
    mimeType: 'application/json',
    text: '{"status": "updated"}',
  });

  unsubscribe();

  // Resource templates
  console.log('\n5️⃣ Resource Templates:');
  const templateManager = new ResourceTemplateManager();

  templateManager.registerTemplate({
    uriTemplate: 'test://results/{runId}',
    name: 'Test Run Results',
    description: 'Results for a specific test run',
    mimeType: 'application/json',
  });

  const match = templateManager.matchTemplate('test://results/run-001');
  if (match) {
    console.log(`   Matched template: ${match.template.name}`);
    console.log(`   Params: ${JSON.stringify(match.params)}`);
  }
}

/**
 * EXERCISE:
 * 1. Implement binary resource support
 * 2. Add resource versioning
 * 3. Create resource search
 * 4. Implement resource permissions
 * 5. Add resource compression
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you handle large resources?
 * A1: Use streaming, pagination, or range requests.
 *     Implement lazy loading and caching.
 *     Consider compression for text resources.
 *
 * Q2: How do you secure resources?
 * A2: Implement URI-based access control, validate
 *     all URIs, use authentication tokens, and
 *     audit resource access.
 */

/**
 * LEARNING:
 * - Resources expose data via URIs
 * - Providers handle different resource types
 * - Subscriptions enable real-time updates
 * - Caching improves performance
 *
 * ONE LINER:
 * "MCP resources: Giving AI agents access to test data."
 */

export { ResourceManager, TestFileResourceProvider, TestResultsResourceProvider };
