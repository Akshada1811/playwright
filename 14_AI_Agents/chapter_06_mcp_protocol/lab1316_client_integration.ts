/**
 * Lab 1316: MCP Client Integration for AI Agents
 *
 * CONCEPT:
 * An MCP client connects AI agents to test automation servers.
 * It handles connection management, tool discovery, and
 * orchestrates test execution through the protocol.
 *
 * BULLET POINTS:
 * - Connection lifecycle management
 * - Server capability discovery
 * - Tool invocation and result handling
 * - Resource access and caching
 * - Error handling and retries
 *
 * EXAMPLES:
 * - AI agent connecting to test server
 * - Multi-server orchestration
 * - Test execution workflows
 */

// ============================================
// 1. Client Types
// ============================================

interface ClientConfig {
  name: string;
  version: string;
  timeout?: number;
  retries?: number;
}

interface ServerInfo {
  name: string;
  version: string;
  capabilities: ServerCapabilities;
}

interface ServerCapabilities {
  tools?: { listChanged?: boolean };
  resources?: { subscribe?: boolean; listChanged?: boolean };
  prompts?: { listChanged?: boolean };
}

interface ToolInfo {
  name: string;
  description: string;
  inputSchema: Record<string, any>;
}

interface ResourceInfo {
  uri: string;
  name: string;
  description?: string;
  mimeType?: string;
}

interface PromptInfo {
  name: string;
  description?: string;
  arguments?: { name: string; required?: boolean }[];
}

// ============================================
// 2. MCP Client
// ============================================

class MCPClient {
  private config: ClientConfig;
  private transport: Transport;
  private serverInfo: ServerInfo | null = null;
  private tools: Map<string, ToolInfo> = new Map();
  private resources: Map<string, ResourceInfo> = new Map();
  private prompts: Map<string, PromptInfo> = new Map();
  private requestId = 0;
  private pendingRequests: Map<number, {
    resolve: (value: any) => void;
    reject: (error: Error) => void;
  }> = new Map();

  constructor(config: ClientConfig, transport: Transport) {
    this.config = config;
    this.transport = transport;
  }

  // Connect and initialize
  async connect(): Promise<ServerInfo> {
    console.log(`   Connecting to MCP server...`);

    // Send initialize request
    const result = await this.sendRequest('initialize', {
      protocolVersion: '2024-11-05',
      capabilities: {
        roots: { listChanged: true },
        sampling: {},
      },
      clientInfo: {
        name: this.config.name,
        version: this.config.version,
      },
    });

    this.serverInfo = {
      name: result.serverInfo.name,
      version: result.serverInfo.version,
      capabilities: result.capabilities,
    };

    // Send initialized notification
    await this.sendNotification('notifications/initialized');

    console.log(`   Connected to: ${this.serverInfo.name} v${this.serverInfo.version}`);

    // Discover capabilities
    await this.discoverCapabilities();

    return this.serverInfo;
  }

  // Discover server capabilities
  private async discoverCapabilities(): Promise<void> {
    if (this.serverInfo?.capabilities.tools) {
      await this.refreshTools();
    }

    if (this.serverInfo?.capabilities.resources) {
      await this.refreshResources();
    }

    if (this.serverInfo?.capabilities.prompts) {
      await this.refreshPrompts();
    }
  }

  // Refresh tool list
  async refreshTools(): Promise<ToolInfo[]> {
    const result = await this.sendRequest('tools/list');

    this.tools.clear();
    for (const tool of result.tools) {
      this.tools.set(tool.name, tool);
    }

    console.log(`   Discovered ${this.tools.size} tools`);
    return Array.from(this.tools.values());
  }

  // Refresh resource list
  async refreshResources(): Promise<ResourceInfo[]> {
    const result = await this.sendRequest('resources/list');

    this.resources.clear();
    for (const resource of result.resources) {
      this.resources.set(resource.uri, resource);
    }

    console.log(`   Discovered ${this.resources.size} resources`);
    return Array.from(this.resources.values());
  }

  // Refresh prompt list
  async refreshPrompts(): Promise<PromptInfo[]> {
    const result = await this.sendRequest('prompts/list');

    this.prompts.clear();
    for (const prompt of result.prompts) {
      this.prompts.set(prompt.name, prompt);
    }

    console.log(`   Discovered ${this.prompts.size} prompts`);
    return Array.from(this.prompts.values());
  }

  // Call a tool
  async callTool(name: string, args: Record<string, any> = {}): Promise<ToolCallResult> {
    const tool = this.tools.get(name);

    if (!tool) {
      throw new Error(`Tool not found: ${name}`);
    }

    console.log(`   Calling tool: ${name}`);

    const result = await this.sendRequest('tools/call', {
      name,
      arguments: args,
    });

    return {
      content: result.content,
      isError: result.isError || false,
    };
  }

  // Read a resource
  async readResource(uri: string): Promise<ResourceContent> {
    const resource = this.resources.get(uri);

    if (!resource) {
      throw new Error(`Resource not found: ${uri}`);
    }

    console.log(`   Reading resource: ${uri}`);

    const result = await this.sendRequest('resources/read', { uri });

    return result.contents[0];
  }

  // Get a prompt
  async getPrompt(name: string, args: Record<string, string> = {}): Promise<PromptMessage[]> {
    const prompt = this.prompts.get(name);

    if (!prompt) {
      throw new Error(`Prompt not found: ${name}`);
    }

    console.log(`   Getting prompt: ${name}`);

    const result = await this.sendRequest('prompts/get', {
      name,
      arguments: args,
    });

    return result.messages;
  }

  // Get available tools
  getTools(): ToolInfo[] {
    return Array.from(this.tools.values());
  }

  // Get available resources
  getResources(): ResourceInfo[] {
    return Array.from(this.resources.values());
  }

  // Get available prompts
  getPrompts(): PromptInfo[] {
    return Array.from(this.prompts.values());
  }

  // Send request
  private async sendRequest(method: string, params?: Record<string, any>): Promise<any> {
    const id = ++this.requestId;

    const request = {
      jsonrpc: '2.0',
      id,
      method,
      params,
    };

    return new Promise((resolve, reject) => {
      this.pendingRequests.set(id, { resolve, reject });

      // Simulate transport
      this.transport.send(JSON.stringify(request)).then(response => {
        const parsed = JSON.parse(response);

        if (parsed.error) {
          reject(new Error(parsed.error.message));
        } else {
          resolve(parsed.result);
        }

        this.pendingRequests.delete(id);
      });
    });
  }

  // Send notification
  private async sendNotification(method: string, params?: Record<string, any>): Promise<void> {
    const notification = {
      jsonrpc: '2.0',
      method,
      params,
    };

    await this.transport.send(JSON.stringify(notification));
  }

  // Disconnect
  async disconnect(): Promise<void> {
    console.log(`   Disconnecting from server...`);
    await this.transport.close();
  }
}

interface ToolCallResult {
  content: { type: string; text?: string }[];
  isError: boolean;
}

interface ResourceContent {
  uri: string;
  mimeType?: string;
  text?: string;
}

interface PromptMessage {
  role: 'user' | 'assistant';
  content: { type: string; text?: string };
}

// ============================================
// 3. Transport Interface
// ============================================

interface Transport {
  send(message: string): Promise<string>;
  close(): Promise<void>;
}

// Mock transport for demonstration
class MockTransport implements Transport {
  private mockServer: MockServer;

  constructor() {
    this.mockServer = new MockServer();
  }

  async send(message: string): Promise<string> {
    return this.mockServer.handleMessage(message);
  }

  async close(): Promise<void> {
    console.log('   Transport closed');
  }
}

class MockServer {
  handleMessage(message: string): string {
    const request = JSON.parse(message);

    // Handle different methods
    switch (request.method) {
      case 'initialize':
        return JSON.stringify({
          jsonrpc: '2.0',
          id: request.id,
          result: {
            protocolVersion: '2024-11-05',
            capabilities: { tools: {}, resources: {}, prompts: {} },
            serverInfo: { name: 'mock-server', version: '1.0.0' },
          },
        });

      case 'tools/list':
        return JSON.stringify({
          jsonrpc: '2.0',
          id: request.id,
          result: {
            tools: [
              { name: 'run_test', description: 'Run a test', inputSchema: { type: 'object', properties: {} } },
              { name: 'get_results', description: 'Get results', inputSchema: { type: 'object', properties: {} } },
            ],
          },
        });

      case 'resources/list':
        return JSON.stringify({
          jsonrpc: '2.0',
          id: request.id,
          result: {
            resources: [
              { uri: 'test://files', name: 'Test Files' },
              { uri: 'test://results', name: 'Test Results' },
            ],
          },
        });

      case 'prompts/list':
        return JSON.stringify({
          jsonrpc: '2.0',
          id: request.id,
          result: {
            prompts: [
              { name: 'generate_test', description: 'Generate a test' },
            ],
          },
        });

      case 'tools/call':
        return JSON.stringify({
          jsonrpc: '2.0',
          id: request.id,
          result: {
            content: [{ type: 'text', text: `Executed: ${request.params.name}` }],
          },
        });

      case 'resources/read':
        return JSON.stringify({
          jsonrpc: '2.0',
          id: request.id,
          result: {
            contents: [{ uri: request.params.uri, text: 'Resource content' }],
          },
        });

      case 'prompts/get':
        return JSON.stringify({
          jsonrpc: '2.0',
          id: request.id,
          result: {
            messages: [{ role: 'user', content: { type: 'text', text: 'Prompt content' } }],
          },
        });

      default:
        return JSON.stringify({
          jsonrpc: '2.0',
          id: request.id,
          result: {},
        });
    }
  }
}

// ============================================
// 4. Multi-Server Client
// ============================================

class MultiServerClient {
  private clients: Map<string, MCPClient> = new Map();

  async addServer(name: string, client: MCPClient): Promise<void> {
    await client.connect();
    this.clients.set(name, client);
  }

  async callTool(serverName: string, toolName: string, args: Record<string, any>): Promise<ToolCallResult> {
    const client = this.clients.get(serverName);
    if (!client) {
      throw new Error(`Server not found: ${serverName}`);
    }
    return client.callTool(toolName, args);
  }

  getAllTools(): { server: string; tool: ToolInfo }[] {
    const allTools: { server: string; tool: ToolInfo }[] = [];

    for (const [serverName, client] of this.clients) {
      for (const tool of client.getTools()) {
        allTools.push({ server: serverName, tool });
      }
    }

    return allTools;
  }

  async disconnectAll(): Promise<void> {
    for (const client of this.clients.values()) {
      await client.disconnect();
    }
    this.clients.clear();
  }
}

// ============================================
// 5. Example Usage
// ============================================

async function exampleMCPClient() {
  console.log('='.repeat(50));
  console.log('🔌 MCP CLIENT INTEGRATION');
  console.log('='.repeat(50));

  // Create client
  const transport = new MockTransport();
  const client = new MCPClient(
    { name: 'test-automation-agent', version: '1.0.0' },
    transport
  );

  // Connect
  console.log('\n1️⃣ Connect:');
  const serverInfo = await client.connect();
  console.log(`   Server: ${serverInfo.name}`);

  // List tools
  console.log('\n2️⃣ Available Tools:');
  const tools = client.getTools();
  tools.forEach(t => console.log(`   - ${t.name}: ${t.description}`));

  // Call tool
  console.log('\n3️⃣ Call Tool:');
  const result = await client.callTool('run_test', { testFile: 'login.spec.ts' });
  console.log(`   Result: ${result.content[0].text}`);

  // Read resource
  console.log('\n4️⃣ Read Resource:');
  const resource = await client.readResource('test://files');
  console.log(`   Content: ${resource.text}`);

  // Get prompt
  console.log('\n5️⃣ Get Prompt:');
  const messages = await client.getPrompt('generate_test', { requirement: 'Login test' });
  console.log(`   Messages: ${messages.length}`);

  // Multi-server
  console.log('\n6️⃣ Multi-Server Client:');
  const multiClient = new MultiServerClient();
  await multiClient.addServer('test-server', new MCPClient(
    { name: 'agent', version: '1.0.0' },
    new MockTransport()
  ));

  const allTools = multiClient.getAllTools();
  console.log(`   Total tools across servers: ${allTools.length}`);

  // Disconnect
  await client.disconnect();
  await multiClient.disconnectAll();
}

/**
 * EXERCISE:
 * 1. Implement connection pooling
 * 2. Add request caching
 * 3. Implement retry logic
 * 4. Add connection health monitoring
 * 5. Create tool execution queue
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you handle server disconnections?
 * A1: Implement reconnection logic with exponential
 *     backoff, cache server capabilities, and queue
 *     requests during reconnection.
 *
 * Q2: How do you optimize multi-server calls?
 * A2: Use parallel requests, implement request
 *     batching, cache tool lists, and route
 *     requests to least-loaded servers.
 */

/**
 * LEARNING:
 * - Clients manage server connections
 * - Capability discovery enables dynamic usage
 * - Multi-server support enables scaling
 * - Error handling ensures reliability
 *
 * ONE LINER:
 * "MCP clients: Connecting AI agents to test automation."
 */

export { MCPClient, MultiServerClient };
