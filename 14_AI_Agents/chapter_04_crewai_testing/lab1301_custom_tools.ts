/**
 * Lab 1301: Custom Tools for CrewAI Agents
 *
 * CONCEPT:
 * Custom tools extend agent capabilities beyond built-in functions.
 * For test automation, we create tools for Playwright operations,
 * test generation, coverage analysis, and more.
 *
 * BULLET POINTS:
 * - Tool interface: Name, description, execute function
 * - Input validation: Ensure correct parameters
 * - Error handling: Graceful failure with useful messages
 * - Output formatting: Structured results for LLM
 * - Tool composition: Combine tools for complex operations
 *
 * EXAMPLES:
 * - Playwright page analyzer tool
 * - Test code generator tool
 * - Coverage report tool
 */

// ============================================
// 1. Tool Interface
// ============================================

interface ToolDefinition {
  name: string;
  description: string;
  parameters: ToolParameter[];
  execute: (params: Record<string, any>) => Promise<ToolResult>;
}

interface ToolParameter {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'object' | 'array';
  description: string;
  required: boolean;
  default?: any;
}

interface ToolResult {
  success: boolean;
  data?: any;
  error?: string;
  metadata?: Record<string, any>;
}

// ============================================
// 2. Tool Builder
// ============================================

class ToolBuilder {
  private tool: Partial<ToolDefinition> = {};

  name(name: string): this {
    this.tool.name = name;
    return this;
  }

  description(desc: string): this {
    this.tool.description = desc;
    return this;
  }

  parameter(param: ToolParameter): this {
    if (!this.tool.parameters) {
      this.tool.parameters = [];
    }
    this.tool.parameters.push(param);
    return this;
  }

  handler(fn: (params: Record<string, any>) => Promise<ToolResult>): this {
    this.tool.execute = fn;
    return this;
  }

  build(): ToolDefinition {
    if (!this.tool.name || !this.tool.description || !this.tool.execute) {
      throw new Error('Tool must have name, description, and handler');
    }
    return this.tool as ToolDefinition;
  }
}

// ============================================
// 3. Test Automation Tools
// ============================================

// Page Analyzer Tool
const pageAnalyzerTool = new ToolBuilder()
  .name('analyze_page')
  .description('Analyze a web page to identify testable elements and interactions')
  .parameter({
    name: 'url',
    type: 'string',
    description: 'The URL of the page to analyze',
    required: true,
  })
  .parameter({
    name: 'includeHidden',
    type: 'boolean',
    description: 'Whether to include hidden elements',
    required: false,
    default: false,
  })
  .handler(async (params) => {
    console.log(`🔍 Analyzing page: ${params.url}`);

    // Simulated analysis result
    return {
      success: true,
      data: {
        url: params.url,
        title: 'Example Page',
        forms: [
          { name: 'loginForm', fields: ['username', 'password'], submitButton: true },
        ],
        buttons: [
          { text: 'Login', selector: 'button[type="submit"]' },
          { text: 'Sign Up', selector: 'a.signup-link' },
        ],
        links: [
          { text: 'Forgot Password', href: '/forgot-password' },
        ],
        inputs: [
          { name: 'username', type: 'text', required: true },
          { name: 'password', type: 'password', required: true },
        ],
      },
      metadata: { analyzedAt: new Date().toISOString() },
    };
  })
  .build();

// Test Generator Tool
const testGeneratorTool = new ToolBuilder()
  .name('generate_test')
  .description('Generate a Playwright test case for a given scenario')
  .parameter({
    name: 'scenario',
    type: 'string',
    description: 'Description of the test scenario',
    required: true,
  })
  .parameter({
    name: 'pageUrl',
    type: 'string',
    description: 'The URL of the page to test',
    required: true,
  })
  .parameter({
    name: 'steps',
    type: 'array',
    description: 'Array of test steps',
    required: true,
  })
  .handler(async (params) => {
    console.log(`🔧 Generating test: ${params.scenario}`);

    const steps = params.steps as string[];
    const stepsCode = steps.map((step, i) =>
      `  // Step ${i + 1}: ${step}\n  // TODO: Implement step`
    ).join('\n\n');

    const testCode = `
import { test, expect } from '@playwright/test';

test('${params.scenario}', async ({ page }) => {
  // Navigate to page
  await page.goto('${params.pageUrl}');

${stepsCode}
});
`.trim();

    return {
      success: true,
      data: {
        testCode,
        scenario: params.scenario,
        stepCount: steps.length,
      },
    };
  })
  .build();

// Coverage Analyzer Tool
const coverageAnalyzerTool = new ToolBuilder()
  .name('analyze_coverage')
  .description('Analyze test coverage and identify gaps')
  .parameter({
    name: 'testDir',
    type: 'string',
    description: 'Directory containing test files',
    required: true,
  })
  .handler(async (params) => {
    console.log(`📊 Analyzing coverage in: ${params.testDir}`);

    // Simulated coverage result
    return {
      success: true,
      data: {
        totalTests: 25,
        coverage: {
          statements: 78.5,
          branches: 65.2,
          functions: 82.1,
          lines: 79.3,
        },
        uncoveredAreas: [
          'Error handling in login flow',
          'Edge cases for form validation',
          'Mobile responsive behavior',
        ],
        recommendations: [
          'Add tests for error scenarios',
          'Increase branch coverage in auth module',
          'Add visual regression tests',
        ],
      },
    };
  })
  .build();

// Test Runner Tool
const testRunnerTool = new ToolBuilder()
  .name('run_tests')
  .description('Execute Playwright tests and return results')
  .parameter({
    name: 'testFile',
    type: 'string',
    description: 'Specific test file to run (optional)',
    required: false,
  })
  .parameter({
    name: 'grep',
    type: 'string',
    description: 'Pattern to filter tests',
    required: false,
  })
  .handler(async (params) => {
    const target = params.testFile || 'all tests';
    console.log(`🧪 Running: ${target}`);

    // Simulated test results
    return {
      success: true,
      data: {
        passed: 18,
        failed: 2,
        skipped: 1,
        duration: 45.2,
        failures: [
          {
            test: 'login with invalid credentials',
            error: 'Expected error message not found',
            file: 'login.spec.ts:25',
          },
          {
            test: 'checkout with empty cart',
            error: 'Timeout waiting for element',
            file: 'checkout.spec.ts:42',
          },
        ],
      },
    };
  })
  .build();

// ============================================
// 4. Tool Registry
// ============================================

class TestToolRegistry {
  private tools: Map<string, ToolDefinition> = new Map();

  register(tool: ToolDefinition): void {
    this.tools.set(tool.name, tool);
    console.log(`🔧 Registered tool: ${tool.name}`);
  }

  get(name: string): ToolDefinition | undefined {
    return this.tools.get(name);
  }

  async execute(name: string, params: Record<string, any>): Promise<ToolResult> {
    const tool = this.tools.get(name);
    if (!tool) {
      return { success: false, error: `Tool not found: ${name}` };
    }

    // Validate required parameters
    for (const param of tool.parameters) {
      if (param.required && !(param.name in params)) {
        return {
          success: false,
          error: `Missing required parameter: ${param.name}`,
        };
      }
    }

    // Apply defaults
    for (const param of tool.parameters) {
      if (!(param.name in params) && param.default !== undefined) {
        params[param.name] = param.default;
      }
    }

    return tool.execute(params);
  }

  // Get tool descriptions for LLM
  getToolDescriptions(): string {
    let desc = 'Available Tools:\n\n';

    for (const [, tool] of this.tools) {
      desc += `## ${tool.name}\n`;
      desc += `${tool.description}\n\n`;
      desc += `Parameters:\n`;
      for (const param of tool.parameters) {
        desc += `- ${param.name} (${param.type}${param.required ? ', required' : ''}): ${param.description}\n`;
      }
      desc += '\n';
    }

    return desc;
  }
}

// ============================================
// 5. Example Usage
// ============================================

async function exampleCustomTools() {
  const registry = new TestToolRegistry();

  // Register tools
  registry.register(pageAnalyzerTool);
  registry.register(testGeneratorTool);
  registry.register(coverageAnalyzerTool);
  registry.register(testRunnerTool);

  // Print tool descriptions
  console.log(registry.getToolDescriptions());

  // Use tools
  const analysisResult = await registry.execute('analyze_page', {
    url: 'https://example.com/login',
  });
  console.log('Analysis:', analysisResult.data);

  const testResult = await registry.execute('generate_test', {
    scenario: 'User can login with valid credentials',
    pageUrl: 'https://example.com/login',
    steps: ['Enter username', 'Enter password', 'Click login', 'Verify dashboard'],
  });
  console.log('Generated Test:\n', testResult.data?.testCode);
}

/**
 * EXERCISE:
 * 1. Create a visual comparison tool
 * 2. Add a database seeding tool
 * 3. Implement an API mocking tool
 * 4. Create a performance metrics tool
 * 5. Add tool chaining for complex workflows
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you design good tool interfaces?
 * A1: Clear names, detailed descriptions, typed parameters,
 *     sensible defaults, and structured output that LLMs
 *     can easily parse and use.
 *
 * Q2: How do you handle tool errors?
 * A2: Return structured error responses with clear messages,
 *     include context about what failed, and suggest
 *     corrective actions when possible.
 */

/**
 * LEARNING:
 * - Tools extend agent capabilities
 * - Clear interfaces help LLM usage
 * - Validation prevents runtime errors
 * - Structured output enables chaining
 *
 * ONE LINER:
 * "Custom tools: Give your agents superpowers."
 */

export { ToolBuilder, TestToolRegistry, pageAnalyzerTool, testGeneratorTool };
