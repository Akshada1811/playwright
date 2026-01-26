/**
 * Lab 1314: MCP Protocol Basics for Test Automation
 *
 * CONCEPT:
 * Model Context Protocol (MCP) is a standard for AI agents to
 * interact with external tools and resources. For test automation,
 * MCP enables AI to execute tests, analyze results, and manage
 * test infrastructure.
 *
 * BULLET POINTS:
 * - JSON-RPC 2.0 based communication
 * - Request/Response/Notification patterns
 * - Tools, Resources, and Prompts primitives
 * - Capability negotiation
 * - Transport agnostic (stdio, HTTP, WebSocket)
 *
 * EXAMPLES:
 * - AI agent running Playwright tests
 * - Test result analysis via MCP
 * - Test data management
 */

// ============================================
// 1. MCP Message Types
// ============================================

// JSON-RPC 2.0 base types
interface JsonRpcMessage {
  jsonrpc: '2.0';
}

interface JsonRpcRequest extends JsonRpcMessage {
  id: string | number;
  method: string;
  params?: Record<string, any>;
}

interface JsonRpcResponse extends JsonRpcMessage {
  id: string | number;
  result?: any;
  error?: JsonRpcError;
}

interface JsonRpcNotification extends JsonRpcMessage {
  method: string;
  params?: Record<string, any>;
}

interface JsonRpcError {
  code: number;
  message: string;
  data?: any;
}

// MCP-specific error codes
const MCPErrorCodes = {
  PARSE_ERROR: -32700,
  INVALID_REQUEST: -32600,
  METHOD_NOT_FOUND: -32601,
  INVALID_PARAMS: -32602,
  INTERNAL_ERROR: -32603,
  // MCP-specific
  TOOL_NOT_FOUND: -32001,
  RESOURCE_NOT_FOUND: -32002,
  PERMISSION_DENIED: -32003,
} as const;

// ============================================
// 2. MCP Primitives
// ============================================

// Tool definition
interface MCPTool {
  name: string;
  description: string;
  inputSchema: {
    type: 'object';
    properties: Record<string, PropertySchema>;
    required?: string[];
  };
}

interface PropertySchema {
  type: 'string' | 'number' | 'boolean' | 'array' | 'object';
  description?: string;
  enum?: string[];
  items?: PropertySchema;
}

// Resource definition
interface MCPResource {
  uri: string;
  name: string;
  description?: string;
  mimeType?: string;
}

// Prompt definition
interface MCPPrompt {
  name: string;
  description?: string;
  arguments?: PromptArgument[];
}

interface PromptArgument {
  name: string;
  description?: string;
  required?: boolean;
}

// ============================================
// 3. MCP Capabilities
// ============================================

interface ServerCapabilities {
  tools?: { listChanged?: boolean };
  resources?: { subscribe?: boolean; listChanged?: boolean };
  prompts?: { listChanged?: boolean };
  logging?: {};
}

interface ClientCapabilities {
  roots?: { listChanged?: boolean };
  sampling?: {};
}

interface InitializeParams {
  protocolVersion: string;
  capabilities: ClientCapabilities;
  clientInfo: {
    name: string;
    version: string;
  };
}

interface InitializeResult {
  protocolVersion: string;
  capabilities: ServerCapabilities;
  serverInfo: {
    name: string;
    version: string;
  };
}

// ============================================
// 4. Message Builder
// ============================================

class MCPMessageBuilder {
  private requestId = 0;

  // Create request
  createRequest(method: string, params?: Record<string, any>): JsonRpcRequest {
    return {
      jsonrpc: '2.0',
      id: ++this.requestId,
      method,
      params,
    };
  }

  // Create response
  createResponse(id: string | number, result: any): JsonRpcResponse {
    return {
      jsonrpc: '2.0',
      id,
      result,
    };
  }

  // Create error response
  createErrorResponse(id: string | number, code: number, message: string, data?: any): JsonRpcResponse {
    return {
      jsonrpc: '2.0',
      id,
      error: { code, message, data },
    };
  }

  // Create notification
  createNotification(method: string, params?: Record<string, any>): JsonRpcNotification {
    return {
      jsonrpc: '2.0',
      method,
      params,
    };
  }

  // Standard MCP requests
  createInitialize(clientInfo: { name: string; version: string }): JsonRpcRequest {
    return this.createRequest('initialize', {
      protocolVersion: '2024-11-05',
      capabilities: {
        roots: { listChanged: true },
        sampling: {},
      },
      clientInfo,
    });
  }

  createListTools(): JsonRpcRequest {
    return this.createRequest('tools/list');
  }

  createCallTool(name: string, args: Record<string, any>): JsonRpcRequest {
    return this.createRequest('tools/call', { name, arguments: args });
  }

  createListResources(): JsonRpcRequest {
    return this.createRequest('resources/list');
  }

  createReadResource(uri: string): JsonRpcRequest {
    return this.createRequest('resources/read', { uri });
  }
}

// ============================================
// 5. Message Parser
// ============================================

class MCPMessageParser {
  parse(data: string): JsonRpcMessage {
    try {
      const message = JSON.parse(data);

      if (message.jsonrpc !== '2.0') {
        throw new Error('Invalid JSON-RPC version');
      }

      return message;
    } catch (error) {
      throw new Error(`Parse error: ${error}`);
    }
  }

  isRequest(message: JsonRpcMessage): message is JsonRpcRequest {
    return 'id' in message && 'method' in message;
  }

  isResponse(message: JsonRpcMessage): message is JsonRpcResponse {
    return 'id' in message && !('method' in message);
  }

  isNotification(message: JsonRpcMessage): message is JsonRpcNotification {
    return !('id' in message) && 'method' in message;
  }

  isError(response: JsonRpcResponse): boolean {
    return 'error' in response && response.error !== undefined;
  }
}

// ============================================
// 6. Protocol Handler
// ============================================

class MCPProtocolHandler {
  private builder: MCPMessageBuilder;
  private parser: MCPMessageParser;
  private handlers: Map<string, (params: any) => Promise<any>> = new Map();

  constructor() {
    this.builder = new MCPMessageBuilder();
    this.parser = new MCPMessageParser();
  }

  // Register method handler
  registerHandler(method: string, handler: (params: any) => Promise<any>): void {
    this.handlers.set(method, handler);
  }

  // Handle incoming message
  async handleMessage(data: string): Promise<string | null> {
    const message = this.parser.parse(data);

    if (this.parser.isRequest(message)) {
      return this.handleRequest(message);
    }

    if (this.parser.isNotification(message)) {
      await this.handleNotification(message);
      return null;
    }

    return null;
  }

  private async handleRequest(request: JsonRpcRequest): Promise<string> {
    const handler = this.handlers.get(request.method);

    if (!handler) {
      const error = this.builder.createErrorResponse(
        request.id,
        MCPErrorCodes.METHOD_NOT_FOUND,
        `Method not found: ${request.method}`
      );
      return JSON.stringify(error);
    }

    try {
      const result = await handler(request.params);
      const response = this.builder.createResponse(request.id, result);
      return JSON.stringify(response);
    } catch (error: any) {
      const errorResponse = this.builder.createErrorResponse(
        request.id,
        MCPErrorCodes.INTERNAL_ERROR,
        error.message
      );
      return JSON.stringify(errorResponse);
    }
  }

  private async handleNotification(notification: JsonRpcNotification): Promise<void> {
    const handler = this.handlers.get(notification.method);
    if (handler) {
      await handler(notification.params);
    }
  }
}

// ============================================
// 7. Example Usage
// ============================================

async function exampleMCPBasics() {
  console.log('='.repeat(50));
  console.log('📡 MCP PROTOCOL BASICS');
  console.log('='.repeat(50));

  const builder = new MCPMessageBuilder();
  const parser = new MCPMessageParser();

  // 1. Create messages
  console.log('\n1️⃣ Creating Messages:');

  const initRequest = builder.createInitialize({
    name: 'test-automation-client',
    version: '1.0.0',
  });
  console.log('   Initialize request:', JSON.stringify(initRequest, null, 2).substring(0, 100) + '...');

  const toolsRequest = builder.createListTools();
  console.log('   List tools request:', JSON.stringify(toolsRequest));

  const callToolRequest = builder.createCallTool('run_test', {
    testFile: 'login.spec.ts',
    browser: 'chromium',
  });
  console.log('   Call tool request:', JSON.stringify(callToolRequest, null, 2).substring(0, 100) + '...');

  // 2. Parse messages
  console.log('\n2️⃣ Parsing Messages:');

  const responseData = JSON.stringify({
    jsonrpc: '2.0',
    id: 1,
    result: {
      protocolVersion: '2024-11-05',
      capabilities: { tools: { listChanged: true } },
      serverInfo: { name: 'test-server', version: '1.0.0' },
    },
  });

  const parsed = parser.parse(responseData);
  console.log('   Is response:', parser.isResponse(parsed));
  console.log('   Is error:', parser.isError(parsed as JsonRpcResponse));

  // 3. Protocol handler
  console.log('\n3️⃣ Protocol Handler:');

  const handler = new MCPProtocolHandler();

  handler.registerHandler('tools/list', async () => ({
    tools: [
      { name: 'run_test', description: 'Run a Playwright test' },
      { name: 'get_results', description: 'Get test results' },
    ],
  }));

  handler.registerHandler('tools/call', async (params) => ({
    content: [{ type: 'text', text: `Executed tool: ${params.name}` }],
  }));

  const request = JSON.stringify(builder.createListTools());
  const response = await handler.handleMessage(request);
  console.log('   Response:', response);

  // 4. Tool definition
  console.log('\n4️⃣ Tool Definition:');

  const runTestTool: MCPTool = {
    name: 'run_playwright_test',
    description: 'Execute a Playwright test file',
    inputSchema: {
      type: 'object',
      properties: {
        testFile: {
          type: 'string',
          description: 'Path to the test file',
        },
        browser: {
          type: 'string',
          description: 'Browser to use',
          enum: ['chromium', 'firefox', 'webkit'],
        },
        headed: {
          type: 'boolean',
          description: 'Run in headed mode',
        },
      },
      required: ['testFile'],
    },
  };

  console.log('   Tool:', runTestTool.name);
  console.log('   Description:', runTestTool.description);
  console.log('   Required params:', runTestTool.inputSchema.required);
}

/**
 * EXERCISE:
 * 1. Implement message validation
 * 2. Add batch request support
 * 3. Create transport abstraction
 * 4. Implement capability negotiation
 * 5. Add message logging
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: Why use JSON-RPC 2.0?
 * A1: It's a simple, well-defined protocol with
 *     request/response semantics, error handling,
 *     and batch support. Language agnostic.
 *
 * Q2: How does MCP differ from function calling?
 * A2: MCP is a full protocol with capability
 *     negotiation, resources, and prompts.
 *     Function calling is just tool invocation.
 */

/**
 * LEARNING:
 * - MCP uses JSON-RPC 2.0 for communication
 * - Tools, Resources, Prompts are core primitives
 * - Capability negotiation enables flexibility
 * - Transport agnostic design
 *
 * ONE LINER:
 * "MCP: The protocol for AI-powered test automation."
 */

export { MCPMessageBuilder, MCPMessageParser, MCPProtocolHandler };
