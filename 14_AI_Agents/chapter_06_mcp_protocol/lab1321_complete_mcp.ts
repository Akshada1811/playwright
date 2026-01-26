/**
 * Lab 1321: Complete MCP Test Automation Server
 *
 * CONCEPT:
 * This lab brings together all MCP components to create a
 * complete test automation server that AI agents can use
 * to run tests, analyze results, and generate test code.
 *
 * BULLET POINTS:
 * - Full MCP server implementation
 * - Test automation tools
 * - Test resources
 * - Security integration
 * - Debug support
 *
 * EXAMPLES:
 * - Complete test automation MCP server
 * - AI-driven test execution
 * - Intelligent test analysis
 */

// ============================================
// 1. Core Types
// ============================================

interface MCPMessage {
  jsonrpc: '2.0';
  id?: string | number;
  method?: string;
  params?: any;
  result?: any;
  error?: { code: number; message: string; data?: any };
}

interface ServerCapabilities {
  tools?: { listChanged?: boolean };
  resources?: { subscribe?: boolean; listChanged?: boolean };
  prompts?: { listChanged?: boolean };
}

interface Tool {
  name: string;
  description: string;
  inputSchema: any;
}

interface Resource {
  uri: string;
  name: string;
  description?: string;
  mimeType?: string;
}

interface Prompt {
  name: string;
  description?: string;
  arguments?: { name: string; description?: string; required?: boolean }[];
}

// ============================================
// 2. Test Automation MCP Server
// ============================================

class TestAutomationMCPServer {
  private tools: Map<string, { definition: Tool; handler: (args: any) => Promise<any> }> = new Map();
  private resources: Map<string, { definition: Resource; reader: () => Promise<any> }> = new Map();
  private prompts: Map<string, { definition: Prompt; generator: (args: any) => Promise<any> }> = new Map();
  private testResults: Map<string, TestResult> = new Map();
  private initialized = false;

  constructor() {
    this.registerTools();
    this.registerResources();
    this.registerPrompts();
  }

  // Handle incoming messages
  async handleMessage(message: MCPMessage): Promise<MCPMessage | null> {
    if (!message.method) {
      return this.createError(message.id, -32600, 'Invalid request');
    }

    try {
      switch (message.method) {
        case 'initialize':
          return this.handleInitialize(message);
        case 'tools/list':
          return this.handleToolsList(message);
        case 'tools/call':
          return this.handleToolsCall(message);
        case 'resources/list':
          return this.handleResourcesList(message);
        case 'resources/read':
          return this.handleResourcesRead(message);
        case 'prompts/list':
          return this.handlePromptsList(message);
        case 'prompts/get':
          return this.handlePromptsGet(message);
        default:
          return this.createError(message.id, -32601, `Method not found: ${message.method}`);
      }
    } catch (error: any) {
      return this.createError(message.id, -32603, error.message);
    }
  }

  // Initialize handler
  private handleInitialize(message: MCPMessage): MCPMessage {
    this.initialized = true;

    return {
      jsonrpc: '2.0',
      id: message.id,
      result: {
        protocolVersion: '2024-11-05',
        capabilities: {
          tools: { listChanged: true },
          resources: { subscribe: true, listChanged: true },
          prompts: { listChanged: true },
        } as ServerCapabilities,
        serverInfo: {
          name: 'test-automation-server',
          version: '1.0.0',
        },
      },
    };
  }

  // Tools handlers
  private handleToolsList(message: MCPMessage): MCPMessage {
    const tools = Array.from(this.tools.values()).map(t => t.definition);

    return {
      jsonrpc: '2.0',
      id: message.id,
      result: { tools },
    };
  }

  private async handleToolsCall(message: MCPMessage): Promise<MCPMessage> {
    const { name, arguments: args } = message.params || {};
    const tool = this.tools.get(name);

    if (!tool) {
      return this.createError(message.id, -32602, `Tool not found: ${name}`);
    }

    const result = await tool.handler(args || {});

    return {
      jsonrpc: '2.0',
      id: message.id,
      result: {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      },
    };
  }

  // Resources handlers
  private handleResourcesList(message: MCPMessage): MCPMessage {
    const resources = Array.from(this.resources.values()).map(r => r.definition);

    return {
      jsonrpc: '2.0',
      id: message.id,
      result: { resources },
    };
  }

  private async handleResourcesRead(message: MCPMessage): Promise<MCPMessage> {
    const { uri } = message.params || {};
    const resource = this.resources.get(uri);

    if (!resource) {
      return this.createError(message.id, -32602, `Resource not found: ${uri}`);
    }

    const content = await resource.reader();

    return {
      jsonrpc: '2.0',
      id: message.id,
      result: {
        contents: [{
          uri,
          mimeType: resource.definition.mimeType || 'text/plain',
          text: typeof content === 'string' ? content : JSON.stringify(content, null, 2),
        }],
      },
    };
  }

  // Prompts handlers
  private handlePromptsList(message: MCPMessage): MCPMessage {
    const prompts = Array.from(this.prompts.values()).map(p => p.definition);

    return {
      jsonrpc: '2.0',
      id: message.id,
      result: { prompts },
    };
  }

  private async handlePromptsGet(message: MCPMessage): Promise<MCPMessage> {
    const { name, arguments: args } = message.params || {};
    const prompt = this.prompts.get(name);

    if (!prompt) {
      return this.createError(message.id, -32602, `Prompt not found: ${name}`);
    }

    const result = await prompt.generator(args || {});

    return {
      jsonrpc: '2.0',
      id: message.id,
      result,
    };
  }

  // Register test automation tools
  private registerTools(): void {
    // Run test tool
    this.tools.set('run_test', {
      definition: {
        name: 'run_test',
        description: 'Execute a Playwright test file',
        inputSchema: {
          type: 'object',
          properties: {
            testFile: { type: 'string', description: 'Path to test file' },
            browser: { type: 'string', enum: ['chromium', 'firefox', 'webkit'] },
            headed: { type: 'boolean', default: false },
          },
          required: ['testFile'],
        },
      },
      handler: async (args) => this.runTest(args),
    });

    // Get results tool
    this.tools.set('get_results', {
      definition: {
        name: 'get_results',
        description: 'Get test results for a run',
        inputSchema: {
          type: 'object',
          properties: {
            runId: { type: 'string', description: 'Test run ID' },
          },
          required: ['runId'],
        },
      },
      handler: async (args) => this.getResults(args.runId),
    });

    // Analyze failure tool
    this.tools.set('analyze_failure', {
      definition: {
        name: 'analyze_failure',
        description: 'Analyze a test failure and suggest fixes',
        inputSchema: {
          type: 'object',
          properties: {
            runId: { type: 'string' },
            testName: { type: 'string' },
          },
          required: ['runId', 'testName'],
        },
      },
      handler: async (args) => this.analyzeFailure(args.runId, args.testName),
    });

    // Generate test tool
    this.tools.set('generate_test', {
      definition: {
        name: 'generate_test',
        description: 'Generate a Playwright test from requirements',
        inputSchema: {
          type: 'object',
          properties: {
            requirement: { type: 'string', description: 'Test requirement' },
            pageUrl: { type: 'string', description: 'Page URL to test' },
          },
          required: ['requirement'],
        },
      },
      handler: async (args) => this.generateTest(args),
    });

    // List tests tool
    this.tools.set('list_tests', {
      definition: {
        name: 'list_tests',
        description: 'List available test files',
        inputSchema: {
          type: 'object',
          properties: {
            directory: { type: 'string', default: 'tests' },
          },
        },
      },
      handler: async (args) => this.listTests(args.directory || 'tests'),
    });
  }

  // Register resources
  private registerResources(): void {
    // Latest results resource
    this.resources.set('test://results/latest', {
      definition: {
        uri: 'test://results/latest',
        name: 'Latest Test Results',
        description: 'Results from the most recent test run',
        mimeType: 'application/json',
      },
      reader: async () => {
        const results = Array.from(this.testResults.values());
        return results[results.length - 1] || { message: 'No results available' };
      },
    });

    // Test configuration resource
    this.resources.set('test://config/playwright', {
      definition: {
        uri: 'test://config/playwright',
        name: 'Playwright Configuration',
        description: 'Current Playwright configuration',
        mimeType: 'application/json',
      },
      reader: async () => ({
        testDir: './tests',
        timeout: 30000,
        retries: 2,
        workers: 4,
        reporter: [['html'], ['json', { outputFile: 'results.json' }]],
        use: {
          baseURL: 'http://localhost:3000',
          trace: 'on-first-retry',
          screenshot: 'only-on-failure',
        },
      }),
    });

    // Test summary resource
    this.resources.set('test://summary', {
      definition: {
        uri: 'test://summary',
        name: 'Test Summary',
        description: 'Summary of all test runs',
        mimeType: 'application/json',
      },
      reader: async () => {
        const results = Array.from(this.testResults.values());
        return {
          totalRuns: results.length,
          passed: results.filter(r => r.status === 'passed').length,
          failed: results.filter(r => r.status === 'failed').length,
          lastRun: results[results.length - 1]?.timestamp,
        };
      },
    });
  }

  // Register prompts
  private registerPrompts(): void {
    // Test generation prompt
    this.prompts.set('generate_test_prompt', {
      definition: {
        name: 'generate_test_prompt',
        description: 'Generate a prompt for creating a Playwright test',
        arguments: [
          { name: 'feature', description: 'Feature to test', required: true },
          { name: 'pageUrl', description: 'Page URL' },
        ],
      },
      generator: async (args) => ({
        messages: [{
          role: 'user',
          content: {
            type: 'text',
            text: `Generate a Playwright test for the following feature:

Feature: ${args.feature}
${args.pageUrl ? `Page URL: ${args.pageUrl}` : ''}

Requirements:
1. Use TypeScript
2. Follow Page Object Model
3. Include proper assertions
4. Handle loading states
5. Add meaningful test descriptions`,
          },
        }],
      }),
    });

    // Failure analysis prompt
    this.prompts.set('analyze_failure_prompt', {
      definition: {
        name: 'analyze_failure_prompt',
        description: 'Generate a prompt for analyzing test failures',
        arguments: [
          { name: 'error', description: 'Error message', required: true },
          { name: 'testCode', description: 'Test code' },
        ],
      },
      generator: async (args) => ({
        messages: [{
          role: 'user',
          content: {
            type: 'text',
            text: `Analyze this test failure and suggest fixes:

Error: ${args.error}
${args.testCode ? `\nTest Code:\n${args.testCode}` : ''}

Please provide:
1. Root cause analysis
2. Suggested fixes
3. Prevention strategies`,
          },
        }],
      }),
    });
  }

  // Tool implementations
  private async runTest(args: { testFile: string; browser?: string; headed?: boolean }): Promise<TestResult> {
    const runId = `run_${Date.now()}`;

    // Simulate test execution
    const passed = Math.random() > 0.3;
    const result: TestResult = {
      runId,
      testFile: args.testFile,
      browser: args.browser || 'chromium',
      status: passed ? 'passed' : 'failed',
      duration: Math.floor(Math.random() * 5000) + 1000,
      timestamp: new Date().toISOString(),
      tests: [
        { name: 'should load page', status: 'passed', duration: 500 },
        { name: 'should display content', status: passed ? 'passed' : 'failed', duration: 800 },
        { name: 'should handle interaction', status: 'passed', duration: 600 },
      ],
      error: passed ? undefined : 'Element not found: [data-testid="submit"]',
    };

    this.testResults.set(runId, result);
    return result;
  }

  private async getResults(runId: string): Promise<TestResult | { error: string }> {
    const result = this.testResults.get(runId);
    if (!result) {
      return { error: `Results not found for run: ${runId}` };
    }
    return result;
  }

  private async analyzeFailure(runId: string, testName: string): Promise<FailureAnalysis> {
    const result = this.testResults.get(runId);

    return {
      runId,
      testName,
      analysis: {
        rootCause: 'Element selector may have changed or element not rendered',
        suggestions: [
          'Verify the selector is correct',
          'Add explicit wait for element',
          'Check if element is inside iframe',
          'Verify page has fully loaded',
        ],
        confidence: 0.85,
      },
      relatedFailures: [],
    };
  }

  private async generateTest(args: { requirement: string; pageUrl?: string }): Promise<GeneratedTest> {
    return {
      requirement: args.requirement,
      code: `
import { test, expect } from '@playwright/test';

test.describe('${args.requirement}', () => {
  test('should fulfill requirement', async ({ page }) => {
    ${args.pageUrl ? `await page.goto('${args.pageUrl}');` : '// Navigate to page'}

    // TODO: Implement test based on requirement
    // ${args.requirement}

    await expect(page).toHaveTitle(/Expected Title/);
  });
});
      `.trim(),
      suggestions: [
        'Add more specific assertions',
        'Consider edge cases',
        'Add error handling',
      ],
    };
  }

  private async listTests(directory: string): Promise<{ files: string[] }> {
    return {
      files: [
        `${directory}/login.spec.ts`,
        `${directory}/dashboard.spec.ts`,
        `${directory}/checkout.spec.ts`,
        `${directory}/api/users.spec.ts`,
        `${directory}/api/products.spec.ts`,
      ],
    };
  }

  private createError(id: string | number | undefined, code: number, message: string): MCPMessage {
    return {
      jsonrpc: '2.0',
      id,
      error: { code, message },
    };
  }
}

interface TestResult {
  runId: string;
  testFile: string;
  browser: string;
  status: 'passed' | 'failed' | 'skipped';
  duration: number;
  timestamp: string;
  tests: { name: string; status: string; duration: number }[];
  error?: string;
}

interface FailureAnalysis {
  runId: string;
  testName: string;
  analysis: {
    rootCause: string;
    suggestions: string[];
    confidence: number;
  };
  relatedFailures: string[];
}

interface GeneratedTest {
  requirement: string;
  code: string;
  suggestions: string[];
}

// ============================================
// 3. Example Usage
// ============================================

async function exampleCompleteMCP() {
  console.log('='.repeat(50));
  console.log('🚀 COMPLETE MCP TEST AUTOMATION SERVER');
  console.log('='.repeat(50));

  const server = new TestAutomationMCPServer();

  // 1. Initialize
  console.log('\n1️⃣ Initialize:');
  const initResponse = await server.handleMessage({
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: { protocolVersion: '2024-11-05' },
  });
  console.log(`   Server: ${initResponse?.result?.serverInfo?.name}`);
  console.log(`   Version: ${initResponse?.result?.serverInfo?.version}`);

  // 2. List tools
  console.log('\n2️⃣ List Tools:');
  const toolsResponse = await server.handleMessage({
    jsonrpc: '2.0',
    id: 2,
    method: 'tools/list',
  });
  const tools = toolsResponse?.result?.tools || [];
  tools.forEach((t: Tool) => console.log(`   - ${t.name}: ${t.description}`));

  // 3. Run test
  console.log('\n3️⃣ Run Test:');
  const runResponse = await server.handleMessage({
    jsonrpc: '2.0',
    id: 3,
    method: 'tools/call',
    params: {
      name: 'run_test',
      arguments: { testFile: 'tests/login.spec.ts', browser: 'chromium' },
    },
  });
  const runResult = JSON.parse(runResponse?.result?.content[0]?.text || '{}');
  console.log(`   Run ID: ${runResult.runId}`);
  console.log(`   Status: ${runResult.status}`);
  console.log(`   Duration: ${runResult.duration}ms`);

  // 4. List resources
  console.log('\n4️⃣ List Resources:');
  const resourcesResponse = await server.handleMessage({
    jsonrpc: '2.0',
    id: 4,
    method: 'resources/list',
  });
  const resources = resourcesResponse?.result?.resources || [];
  resources.forEach((r: Resource) => console.log(`   - ${r.uri}: ${r.name}`));

  // 5. Read resource
  console.log('\n5️⃣ Read Resource:');
  const readResponse = await server.handleMessage({
    jsonrpc: '2.0',
    id: 5,
    method: 'resources/read',
    params: { uri: 'test://results/latest' },
  });
  console.log(`   Latest result: ${readResponse?.result?.contents[0]?.text?.substring(0, 100)}...`);

  // 6. Get prompt
  console.log('\n6️⃣ Get Prompt:');
  const promptResponse = await server.handleMessage({
    jsonrpc: '2.0',
    id: 6,
    method: 'prompts/get',
    params: {
      name: 'generate_test_prompt',
      arguments: { feature: 'User login with email', pageUrl: 'http://localhost:3000/login' },
    },
  });
  const promptText = promptResponse?.result?.messages[0]?.content?.text || '';
  console.log(`   Prompt: ${promptText.substring(0, 100)}...`);
}

/**
 * EXERCISE:
 * 1. Add WebSocket transport
 * 2. Implement test parallelization
 * 3. Add CI/CD integration
 * 4. Create test reporting dashboard
 * 5. Implement test prioritization
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you scale MCP servers?
 * A1: Use connection pooling, implement caching,
 *     distribute across workers, and use async
 *     processing for long operations.
 *
 * Q2: How do you handle long-running tests?
 * A2: Use progress notifications, implement
 *     cancellation support, stream results,
 *     and provide status polling endpoints.
 */

/**
 * LEARNING:
 * - MCP servers expose tools, resources, prompts
 * - JSON-RPC handles communication
 * - Test automation benefits from AI integration
 * - Complete servers need all components
 *
 * ONE LINER:
 * "Complete MCP: Where AI meets test automation."
 */

export { TestAutomationMCPServer };
