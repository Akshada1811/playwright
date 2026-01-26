/**
 * Lab 1317: MCP Tool Definitions for Test Automation
 *
 * CONCEPT:
 * MCP tools define the actions AI agents can perform. For test
 * automation, tools enable running tests, analyzing results,
 * generating test code, and managing test infrastructure.
 *
 * BULLET POINTS:
 * - JSON Schema for input validation
 * - Clear descriptions for AI understanding
 * - Structured output formats
 * - Error handling patterns
 * - Tool composition
 *
 * EXAMPLES:
 * - Test execution tools
 * - Result analysis tools
 * - Code generation tools
 */

// ============================================
// 1. Tool Definition Types
// ============================================

interface MCPToolDefinition {
  name: string;
  description: string;
  inputSchema: JSONSchema;
}

interface JSONSchema {
  type: 'object';
  properties: Record<string, PropertySchema>;
  required?: string[];
  additionalProperties?: boolean;
}

interface PropertySchema {
  type: 'string' | 'number' | 'integer' | 'boolean' | 'array' | 'object';
  description?: string;
  enum?: (string | number)[];
  default?: any;
  items?: PropertySchema;
  properties?: Record<string, PropertySchema>;
  minimum?: number;
  maximum?: number;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
}

interface ToolResult {
  content: ContentBlock[];
  isError?: boolean;
}

interface ContentBlock {
  type: 'text' | 'image' | 'resource';
  text?: string;
  data?: string;
  mimeType?: string;
}

// ============================================
// 2. Tool Builder
// ============================================

class ToolBuilder {
  private definition: Partial<MCPToolDefinition> = {};
  private properties: Record<string, PropertySchema> = {};
  private requiredFields: string[] = [];

  name(name: string): this {
    this.definition.name = name;
    return this;
  }

  description(description: string): this {
    this.definition.description = description;
    return this;
  }

  stringParam(name: string, description: string, options?: {
    required?: boolean;
    enum?: string[];
    default?: string;
    pattern?: string;
  }): this {
    this.properties[name] = {
      type: 'string',
      description,
      ...(options?.enum && { enum: options.enum }),
      ...(options?.default && { default: options.default }),
      ...(options?.pattern && { pattern: options.pattern }),
    };

    if (options?.required) {
      this.requiredFields.push(name);
    }

    return this;
  }

  numberParam(name: string, description: string, options?: {
    required?: boolean;
    minimum?: number;
    maximum?: number;
    default?: number;
  }): this {
    this.properties[name] = {
      type: 'number',
      description,
      ...(options?.minimum !== undefined && { minimum: options.minimum }),
      ...(options?.maximum !== undefined && { maximum: options.maximum }),
      ...(options?.default !== undefined && { default: options.default }),
    };

    if (options?.required) {
      this.requiredFields.push(name);
    }

    return this;
  }

  booleanParam(name: string, description: string, options?: {
    required?: boolean;
    default?: boolean;
  }): this {
    this.properties[name] = {
      type: 'boolean',
      description,
      ...(options?.default !== undefined && { default: options.default }),
    };

    if (options?.required) {
      this.requiredFields.push(name);
    }

    return this;
  }

  arrayParam(name: string, description: string, itemType: PropertySchema, options?: {
    required?: boolean;
  }): this {
    this.properties[name] = {
      type: 'array',
      description,
      items: itemType,
    };

    if (options?.required) {
      this.requiredFields.push(name);
    }

    return this;
  }

  objectParam(name: string, description: string, properties: Record<string, PropertySchema>, options?: {
    required?: boolean;
  }): this {
    this.properties[name] = {
      type: 'object',
      description,
      properties,
    };

    if (options?.required) {
      this.requiredFields.push(name);
    }

    return this;
  }

  build(): MCPToolDefinition {
    if (!this.definition.name || !this.definition.description) {
      throw new Error('Tool must have name and description');
    }

    return {
      name: this.definition.name,
      description: this.definition.description,
      inputSchema: {
        type: 'object',
        properties: this.properties,
        required: this.requiredFields.length > 0 ? this.requiredFields : undefined,
      },
    };
  }
}

// ============================================
// 3. Test Automation Tool Definitions
// ============================================

const TestAutomationTools = {
  // Run a single test file
  runTest: new ToolBuilder()
    .name('run_test')
    .description('Execute a Playwright test file and return results')
    .stringParam('testFile', 'Path to the test file (e.g., tests/login.spec.ts)', { required: true })
    .stringParam('browser', 'Browser to use for testing', {
      enum: ['chromium', 'firefox', 'webkit'],
      default: 'chromium',
    })
    .booleanParam('headed', 'Run browser in headed mode', { default: false })
    .numberParam('timeout', 'Test timeout in milliseconds', { minimum: 1000, maximum: 300000, default: 30000 })
    .stringParam('grep', 'Filter tests by title pattern')
    .build(),

  // Run test suite
  runSuite: new ToolBuilder()
    .name('run_suite')
    .description('Execute multiple test files or a test directory')
    .arrayParam('testFiles', 'List of test files to run', { type: 'string' }, { required: true })
    .stringParam('browser', 'Browser to use', { enum: ['chromium', 'firefox', 'webkit'] })
    .numberParam('workers', 'Number of parallel workers', { minimum: 1, maximum: 10, default: 4 })
    .booleanParam('retries', 'Enable test retries on failure', { default: true })
    .build(),

  // Get test results
  getResults: new ToolBuilder()
    .name('get_test_results')
    .description('Retrieve results from a test run')
    .stringParam('runId', 'The test run identifier', { required: true })
    .stringParam('format', 'Output format', { enum: ['summary', 'detailed', 'json'], default: 'summary' })
    .build(),

  // Analyze test failure
  analyzeFailure: new ToolBuilder()
    .name('analyze_failure')
    .description('Analyze a test failure and suggest fixes')
    .stringParam('runId', 'The test run identifier', { required: true })
    .stringParam('testName', 'Name of the failed test', { required: true })
    .booleanParam('includeScreenshot', 'Include failure screenshot in analysis', { default: true })
    .build(),

  // Generate test
  generateTest: new ToolBuilder()
    .name('generate_test')
    .description('Generate a Playwright test from a requirement')
    .stringParam('requirement', 'The requirement or user story to test', { required: true })
    .stringParam('pageUrl', 'The page URL to test')
    .stringParam('framework', 'Test framework style', { enum: ['playwright', 'playwright-bdd'], default: 'playwright' })
    .arrayParam('selectors', 'Known selectors to use', { type: 'string' })
    .build(),

  // Take screenshot
  takeScreenshot: new ToolBuilder()
    .name('take_screenshot')
    .description('Capture a screenshot of a page')
    .stringParam('url', 'URL to capture', { required: true })
    .stringParam('selector', 'Element selector to capture (optional, captures full page if not provided)')
    .objectParam('viewport', 'Viewport size', {
      width: { type: 'number', description: 'Viewport width' },
      height: { type: 'number', description: 'Viewport height' },
    })
    .build(),

  // Compare screenshots
  compareScreenshots: new ToolBuilder()
    .name('compare_screenshots')
    .description('Compare two screenshots for visual differences')
    .stringParam('baseline', 'Path to baseline screenshot', { required: true })
    .stringParam('current', 'Path to current screenshot', { required: true })
    .numberParam('threshold', 'Difference threshold (0-1)', { minimum: 0, maximum: 1, default: 0.1 })
    .build(),

  // List test files
  listTests: new ToolBuilder()
    .name('list_tests')
    .description('List available test files in the project')
    .stringParam('directory', 'Directory to search', { default: 'tests' })
    .stringParam('pattern', 'File pattern to match', { default: '**/*.spec.ts' })
    .build(),

  // Get test coverage
  getCoverage: new ToolBuilder()
    .name('get_coverage')
    .description('Get code coverage report for tests')
    .stringParam('runId', 'Test run identifier')
    .stringParam('format', 'Coverage format', { enum: ['summary', 'detailed', 'lcov'], default: 'summary' })
    .build(),
};

// ============================================
// 4. Tool Validator
// ============================================

class ToolValidator {
  validate(tool: MCPToolDefinition, args: Record<string, any>): ValidationResult {
    const errors: string[] = [];
    const schema = tool.inputSchema;

    // Check required fields
    if (schema.required) {
      for (const field of schema.required) {
        if (!(field in args)) {
          errors.push(`Missing required field: ${field}`);
        }
      }
    }

    // Validate each provided field
    for (const [key, value] of Object.entries(args)) {
      const propSchema = schema.properties[key];

      if (!propSchema) {
        if (schema.additionalProperties === false) {
          errors.push(`Unknown field: ${key}`);
        }
        continue;
      }

      const fieldErrors = this.validateField(key, value, propSchema);
      errors.push(...fieldErrors);
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  private validateField(name: string, value: any, schema: PropertySchema): string[] {
    const errors: string[] = [];

    // Type check
    const actualType = Array.isArray(value) ? 'array' : typeof value;
    if (actualType !== schema.type) {
      errors.push(`Field '${name}' should be ${schema.type}, got ${actualType}`);
      return errors;
    }

    // Enum check
    if (schema.enum && !schema.enum.includes(value)) {
      errors.push(`Field '${name}' must be one of: ${schema.enum.join(', ')}`);
    }

    // Number constraints
    if (schema.type === 'number' || schema.type === 'integer') {
      if (schema.minimum !== undefined && value < schema.minimum) {
        errors.push(`Field '${name}' must be >= ${schema.minimum}`);
      }
      if (schema.maximum !== undefined && value > schema.maximum) {
        errors.push(`Field '${name}' must be <= ${schema.maximum}`);
      }
    }

    // String constraints
    if (schema.type === 'string') {
      if (schema.minLength !== undefined && value.length < schema.minLength) {
        errors.push(`Field '${name}' must be at least ${schema.minLength} characters`);
      }
      if (schema.maxLength !== undefined && value.length > schema.maxLength) {
        errors.push(`Field '${name}' must be at most ${schema.maxLength} characters`);
      }
      if (schema.pattern && !new RegExp(schema.pattern).test(value)) {
        errors.push(`Field '${name}' must match pattern: ${schema.pattern}`);
      }
    }

    return errors;
  }
}

interface ValidationResult {
  valid: boolean;
  errors: string[];
}

// ============================================
// 5. Tool Registry
// ============================================

class ToolRegistry {
  private tools: Map<string, {
    definition: MCPToolDefinition;
    handler: (args: Record<string, any>) => Promise<ToolResult>;
  }> = new Map();
  private validator = new ToolValidator();

  register(
    definition: MCPToolDefinition,
    handler: (args: Record<string, any>) => Promise<ToolResult>
  ): void {
    this.tools.set(definition.name, { definition, handler });
    console.log(`   Registered tool: ${definition.name}`);
  }

  async call(name: string, args: Record<string, any>): Promise<ToolResult> {
    const tool = this.tools.get(name);

    if (!tool) {
      return {
        content: [{ type: 'text', text: `Tool not found: ${name}` }],
        isError: true,
      };
    }

    // Validate arguments
    const validation = this.validator.validate(tool.definition, args);

    if (!validation.valid) {
      return {
        content: [{ type: 'text', text: `Validation errors:\n${validation.errors.join('\n')}` }],
        isError: true,
      };
    }

    // Execute handler
    try {
      return await tool.handler(args);
    } catch (error: any) {
      return {
        content: [{ type: 'text', text: `Error: ${error.message}` }],
        isError: true,
      };
    }
  }

  list(): MCPToolDefinition[] {
    return Array.from(this.tools.values()).map(t => t.definition);
  }
}

// ============================================
// 6. Example Usage
// ============================================

async function exampleToolDefinitions() {
  console.log('='.repeat(50));
  console.log('🔧 MCP TOOL DEFINITIONS');
  console.log('='.repeat(50));

  // 1. Show tool definitions
  console.log('\n1️⃣ Tool Definitions:');
  console.log(`   run_test: ${TestAutomationTools.runTest.description}`);
  console.log(`   Required: ${TestAutomationTools.runTest.inputSchema.required?.join(', ')}`);

  // 2. Build custom tool
  console.log('\n2️⃣ Custom Tool:');
  const customTool = new ToolBuilder()
    .name('debug_test')
    .description('Debug a failing test with detailed output')
    .stringParam('testFile', 'Test file to debug', { required: true })
    .booleanParam('verbose', 'Enable verbose logging', { default: true })
    .numberParam('slowMo', 'Slow down actions by ms', { minimum: 0, maximum: 5000 })
    .build();

  console.log(`   Name: ${customTool.name}`);
  console.log(`   Schema: ${JSON.stringify(customTool.inputSchema, null, 2).substring(0, 100)}...`);

  // 3. Validate arguments
  console.log('\n3️⃣ Validation:');
  const validator = new ToolValidator();

  const validResult = validator.validate(TestAutomationTools.runTest, {
    testFile: 'tests/login.spec.ts',
    browser: 'chromium',
  });
  console.log(`   Valid args: ${validResult.valid}`);

  const invalidResult = validator.validate(TestAutomationTools.runTest, {
    browser: 'invalid-browser',
  });
  console.log(`   Invalid args: ${invalidResult.valid}`);
  console.log(`   Errors: ${invalidResult.errors.join(', ')}`);

  // 4. Tool registry
  console.log('\n4️⃣ Tool Registry:');
  const registry = new ToolRegistry();

  registry.register(TestAutomationTools.runTest, async (args) => ({
    content: [{ type: 'text', text: `Running ${args.testFile} on ${args.browser}` }],
  }));

  registry.register(TestAutomationTools.getResults, async (args) => ({
    content: [{ type: 'text', text: `Results for run ${args.runId}` }],
  }));

  const result = await registry.call('run_test', {
    testFile: 'tests/login.spec.ts',
    browser: 'firefox',
  });
  console.log(`   Result: ${result.content[0].text}`);
}

/**
 * EXERCISE:
 * 1. Create tool for API testing
 * 2. Add tool for database seeding
 * 3. Implement tool versioning
 * 4. Create composite tools
 * 5. Add tool documentation generator
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you design good tool descriptions?
 * A1: Be specific about what the tool does, include
 *     examples in descriptions, document all parameters,
 *     and explain expected outputs.
 *
 * Q2: How do you handle complex tool inputs?
 * A2: Use nested objects for related parameters,
 *     provide sensible defaults, validate thoroughly,
 *     and document constraints clearly.
 */

/**
 * LEARNING:
 * - JSON Schema defines tool inputs
 * - Clear descriptions help AI usage
 * - Validation prevents errors
 * - Registry manages tool lifecycle
 *
 * ONE LINER:
 * "Tool definitions: The contract between AI and automation."
 */

export { ToolBuilder, ToolValidator, ToolRegistry, TestAutomationTools };
