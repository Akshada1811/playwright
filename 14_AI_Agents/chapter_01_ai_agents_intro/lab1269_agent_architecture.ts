/**
 * Lab 1269: AI Agent Architecture for Test Automation
 *
 * CONCEPT:
 * AI agents are autonomous systems that perceive, reason, and act.
 * For test automation, agents can analyze requirements, generate tests,
 * execute them, and adapt based on results.
 *
 * BULLET POINTS:
 * - Perception: Understand inputs (requirements, code, UI)
 * - Reasoning: Plan actions using LLM
 * - Action: Execute tools (browser, API, file system)
 * - Memory: Remember context across interactions
 * - Learning: Improve from feedback and results
 *
 * EXAMPLES:
 * - Agent that writes tests from user stories
 * - Agent that debugs failing tests
 * - Agent that maintains test suite
 */

// ============================================
// 1. Agent Architecture Overview
// ============================================

/*
AI Agent Architecture:
┌─────────────────────────────────────────────────────────┐
│                    AI AGENT                             │
│  ┌─────────────────────────────────────────────────┐   │
│  │                   BRAIN (LLM)                    │   │
│  │  - Reasoning & Planning                          │   │
│  │  - Decision Making                               │   │
│  │  - Natural Language Understanding                │   │
│  └─────────────────────────────────────────────────┘   │
│           │                    │                        │
│           ▼                    ▼                        │
│  ┌─────────────┐      ┌─────────────┐                  │
│  │   MEMORY    │      │    TOOLS    │                  │
│  │ - Short-term│      │ - Browser   │                  │
│  │ - Long-term │      │ - API       │                  │
│  │ - Episodic  │      │ - File I/O  │                  │
│  └─────────────┘      │ - Code Exec │                  │
│                       └─────────────┘                  │
│           │                    │                        │
│           ▼                    ▼                        │
│  ┌─────────────────────────────────────────────────┐   │
│  │              PERCEPTION / ACTION                 │   │
│  │  Input: Requirements, Code, UI State             │   │
│  │  Output: Tests, Reports, Fixes                   │   │
│  └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
*/

// ============================================
// 2. Core Agent Interfaces
// ============================================

interface AgentConfig {
  name: string;
  description: string;
  model: string;
  temperature: number;
  maxIterations: number;
  tools: Tool[];
}

interface Tool {
  name: string;
  description: string;
  parameters: Record<string, ToolParameter>;
  execute: (params: Record<string, any>) => Promise<ToolResult>;
}

interface ToolParameter {
  type: 'string' | 'number' | 'boolean' | 'object' | 'array';
  description: string;
  required: boolean;
}

interface ToolResult {
  success: boolean;
  output: any;
  error?: string;
}

interface AgentState {
  goal: string;
  currentStep: number;
  history: AgentAction[];
  memory: Map<string, any>;
  status: 'idle' | 'thinking' | 'acting' | 'complete' | 'error';
}

interface AgentAction {
  thought: string;
  tool: string;
  input: Record<string, any>;
  output: ToolResult;
  timestamp: Date;
}

// ============================================
// 3. Base Agent Implementation
// ============================================

abstract class BaseAgent {
  protected config: AgentConfig;
  protected state: AgentState;

  constructor(config: AgentConfig) {
    this.config = config;
    this.state = {
      goal: '',
      currentStep: 0,
      history: [],
      memory: new Map(),
      status: 'idle',
    };
  }

  // Main execution loop
  async run(goal: string): Promise<AgentAction[]> {
    this.state.goal = goal;
    this.state.status = 'thinking';
    this.state.currentStep = 0;
    this.state.history = [];

    console.log(`🤖 Agent "${this.config.name}" starting...`);
    console.log(`📎 Goal: ${goal}`);

    while (
      this.state.currentStep < this.config.maxIterations &&
      this.state.status !== 'complete' &&
      this.state.status !== 'error'
    ) {
      try {
        // Think: Decide what to do next
        this.state.status = 'thinking';
        const decision = await this.think();

        if (decision.done) {
          this.state.status = 'complete';
          console.log('✅ Goal achieved!');
          break;
        }

        // Act: Execute the chosen tool
        this.state.status = 'acting';
        const result = await this.act(decision.tool, decision.input);

        // Record action
        const action: AgentAction = {
          thought: decision.thought,
          tool: decision.tool,
          input: decision.input,
          output: result,
          timestamp: new Date(),
        };
        this.state.history.push(action);

        // Learn: Update memory based on result
        await this.learn(action);

        this.state.currentStep++;
      } catch (error: any) {
        console.error(`❌ Error: ${error.message}`);
        this.state.status = 'error';
      }
    }

    return this.state.history;
  }

  // Abstract methods to be implemented by specific agents
  protected abstract think(): Promise<{
    done: boolean;
    thought: string;
    tool: string;
    input: Record<string, any>;
  }>;

  protected abstract learn(action: AgentAction): Promise<void>;

  // Execute a tool
  protected async act(toolName: string, input: Record<string, any>): Promise<ToolResult> {
    const tool = this.config.tools.find(t => t.name === toolName);

    if (!tool) {
      return { success: false, output: null, error: `Tool "${toolName}" not found` };
    }

    console.log(`🔧 Using tool: ${toolName}`);
    console.log(`   Input: ${JSON.stringify(input)}`);

    const result = await tool.execute(input);

    console.log(`   Result: ${result.success ? '✅' : '❌'}`);

    return result;
  }

  // Memory operations
  protected remember(key: string, value: any): void {
    this.state.memory.set(key, value);
  }

  protected recall(key: string): any {
    return this.state.memory.get(key);
  }

  // Get formatted history for LLM context
  protected getHistoryContext(): string {
    return this.state.history
      .map((action, i) => `
Step ${i + 1}:
Thought: ${action.thought}
Action: ${action.tool}(${JSON.stringify(action.input)})
Result: ${JSON.stringify(action.output)}
`)
      .join('\n');
  }
}

// ============================================
// 4. Test Automation Agent
// ============================================

class TestAutomationAgent extends BaseAgent {
  constructor() {
    super({
      name: 'TestAutomationAgent',
      description: 'Generates and executes Playwright tests',
      model: 'gpt-4',
      temperature: 0,
      maxIterations: 10,
      tools: [
        {
          name: 'analyze_page',
          description: 'Analyze a web page and extract testable elements',
          parameters: {
            url: { type: 'string', description: 'URL to analyze', required: true },
          },
          execute: async (params) => {
            // Mock implementation
            return {
              success: true,
              output: {
                title: 'Example Page',
                forms: ['login-form'],
                buttons: ['submit', 'cancel'],
                links: ['home', 'about'],
              },
            };
          },
        },
        {
          name: 'generate_test',
          description: 'Generate a Playwright test for a scenario',
          parameters: {
            scenario: { type: 'string', description: 'Test scenario', required: true },
            elements: { type: 'object', description: 'Page elements', required: true },
          },
          execute: async (params) => {
            const testCode = `
test('${params.scenario}', async ({ page }) => {
  await page.goto('${params.elements.url || 'https://example.com'}');
  // Generated test steps
  await expect(page).toHaveTitle(/Example/);
});`;
            return { success: true, output: { code: testCode } };
          },
        },
        {
          name: 'run_test',
          description: 'Execute a Playwright test',
          parameters: {
            code: { type: 'string', description: 'Test code to run', required: true },
          },
          execute: async (params) => {
            // Mock test execution
            return {
              success: true,
              output: { passed: true, duration: 1500 },
            };
          },
        },
        {
          name: 'finish',
          description: 'Mark the task as complete',
          parameters: {
            summary: { type: 'string', description: 'Summary of work done', required: true },
          },
          execute: async (params) => {
            return { success: true, output: { summary: params.summary } };
          },
        },
      ],
    });
  }

  protected async think(): Promise<{
    done: boolean;
    thought: string;
    tool: string;
    input: Record<string, any>;
  }> {
    // In real implementation, this would call an LLM
    // For demo, we'll use a simple state machine

    const step = this.state.currentStep;

    if (step === 0) {
      return {
        done: false,
        thought: 'First, I need to analyze the target page to understand its structure.',
        tool: 'analyze_page',
        input: { url: 'https://example.com' },
      };
    }

    if (step === 1) {
      const pageData = this.recall('page_analysis');
      return {
        done: false,
        thought: 'Now I will generate a test based on the page analysis.',
        tool: 'generate_test',
        input: {
          scenario: 'should load page successfully',
          elements: pageData || {},
        },
      };
    }

    if (step === 2) {
      const testCode = this.recall('generated_test');
      return {
        done: false,
        thought: 'Let me run the generated test to verify it works.',
        tool: 'run_test',
        input: { code: testCode || '' },
      };
    }

    return {
      done: true,
      thought: 'Test generated and verified successfully.',
      tool: 'finish',
      input: { summary: 'Generated and executed 1 test successfully.' },
    };
  }

  protected async learn(action: AgentAction): Promise<void> {
    // Store results in memory for future steps
    if (action.tool === 'analyze_page' && action.output.success) {
      this.remember('page_analysis', action.output.output);
    }

    if (action.tool === 'generate_test' && action.output.success) {
      this.remember('generated_test', action.output.output.code);
    }
  }
}

// ============================================
// 5. Example Usage
// ============================================

async function runTestAutomationAgent() {
  const agent = new TestAutomationAgent();

  const history = await agent.run(
    'Generate and run a Playwright test for the login page at https://example.com'
  );

  console.log('\n📋 Agent History:');
  history.forEach((action, i) => {
    console.log(`\nStep ${i + 1}:`);
    console.log(`  Thought: ${action.thought}`);
    console.log(`  Tool: ${action.tool}`);
    console.log(`  Success: ${action.output.success}`);
  });
}

/**
 * EXERCISE:
 * 1. Implement a real LLM-powered think() method
 * 2. Add more tools (screenshot, API call, file write)
 * 3. Implement persistent memory with vector store
 * 4. Add error recovery and retry logic
 * 5. Create specialized agents for different tasks
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What are the key components of an AI agent?
 * A1: Brain (LLM for reasoning), Memory (context storage),
 *     Tools (actions it can take), and Perception/Action
 *     (input/output interfaces).
 *
 * Q2: How do you prevent infinite loops in agents?
 * A2: Set maxIterations limit, implement goal detection,
 *     track repeated actions, and add timeout mechanisms.
 */

/**
 * LEARNING:
 * - Agents combine LLM reasoning with tool execution
 * - The think-act-learn loop drives agent behavior
 * - Memory enables context across multiple steps
 * - Tools define what actions the agent can take
 *
 * ONE LINER:
 * "AI agents: Give your tests a brain that thinks, acts, and learns."
 */

export { BaseAgent, TestAutomationAgent, Tool, AgentConfig };
