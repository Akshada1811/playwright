/**
 * Lab 1280: LangChain Tools Integration for Testing
 *
 * CONCEPT:
 * LangChain tools enable AI agents to interact with external systems.
 * For test automation, we create custom tools that wrap Playwright
 * actions, making them available to LLM-powered agents.
 *
 * BULLET POINTS:
 * - Tool definition: Name, description, schema
 * - Tool execution: Input validation, action, output
 * - Tool composition: Combining multiple tools
 * - Error handling: Graceful failure and retry
 * - Testing tools: Verify tool behavior
 *
 * EXAMPLES:
 * - Browser navigation tool
 * - Element interaction tool
 * - Assertion tool
 */

// ============================================
// 1. Tool Interface
// ============================================

interface ToolSchema {
  name: string;
  description: string;
  parameters: {
    type: 'object';
    properties: Record<string, PropertySchema>;
    required: string[];
  };
}

interface PropertySchema {
  type: string;
  description: string;
  enum?: string[];
}

interface ToolResult {
  success: boolean;
  output: any;
  error?: string;
}

// ============================================
// 2. Base Tool Class
// ============================================

abstract class BaseTool {
  abstract name: string;
  abstract description: string;

  abstract getSchema(): ToolSchema;
  abstract execute(input: Record<string, any>): Promise<ToolResult>;

  // Validate input against schema
  validateInput(input: Record<string, any>): { valid: boolean; errors: string[] } {
    const schema = this.getSchema();
    const errors: string[] = [];

    // Check required fields
    for (const required of schema.parameters.required) {
      if (!(required in input)) {
        errors.push(`Missing required field: ${required}`);
      }
    }

    // Check types
    for (const [key, value] of Object.entries(input)) {
      const propSchema = schema.parameters.properties[key];
      if (propSchema) {
        if (propSchema.type === 'string' && typeof value !== 'string') {
          errors.push(`${key} must be a string`);
        }
        if (propSchema.type === 'number' && typeof value !== 'number') {
          errors.push(`${key} must be a number`);
        }
        if (propSchema.enum && !propSchema.enum.includes(value)) {
          errors.push(`${key} must be one of: ${propSchema.enum.join(', ')}`);
        }
      }
    }

    return { valid: errors.length === 0, errors };
  }
}

// ============================================
// 3. Playwright Tools
// ============================================

class NavigateTool extends BaseTool {
  name = 'navigate';
  description = 'Navigate the browser to a URL';
  private page: any;

  constructor(page: any) {
    super();
    this.page = page;
  }

  getSchema(): ToolSchema {
    return {
      name: this.name,
      description: this.description,
      parameters: {
        type: 'object',
        properties: {
          url: { type: 'string', description: 'The URL to navigate to' },
          waitUntil: {
            type: 'string',
            description: 'When to consider navigation complete',
            enum: ['load', 'domcontentloaded', 'networkidle'],
          },
        },
        required: ['url'],
      },
    };
  }

  async execute(input: Record<string, any>): Promise<ToolResult> {
    const validation = this.validateInput(input);
    if (!validation.valid) {
      return { success: false, output: null, error: validation.errors.join(', ') };
    }

    try {
      await this.page.goto(input.url, {
        waitUntil: input.waitUntil || 'load',
      });

      return {
        success: true,
        output: {
          url: this.page.url(),
          title: await this.page.title(),
        },
      };
    } catch (error: any) {
      return { success: false, output: null, error: error.message };
    }
  }
}

class ClickTool extends BaseTool {
  name = 'click';
  description = 'Click on an element on the page';
  private page: any;

  constructor(page: any) {
    super();
    this.page = page;
  }

  getSchema(): ToolSchema {
    return {
      name: this.name,
      description: this.description,
      parameters: {
        type: 'object',
        properties: {
          selector: { type: 'string', description: 'CSS selector or text to find element' },
          button: { type: 'string', description: 'Mouse button', enum: ['left', 'right', 'middle'] },
        },
        required: ['selector'],
      },
    };
  }

  async execute(input: Record<string, any>): Promise<ToolResult> {
    const validation = this.validateInput(input);
    if (!validation.valid) {
      return { success: false, output: null, error: validation.errors.join(', ') };
    }

    try {
      const locator = this.page.locator(input.selector);
      await locator.click({ button: input.button || 'left' });

      return {
        success: true,
        output: { clicked: input.selector },
      };
    } catch (error: any) {
      return { success: false, output: null, error: error.message };
    }
  }
}

class FillTool extends BaseTool {
  name = 'fill';
  description = 'Fill text into an input field';
  private page: any;

  constructor(page: any) {
    super();
    this.page = page;
  }

  getSchema(): ToolSchema {
    return {
      name: this.name,
      description: this.description,
      parameters: {
        type: 'object',
        properties: {
          selector: { type: 'string', description: 'CSS selector for the input' },
          value: { type: 'string', description: 'Text to fill' },
          clear: { type: 'string', description: 'Clear existing text first', enum: ['true', 'false'] },
        },
        required: ['selector', 'value'],
      },
    };
  }

  async execute(input: Record<string, any>): Promise<ToolResult> {
    const validation = this.validateInput(input);
    if (!validation.valid) {
      return { success: false, output: null, error: validation.errors.join(', ') };
    }

    try {
      const locator = this.page.locator(input.selector);

      if (input.clear === 'true') {
        await locator.clear();
      }

      await locator.fill(input.value);

      return {
        success: true,
        output: { filled: input.selector, value: input.value },
      };
    } catch (error: any) {
      return { success: false, output: null, error: error.message };
    }
  }
}

class AssertTool extends BaseTool {
  name = 'assert';
  description = 'Make an assertion about the page state';
  private page: any;

  constructor(page: any) {
    super();
    this.page = page;
  }

  getSchema(): ToolSchema {
    return {
      name: this.name,
      description: this.description,
      parameters: {
        type: 'object',
        properties: {
          type: {
            type: 'string',
            description: 'Type of assertion',
            enum: ['visible', 'hidden', 'text', 'url', 'title'],
          },
          selector: { type: 'string', description: 'Element selector (for element assertions)' },
          expected: { type: 'string', description: 'Expected value' },
        },
        required: ['type'],
      },
    };
  }

  async execute(input: Record<string, any>): Promise<ToolResult> {
    const validation = this.validateInput(input);
    if (!validation.valid) {
      return { success: false, output: null, error: validation.errors.join(', ') };
    }

    try {
      let passed = false;
      let actual: any;

      switch (input.type) {
        case 'visible':
          actual = await this.page.locator(input.selector).isVisible();
          passed = actual === true;
          break;

        case 'hidden':
          actual = await this.page.locator(input.selector).isHidden();
          passed = actual === true;
          break;

        case 'text':
          actual = await this.page.locator(input.selector).textContent();
          passed = actual?.includes(input.expected);
          break;

        case 'url':
          actual = this.page.url();
          passed = actual.includes(input.expected);
          break;

        case 'title':
          actual = await this.page.title();
          passed = actual.includes(input.expected);
          break;
      }

      return {
        success: passed,
        output: { type: input.type, actual, expected: input.expected, passed },
        error: passed ? undefined : `Assertion failed: expected ${input.expected}, got ${actual}`,
      };
    } catch (error: any) {
      return { success: false, output: null, error: error.message };
    }
  }
}

// ============================================
// 4. Tool Registry
// ============================================

class ToolRegistry {
  private tools: Map<string, BaseTool> = new Map();

  register(tool: BaseTool): void {
    this.tools.set(tool.name, tool);
  }

  get(name: string): BaseTool | undefined {
    return this.tools.get(name);
  }

  getAll(): BaseTool[] {
    return Array.from(this.tools.values());
  }

  // Get all schemas for LLM
  getSchemas(): ToolSchema[] {
    return this.getAll().map(tool => tool.getSchema());
  }

  // Execute tool by name
  async execute(name: string, input: Record<string, any>): Promise<ToolResult> {
    const tool = this.get(name);
    if (!tool) {
      return { success: false, output: null, error: `Unknown tool: ${name}` };
    }
    return tool.execute(input);
  }
}

// ============================================
// 5. Tool Testing
// ============================================

class ToolTester {
  private registry: ToolRegistry;

  constructor(registry: ToolRegistry) {
    this.registry = registry;
  }

  // Test tool with various inputs
  async testTool(toolName: string, testCases: ToolTestCase[]): Promise<ToolTestResult[]> {
    const results: ToolTestResult[] = [];

    for (const testCase of testCases) {
      console.log(`   Testing: ${testCase.name}`);

      const result = await this.registry.execute(toolName, testCase.input);

      const passed = testCase.expectSuccess
        ? result.success === true
        : result.success === false;

      results.push({
        testCase: testCase.name,
        passed,
        expected: testCase.expectSuccess ? 'success' : 'failure',
        actual: result.success ? 'success' : 'failure',
        output: result.output,
        error: result.error,
      });

      console.log(`      ${passed ? '✅' : '❌'} ${passed ? 'Passed' : 'Failed'}`);
    }

    return results;
  }
}

interface ToolTestCase {
  name: string;
  input: Record<string, any>;
  expectSuccess: boolean;
}

interface ToolTestResult {
  testCase: string;
  passed: boolean;
  expected: string;
  actual: string;
  output: any;
  error?: string;
}

// ============================================
// 6. Example Usage
// ============================================

async function exampleToolsIntegration() {
  console.log('='.repeat(50));
  console.log('🔧 LANGCHAIN TOOLS INTEGRATION');
  console.log('='.repeat(50));

  // Mock page
  const mockPage = {
    goto: async (url: string) => {},
    url: () => 'https://example.com/dashboard',
    title: async () => 'Dashboard',
    locator: (selector: string) => ({
      click: async () => {},
      fill: async (value: string) => {},
      clear: async () => {},
      isVisible: async () => true,
      isHidden: async () => false,
      textContent: async () => 'Welcome, User',
    }),
  };

  // Create registry
  const registry = new ToolRegistry();
  registry.register(new NavigateTool(mockPage));
  registry.register(new ClickTool(mockPage));
  registry.register(new FillTool(mockPage));
  registry.register(new AssertTool(mockPage));

  console.log('\n📋 Registered Tools:');
  for (const tool of registry.getAll()) {
    console.log(`   - ${tool.name}: ${tool.description}`);
  }

  console.log('\n🔧 Tool Schemas (for LLM):');
  const schemas = registry.getSchemas();
  console.log(`   ${schemas.length} tools available`);

  console.log('\n⚡ Executing Tools:');

  // Navigate
  const navResult = await registry.execute('navigate', { url: 'https://example.com' });
  console.log(`   navigate: ${navResult.success ? '✅' : '❌'}`);

  // Fill
  const fillResult = await registry.execute('fill', { selector: '#username', value: 'admin' });
  console.log(`   fill: ${fillResult.success ? '✅' : '❌'}`);

  // Assert
  const assertResult = await registry.execute('assert', { type: 'visible', selector: '#dashboard' });
  console.log(`   assert: ${assertResult.success ? '✅' : '❌'}`);

  console.log('\n🧪 Testing Tools:');
  const tester = new ToolTester(registry);
  await tester.testTool('fill', [
    { name: 'Valid input', input: { selector: '#email', value: 'test@example.com' }, expectSuccess: true },
    { name: 'Missing selector', input: { value: 'test' }, expectSuccess: false },
  ]);
}

/**
 * EXERCISE:
 * 1. Create a screenshot tool
 * 2. Add a wait tool with conditions
 * 3. Implement tool chaining
 * 4. Add tool usage analytics
 * 5. Create custom assertion tools
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you make tools LLM-friendly?
 * A1: Clear names, detailed descriptions, well-defined
 *     schemas, and informative error messages help
 *     LLMs understand and use tools correctly.
 *
 * Q2: How do you handle tool failures?
 * A2: Return structured error information, implement
 *     retry logic, and provide alternative suggestions
 *     when possible.
 */

/**
 * LEARNING:
 * - Tools bridge LLMs and external systems
 * - Clear schemas enable correct tool usage
 * - Validation prevents runtime errors
 * - Testing ensures tool reliability
 *
 * ONE LINER:
 * "Tools: The hands of AI agents."
 */

export { ToolRegistry, NavigateTool, ClickTool, FillTool, AssertTool };
