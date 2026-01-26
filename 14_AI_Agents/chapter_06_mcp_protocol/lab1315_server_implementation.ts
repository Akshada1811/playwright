/**
 * Lab 1315: MCP Server Implementation for Test Automation
 *
 * CONCEPT:
 * An MCP server exposes test automation capabilities to AI agents.
 * It handles tool execution, resource management, and provides
 * test-related prompts.
 *
 * BULLET POINTS:
 * - Server lifecycle management
 * - Tool registration and execution
 * - Resource exposure (test files, results)
 * - Prompt templates for test tasks
 * - Error handling and logging
 *
 * EXAMPLES:
 * - Playwright test execution server
 * - Test results server
 * - Test data management server
 */

// ============================================
// 1. Server Types
// ============================================

interface ServerConfig {
  name: string;
  version: string;
  capabilities: ServerCapabilities;
}

interface ServerCapabilities {
  tools?: { listChanged?: boolean };
  resources?: { subscribe?: boolean; listChanged?: boolean };
  prompts?: { listChanged?: boolean };
  logging?: {};
}

interface Tool {
  name: string;
  description: string;
  inputSchema: ToolSchema;
  handler: (args: Record<string, any>) => Promise<ToolResult>;
}

interface ToolSchema {
  type: 'object';
  properties: Record<string, any>;
  required?: string[];
}

interface ToolResult {
  content: ContentItem[];
  isError?: boolean;
}

interface ContentItem {
  type: 'text' | 'image' | 'resource';
  text?: string;
  data?: string;
  mimeType?: string;
}

interface Resource {
  uri: string;
  name: string;
  description?: string;
  mimeType?: string;
  handler: () => Promise<ResourceContent>;
}

interface ResourceContent {
  uri: string;
  mimeType?: string;
  text?: string;
  blob?: string;
}

interface Prompt {
  name: string;
  description?: string;
  arguments?: PromptArgument[];
  handler: (args: Record<string, string>) => Promise<PromptMessage[]>;
}

interface PromptArgument {
  name: string;
  description?: string;
  required?: boolean;
}

interface PromptMessage {
  role: 'user' | 'assistant';
  content: ContentItem;
}

// ============================================
// 2. MCP Server Base
// ============================================

class MCPServer {
  private config: ServerConfig;
  private tools: Map<string, Tool> = new Map();
  private resources: Map<string, Resource> = new Map();
  private prompts: Map<string, Prompt> = new Map();
  private initialized = false;

  constructor(config: ServerConfig) {
    this.config = config;
  }

  // Register a tool
  registerTool(tool: Tool): void {
    this.tools.set(tool.name, tool);
    console.log(`   Registered tool: ${tool.name}`);
  }

  // Register a resource
  registerResource(resource: Resource): void {
    this.resources.set(resource.uri, resource);
    console.log(`   Registered resource: ${resource.uri}`);
  }

  // Register a prompt
  registerPrompt(prompt: Prompt): void {
    this.prompts.set(prompt.name, prompt);
    console.log(`   Registered prompt: ${prompt.name}`);
  }

  // Handle initialize request
  async handleInitialize(params: any): Promise<any> {
    console.log(`   Client: ${params.clientInfo.name} v${params.clientInfo.version}`);

    this.initialized = true;

    return {
      protocolVersion: '2024-11-05',
      capabilities: this.config.capabilities,
      serverInfo: {
        name: this.config.name,
        version: this.config.version,
      },
    };
  }

  // Handle tools/list
  async handleListTools(): Promise<any> {
    const tools = Array.from(this.tools.values()).map(t => ({
      name: t.name,
      description: t.description,
      inputSchema: t.inputSchema,
    }));

    return { tools };
  }

  // Handle tools/call
  async handleCallTool(params: { name: string; arguments?: Record<string, any> }): Promise<ToolResult> {
    const tool = this.tools.get(params.name);

    if (!tool) {
      return {
        content: [{ type: 'text', text: `Tool not found: ${params.name}` }],
        isError: true,
      };
    }

    try {
      console.log(`   Executing tool: ${params.name}`);
      return await tool.handler(params.arguments || {});
    } catch (error: any) {
      return {
        content: [{ type: 'text', text: `Error: ${error.message}` }],
        isError: true,
      };
    }
  }

  // Handle resources/list
  async handleListResources(): Promise<any> {
    const resources = Array.from(this.resources.values()).map(r => ({
      uri: r.uri,
      name: r.name,
      description: r.description,
      mimeType: r.mimeType,
    }));

    return { resources };
  }

  // Handle resources/read
  async handleReadResource(params: { uri: string }): Promise<any> {
    const resource = this.resources.get(params.uri);

    if (!resource) {
      throw new Error(`Resource not found: ${params.uri}`);
    }

    const content = await resource.handler();
    return { contents: [content] };
  }

  // Handle prompts/list
  async handleListPrompts(): Promise<any> {
    const prompts = Array.from(this.prompts.values()).map(p => ({
      name: p.name,
      description: p.description,
      arguments: p.arguments,
    }));

    return { prompts };
  }

  // Handle prompts/get
  async handleGetPrompt(params: { name: string; arguments?: Record<string, string> }): Promise<any> {
    const prompt = this.prompts.get(params.name);

    if (!prompt) {
      throw new Error(`Prompt not found: ${params.name}`);
    }

    const messages = await prompt.handler(params.arguments || {});
    return { messages };
  }
}

// ============================================
// 3. Test Automation Server
// ============================================

class TestAutomationServer extends MCPServer {
  private testResults: Map<string, TestResult> = new Map();

  constructor() {
    super({
      name: 'playwright-test-server',
      version: '1.0.0',
      capabilities: {
        tools: { listChanged: true },
        resources: { subscribe: true, listChanged: true },
        prompts: { listChanged: true },
        logging: {},
      },
    });

    this.registerTestTools();
    this.registerTestResources();
    this.registerTestPrompts();
  }

  private registerTestTools(): void {
    // Run test tool
    this.registerTool({
      name: 'run_test',
      description: 'Execute a Playwright test file',
      inputSchema: {
        type: 'object',
        properties: {
          testFile: { type: 'string', description: 'Path to test file' },
          browser: { type: 'string', enum: ['chromium', 'firefox', 'webkit'] },
          headed: { type: 'boolean', description: 'Run in headed mode' },
        },
        required: ['testFile'],
      },
      handler: async (args) => this.runTest(args),
    });

    // Get test results tool
    this.registerTool({
      name: 'get_test_results',
      description: 'Get results of a test run',
      inputSchema: {
        type: 'object',
        properties: {
          runId: { type: 'string', description: 'Test run ID' },
        },
        required: ['runId'],
      },
      handler: async (args) => this.getTestResults(args.runId),
    });

    // Analyze failure tool
    this.registerTool({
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
      handler: async (args) => this.analyzeFailure(args.runId, args.testName),
    });
  }

  private registerTestResources(): void {
    // Test files resource
    this.registerResource({
      uri: 'test://files',
      name: 'Test Files',
      description: 'List of available test files',
      mimeType: 'application/json',
      handler: async () => ({
        uri: 'test://files',
        mimeType: 'application/json',
        text: JSON.stringify([
          'tests/login.spec.ts',
          'tests/dashboard.spec.ts',
          'tests/checkout.spec.ts',
        ]),
      }),
    });

    // Latest results resource
    this.registerResource({
      uri: 'test://results/latest',
      name: 'Latest Test Results',
      description: 'Results from the most recent test run',
      mimeType: 'application/json',
      handler: async () => ({
        uri: 'test://results/latest',
        mimeType: 'application/json',
        text: JSON.stringify(this.getLatestResults()),
      }),
    });
  }

  private registerTestPrompts(): void {
    // Test generation prompt
    this.registerPrompt({
      name: 'generate_test',
      description: 'Generate a Playwright test from a requirement',
      arguments: [
        { name: 'requirement', description: 'The requirement to test', required: true },
        { name: 'pageUrl', description: 'The page URL to test' },
      ],
      handler: async (args) => [{
        role: 'user',
        content: {
          type: 'text',
          text: `Generate a Playwright test for this requirement:

Requirement: ${args.requirement}
${args.pageUrl ? `Page URL: ${args.pageUrl}` : ''}

Please create a complete test with:
1. Descriptive test name
2. Page navigation
3. User interactions
4. Assertions`,
        },
      }],
    });

    // Debug test prompt
    this.registerPrompt({
      name: 'debug_test',
      description: 'Help debug a failing test',
      arguments: [
        { name: 'testCode', description: 'The failing test code', required: true },
        { name: 'errorMessage', description: 'The error message', required: true },
      ],
      handler: async (args) => [{
        role: 'user',
        content: {
          type: 'text',
          text: `Help me debug this failing Playwright test:

Test Code:
\`\`\`typescript
${args.testCode}
\`\`\`

Error Message:
${args.errorMessage}

Please analyze the issue and suggest fixes.`,
        },
      }],
    });
  }

  // Tool implementations
  private async runTest(args: Record<string, any>): Promise<ToolResult> {
    const runId = `run-${Date.now()}`;

    // Simulate test execution
    const result: TestResult = {
      runId,
      testFile: args.testFile,
      browser: args.browser || 'chromium',
      status: Math.random() > 0.3 ? 'passed' : 'failed',
      duration: Math.floor(Math.random() * 5000) + 1000,
      timestamp: new Date().toISOString(),
    };

    this.testResults.set(runId, result);

    return {
      content: [{
        type: 'text',
        text: `Test execution completed:
- Run ID: ${runId}
- File: ${args.testFile}
- Status: ${result.status}
- Duration: ${result.duration}ms`,
      }],
    };
  }

  private async getTestResults(runId: string): Promise<ToolResult> {
    const result = this.testResults.get(runId);

    if (!result) {
      return {
        content: [{ type: 'text', text: `No results found for run: ${runId}` }],
        isError: true,
      };
    }

    return {
      content: [{
        type: 'text',
        text: JSON.stringify(result, null, 2),
      }],
    };
  }

  private async analyzeFailure(runId: string, testName: string): Promise<ToolResult> {
    return {
      content: [{
        type: 'text',
        text: `Analysis for ${testName} in run ${runId}:

Likely Causes:
1. Element not found - selector may have changed
2. Timing issue - element not ready when accessed
3. Network delay - API response slower than expected

Suggested Fixes:
1. Update selector to use data-testid
2. Add explicit wait for element
3. Increase timeout for network requests`,
      }],
    };
  }

  private getLatestResults(): TestResult | null {
    const results = Array.from(this.testResults.values());
    return results.length > 0 ? results[results.length - 1] : null;
  }
}

interface TestResult {
  runId: string;
  testFile: string;
  browser: string;
  status: 'passed' | 'failed' | 'skipped';
  duration: number;
  timestamp: string;
}

// ============================================
// 4. Example Usage
// ============================================

async function exampleMCPServer() {
  console.log('='.repeat(50));
  console.log('🖥️ MCP SERVER IMPLEMENTATION');
  console.log('='.repeat(50));

  const server = new TestAutomationServer();

  // Initialize
  console.log('\n1️⃣ Initialize:');
  const initResult = await server.handleInitialize({
    protocolVersion: '2024-11-05',
    capabilities: {},
    clientInfo: { name: 'test-client', version: '1.0.0' },
  });
  console.log(`   Server: ${initResult.serverInfo.name}`);

  // List tools
  console.log('\n2️⃣ List Tools:');
  const tools = await server.handleListTools();
  tools.tools.forEach((t: any) => console.log(`   - ${t.name}: ${t.description}`));

  // Call tool
  console.log('\n3️⃣ Call Tool (run_test):');
  const runResult = await server.handleCallTool({
    name: 'run_test',
    arguments: { testFile: 'tests/login.spec.ts', browser: 'chromium' },
  });
  console.log(`   ${runResult.content[0].text}`);

  // List resources
  console.log('\n4️⃣ List Resources:');
  const resources = await server.handleListResources();
  resources.resources.forEach((r: any) => console.log(`   - ${r.uri}: ${r.name}`));

  // List prompts
  console.log('\n5️⃣ List Prompts:');
  const prompts = await server.handleListPrompts();
  prompts.prompts.forEach((p: any) => console.log(`   - ${p.name}: ${p.description}`));
}

/**
 * EXERCISE:
 * 1. Add authentication to the server
 * 2. Implement resource subscriptions
 * 3. Add logging capabilities
 * 4. Create server health checks
 * 5. Implement rate limiting
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you handle long-running tools?
 * A1: Use progress notifications to report status,
 *     implement cancellation support, and consider
 *     streaming results.
 *
 * Q2: How do you secure an MCP server?
 * A2: Implement authentication, validate all inputs,
 *     use capability restrictions, and audit all
 *     tool executions.
 */

/**
 * LEARNING:
 * - Servers expose tools, resources, and prompts
 * - Tool handlers execute test automation tasks
 * - Resources provide access to test artifacts
 * - Prompts guide AI interactions
 *
 * ONE LINER:
 * "MCP servers: Bridging AI agents and test automation."
 */

export { MCPServer, TestAutomationServer };
