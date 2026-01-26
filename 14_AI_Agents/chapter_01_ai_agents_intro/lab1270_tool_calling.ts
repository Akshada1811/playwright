/**
 * Lab 1270: Tool Calling for AI Agents
 *
 * CONCEPT:
 * Tool calling allows AI agents to interact with external systems.
 * The LLM decides which tool to use and with what parameters,
 * then the agent executes the tool and returns results.
 *
 * BULLET POINTS:
 * - Tool Definition: Name, description, parameters schema
 * - Tool Selection: LLM chooses based on task
 * - Parameter Extraction: LLM provides arguments
 * - Execution: Agent runs the tool
 * - Result Handling: Feed results back to LLM
 *
 * EXAMPLES:
 * - Browser automation tools (click, type, navigate)
 * - API tools (GET, POST, PUT, DELETE)
 * - File system tools (read, write, list)
 */

// ============================================
// 1. Tool Definition Schema
// ============================================

/*
Tool Calling Flow:
┌─────────────────────────────────────────────────────────┐
│                    TOOL CALLING                         │
│                                                         │
│  User: "Click the login button"                         │
│           │                                             │
│           ▼                                             │
│  ┌─────────────────────────────────────────────────┐   │
│  │                    LLM                           │   │
│  │  1. Understand intent                            │   │
│  │  2. Select tool: "click"                         │   │
│  │  3. Extract params: { selector: "#login-btn" }   │   │
│  └─────────────────────────────────────────────────┘   │
│           │                                             │
│           ▼                                             │
│  ┌─────────────────────────────────────────────────┐   │
│  │              TOOL EXECUTOR                       │   │
│  │  Execute: click({ selector: "#login-btn" })      │   │
│  │  Result: { success: true }                       │   │
│  └─────────────────────────────────────────────────┘   │
│           │                                             │
│           ▼                                             │
│  LLM: "I clicked the login button successfully."        │
└─────────────────────────────────────────────────────────┘
*/

// ============================================
// 2. Tool Interface Definitions
// ============================================

interface ToolParameter {
  type: 'string' | 'number' | 'boolean' | 'object' | 'array';
  description: string;
  required: boolean;
  enum?: string[];
  default?: any;
}

interface ToolDefinition {
  name: string;
  description: string;
  parameters: {
    type: 'object';
    properties: Record<string, ToolParameter>;
    required: string[];
  };
}

interface ToolCall {
  id: string;
  name: string;
  arguments: Record<string, any>;
}

interface ToolResult {
  toolCallId: string;
  success: boolean;
  output: any;
  error?: string;
  duration?: number;
}

// ============================================
// 3. Tool Registry
// ============================================

type ToolExecutor = (args: Record<string, any>) => Promise<any>;

class ToolRegistry {
  private tools: Map<string, { definition: ToolDefinition; executor: ToolExecutor }> = new Map();

  register(definition: ToolDefinition, executor: ToolExecutor): void {
    this.tools.set(definition.name, { definition, executor });
    console.log(`📦 Registered tool: ${definition.name}`);
  }

  getDefinition(name: string): ToolDefinition | undefined {
    return this.tools.get(name)?.definition;
  }

  getAllDefinitions(): ToolDefinition[] {
    return Array.from(this.tools.values()).map(t => t.definition);
  }

  async execute(toolCall: ToolCall): Promise<ToolResult> {
    const tool = this.tools.get(toolCall.name);

    if (!tool) {
      return {
        toolCallId: toolCall.id,
        success: false,
        output: null,
        error: `Tool "${toolCall.name}" not found`,
      };
    }

    const startTime = Date.now();

    try {
      // Validate required parameters
      const required = tool.definition.parameters.required || [];
      for (const param of required) {
        if (!(param in toolCall.arguments)) {
          throw new Error(`Missing required parameter: ${param}`);
        }
      }

      // Execute tool
      const output = await tool.executor(toolCall.arguments);

      return {
        toolCallId: toolCall.id,
        success: true,
        output,
        duration: Date.now() - startTime,
      };
    } catch (error: any) {
      return {
        toolCallId: toolCall.id,
        success: false,
        output: null,
        error: error.message,
        duration: Date.now() - startTime,
      };
    }
  }

  // Format for OpenAI function calling
  toOpenAIFormat(): any[] {
    return this.getAllDefinitions().map(def => ({
      type: 'function',
      function: {
        name: def.name,
        description: def.description,
        parameters: def.parameters,
      },
    }));
  }
}

// ============================================
// 4. Playwright Browser Tools
// ============================================

function createPlaywrightTools(page: any): { definition: ToolDefinition; executor: ToolExecutor }[] {
  return [
    {
      definition: {
        name: 'navigate',
        description: 'Navigate to a URL',
        parameters: {
          type: 'object',
          properties: {
            url: {
              type: 'string',
              description: 'The URL to navigate to',
              required: true,
            },
          },
          required: ['url'],
        },
      },
      executor: async (args) => {
        await page.goto(args.url);
        return { url: page.url(), title: await page.title() };
      },
    },
    {
      definition: {
        name: 'click',
        description: 'Click on an element',
        parameters: {
          type: 'object',
          properties: {
            selector: {
              type: 'string',
              description: 'CSS selector or text to click',
              required: true,
            },
          },
          required: ['selector'],
        },
      },
      executor: async (args) => {
        await page.click(args.selector);
        return { clicked: args.selector };
      },
    },
    {
      definition: {
        name: 'type',
        description: 'Type text into an input field',
        parameters: {
          type: 'object',
          properties: {
            selector: {
              type: 'string',
              description: 'CSS selector of the input field',
              required: true,
            },
            text: {
              type: 'string',
              description: 'Text to type',
              required: true,
            },
          },
          required: ['selector', 'text'],
        },
      },
      executor: async (args) => {
        await page.fill(args.selector, args.text);
        return { typed: args.text, into: args.selector };
      },
    },
    {
      definition: {
        name: 'get_text',
        description: 'Get text content of an element',
        parameters: {
          type: 'object',
          properties: {
            selector: {
              type: 'string',
              description: 'CSS selector of the element',
              required: true,
            },
          },
          required: ['selector'],
        },
      },
      executor: async (args) => {
        const text = await page.textContent(args.selector);
        return { text };
      },
    },
    {
      definition: {
        name: 'screenshot',
        description: 'Take a screenshot of the page',
        parameters: {
          type: 'object',
          properties: {
            path: {
              type: 'string',
              description: 'Path to save the screenshot',
              required: true,
            },
            fullPage: {
              type: 'boolean',
              description: 'Capture full page',
              required: false,
              default: false,
            },
          },
          required: ['path'],
        },
      },
      executor: async (args) => {
        await page.screenshot({ path: args.path, fullPage: args.fullPage });
        return { saved: args.path };
      },
    },
    {
      definition: {
        name: 'wait_for_selector',
        description: 'Wait for an element to appear',
        parameters: {
          type: 'object',
          properties: {
            selector: {
              type: 'string',
              description: 'CSS selector to wait for',
              required: true,
            },
            timeout: {
              type: 'number',
              description: 'Timeout in milliseconds',
              required: false,
              default: 30000,
            },
          },
          required: ['selector'],
        },
      },
      executor: async (args) => {
        await page.waitForSelector(args.selector, { timeout: args.timeout || 30000 });
        return { found: args.selector };
      },
    },
  ];
}

// ============================================
// 5. Tool Calling Agent
// ============================================

class ToolCallingAgent {
  private registry: ToolRegistry;
  private conversationHistory: any[] = [];

  constructor() {
    this.registry = new ToolRegistry();
  }

  registerTools(tools: { definition: ToolDefinition; executor: ToolExecutor }[]): void {
    for (const tool of tools) {
      this.registry.register(tool.definition, tool.executor);
    }
  }

  // Simulate LLM tool selection (in real implementation, call OpenAI/Anthropic)
  async selectTool(userMessage: string): Promise<ToolCall | null> {
    // Simple keyword-based selection for demo
    const message = userMessage.toLowerCase();

    if (message.includes('navigate') || message.includes('go to')) {
      const urlMatch = message.match(/https?:\/\/[^\s]+/);
      return {
        id: `call_${Date.now()}`,
        name: 'navigate',
        arguments: { url: urlMatch?.[0] || 'https://example.com' },
      };
    }

    if (message.includes('click')) {
      const selectorMatch = message.match(/"([^"]+)"|'([^']+)'/);
      return {
        id: `call_${Date.now()}`,
        name: 'click',
        arguments: { selector: selectorMatch?.[1] || selectorMatch?.[2] || 'button' },
      };
    }

    if (message.includes('type') || message.includes('enter')) {
      return {
        id: `call_${Date.now()}`,
        name: 'type',
        arguments: { selector: 'input', text: 'test input' },
      };
    }

    if (message.includes('screenshot')) {
      return {
        id: `call_${Date.now()}`,
        name: 'screenshot',
        arguments: { path: 'screenshot.png' },
      };
    }

    return null;
  }

  async processMessage(userMessage: string): Promise<string> {
    console.log(`\n👤 User: ${userMessage}`);

    // Add to conversation history
    this.conversationHistory.push({ role: 'user', content: userMessage });

    // Select tool
    const toolCall = await this.selectTool(userMessage);

    if (!toolCall) {
      const response = "I don't have a tool for that action.";
      this.conversationHistory.push({ role: 'assistant', content: response });
      return response;
    }

    console.log(`🔧 Tool: ${toolCall.name}(${JSON.stringify(toolCall.arguments)})`);

    // Execute tool
    const result = await this.registry.execute(toolCall);

    console.log(`📤 Result: ${JSON.stringify(result)}`);

    // Generate response
    const response = result.success
      ? `Successfully executed ${toolCall.name}. Result: ${JSON.stringify(result.output)}`
      : `Failed to execute ${toolCall.name}. Error: ${result.error}`;

    this.conversationHistory.push({
      role: 'assistant',
      content: response,
      tool_calls: [toolCall],
      tool_results: [result],
    });

    return response;
  }

  getToolDefinitions(): ToolDefinition[] {
    return this.registry.getAllDefinitions();
  }
}

// ============================================
// 6. Example Usage
// ============================================

async function demonstrateToolCalling() {
  const agent = new ToolCallingAgent();

  // Register mock browser tools
  const mockPage = {
    goto: async (url: string) => console.log(`  → Navigating to ${url}`),
    url: () => 'https://example.com',
    title: async () => 'Example Page',
    click: async (selector: string) => console.log(`  → Clicking ${selector}`),
    fill: async (selector: string, text: string) => console.log(`  → Typing "${text}" into ${selector}`),
    textContent: async () => 'Sample text',
    screenshot: async (opts: any) => console.log(`  → Screenshot saved to ${opts.path}`),
    waitForSelector: async (selector: string) => console.log(`  → Waiting for ${selector}`),
  };

  agent.registerTools(createPlaywrightTools(mockPage));

  // Process messages
  await agent.processMessage('Navigate to https://example.com');
  await agent.processMessage('Click on the "Login" button');
  await agent.processMessage('Take a screenshot');
}

/**
 * EXERCISE:
 * 1. Add more browser tools (select, hover, scroll)
 * 2. Implement real LLM integration for tool selection
 * 3. Add tool chaining (multiple tools in sequence)
 * 4. Implement tool result validation
 * 5. Add retry logic for failed tool calls
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How does an LLM decide which tool to use?
 * A1: The LLM receives tool definitions with descriptions.
 *     Based on the user's intent, it selects the most
 *     appropriate tool and extracts parameters from context.
 *
 * Q2: How do you handle tool execution errors?
 * A2: Catch errors, return structured error response,
 *     let LLM decide whether to retry, use different
 *     tool, or ask user for clarification.
 */

/**
 * LEARNING:
 * - Tools extend agent capabilities beyond text generation
 * - Clear tool descriptions help LLM make better choices
 * - Parameter validation prevents runtime errors
 * - Tool results feed back into conversation context
 *
 * ONE LINER:
 * "Tool calling: Teaching AI to use the right tool for the job."
 */

export { ToolRegistry, ToolCallingAgent, createPlaywrightTools, ToolDefinition };
