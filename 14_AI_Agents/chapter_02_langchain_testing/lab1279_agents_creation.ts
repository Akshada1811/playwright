/**
 * Lab 1279: LangChain Agents Creation
 *
 * CONCEPT:
 * LangChain agents use LLMs to decide which tools to use and in what
 * order. Unlike chains with fixed sequences, agents dynamically choose
 * actions based on the task and intermediate results.
 *
 * BULLET POINTS:
 * - ReAct pattern: Reason + Act iteratively
 * - Tool selection: Agent chooses appropriate tools
 * - Observation loop: Learn from tool outputs
 * - Stopping conditions: Know when to finish
 * - Error recovery: Handle tool failures
 *
 * EXAMPLES:
 * - Agent that explores a website and generates tests
 * - Agent that debugs failing tests
 * - Agent that improves test coverage
 */

// ============================================
// 1. Agent Types
// ============================================

interface AgentTool {
  name: string;
  description: string;
  execute: (input: string) => Promise<string>;
}

interface AgentAction {
  tool: string;
  toolInput: string;
  thought: string;
}

interface AgentStep {
  action: AgentAction;
  observation: string;
}

interface AgentConfig {
  name: string;
  tools: AgentTool[];
  maxIterations: number;
  verbose: boolean;
}

// ============================================
// 2. ReAct Agent
// ============================================

class ReActAgent {
  private config: AgentConfig;
  private tools: Map<string, AgentTool>;
  private steps: AgentStep[] = [];

  constructor(config: AgentConfig) {
    this.config = config;
    this.tools = new Map(config.tools.map(t => [t.name, t]));
  }

  // Run the agent
  async run(task: string): Promise<string> {
    console.log(`\n🤖 Agent: ${this.config.name}`);
    console.log(`📋 Task: ${task}`);
    console.log('='.repeat(50));

    this.steps = [];
    let iteration = 0;

    while (iteration < this.config.maxIterations) {
      iteration++;
      console.log(`\n--- Iteration ${iteration} ---`);

      // Think: Decide what to do
      const action = await this.think(task);

      if (action.tool === 'finish') {
        console.log(`\n✅ Agent finished: ${action.toolInput}`);
        return action.toolInput;
      }

      // Act: Execute the tool
      const observation = await this.act(action);

      // Record step
      this.steps.push({ action, observation });

      if (this.config.verbose) {
        console.log(`💭 Thought: ${action.thought}`);
        console.log(`🔧 Action: ${action.tool}(${action.toolInput})`);
        console.log(`👁️ Observation: ${observation.substring(0, 100)}...`);
      }
    }

    return 'Max iterations reached without completing task';
  }

  // Think: Decide next action (mock LLM reasoning)
  private async think(task: string): Promise<AgentAction> {
    // Simulate LLM thinking
    await new Promise(r => setTimeout(r, 100));

    // Simple rule-based decision for demo
    const stepCount = this.steps.length;

    if (stepCount === 0) {
      // First step: analyze the page
      return {
        thought: 'I need to first analyze the page to understand what to test.',
        tool: 'browse_page',
        toolInput: task.includes('http') ? task.match(/https?:\/\/[^\s]+/)?.[0] || 'https://example.com' : 'https://example.com',
      };
    }

    if (stepCount === 1) {
      // Second step: generate test scenarios
      return {
        thought: 'Now I have page info, I should identify test scenarios.',
        tool: 'generate_scenarios',
        toolInput: this.steps[0].observation,
      };
    }

    if (stepCount === 2) {
      // Third step: write tests
      return {
        thought: 'I have scenarios, now I will write the test code.',
        tool: 'write_test',
        toolInput: this.steps[1].observation,
      };
    }

    // Finish
    return {
      thought: 'I have completed the test generation.',
      tool: 'finish',
      toolInput: `Generated tests based on analysis. Steps taken: ${stepCount}`,
    };
  }

  // Act: Execute tool
  private async act(action: AgentAction): Promise<string> {
    const tool = this.tools.get(action.tool);

    if (!tool) {
      return `Error: Tool '${action.tool}' not found`;
    }

    try {
      return await tool.execute(action.toolInput);
    } catch (error: any) {
      return `Error executing ${action.tool}: ${error.message}`;
    }
  }

  // Get execution history
  getHistory(): AgentStep[] {
    return [...this.steps];
  }
}

// ============================================
// 3. Test Automation Tools
// ============================================

const testAutomationTools: AgentTool[] = [
  {
    name: 'browse_page',
    description: 'Navigate to a URL and extract page information',
    execute: async (url: string) => {
      console.log(`  🌐 Browsing: ${url}`);
      await new Promise(r => setTimeout(r, 100));
      return JSON.stringify({
        url,
        title: 'Login Page',
        forms: [{ name: 'loginForm', fields: ['email', 'password'] }],
        buttons: ['Login', 'Sign Up', 'Forgot Password'],
      });
    },
  },
  {
    name: 'generate_scenarios',
    description: 'Generate test scenarios from page analysis',
    execute: async (pageInfo: string) => {
      console.log(`  📝 Generating scenarios...`);
      await new Promise(r => setTimeout(r, 100));
      return JSON.stringify({
        scenarios: [
          'Login with valid credentials',
          'Login with invalid email',
          'Login with wrong password',
          'Submit empty form',
        ],
      });
    },
  },
  {
    name: 'write_test',
    description: 'Write Playwright test code for scenarios',
    execute: async (scenarios: string) => {
      console.log(`  ✍️ Writing tests...`);
      await new Promise(r => setTimeout(r, 100));
      return `
test('login with valid credentials', async ({ page }) => {
  await page.goto('/login');
  await page.fill('#email', 'user@example.com');
  await page.fill('#password', 'password123');
  await page.click('button:has-text("Login")');
  await expect(page).toHaveURL('/dashboard');
});
      `.trim();
    },
  },
  {
    name: 'run_tests',
    description: 'Execute Playwright tests',
    execute: async (testFile: string) => {
      console.log(`  🧪 Running tests...`);
      await new Promise(r => setTimeout(r, 200));
      return JSON.stringify({ passed: 3, failed: 1, duration: 5.2 });
    },
  },
];

// ============================================
// 4. Agent Factory
// ============================================

class AgentFactory {
  static createTestGeneratorAgent(): ReActAgent {
    return new ReActAgent({
      name: 'TestGeneratorAgent',
      tools: testAutomationTools,
      maxIterations: 10,
      verbose: true,
    });
  }

  static createTestDebuggerAgent(): ReActAgent {
    const debugTools: AgentTool[] = [
      {
        name: 'read_error',
        description: 'Read test failure details',
        execute: async (input) => `Error in ${input}: Element not found`,
      },
      {
        name: 'analyze_selector',
        description: 'Analyze and suggest selector fixes',
        execute: async (input) => `Suggested fix: Use data-testid instead of class`,
      },
      {
        name: 'fix_test',
        description: 'Apply fix to test file',
        execute: async (input) => `Fixed test: Updated selector`,
      },
    ];

    return new ReActAgent({
      name: 'TestDebuggerAgent',
      tools: debugTools,
      maxIterations: 5,
      verbose: true,
    });
  }
}

// ============================================
// 5. Example Usage
// ============================================

async function exampleAgentCreation() {
  // Create and run test generator agent
  const agent = AgentFactory.createTestGeneratorAgent();

  const result = await agent.run(
    'Generate Playwright tests for https://example.com/login'
  );

  console.log('\n📊 Final Result:', result);
  console.log('\n📜 Execution History:');
  agent.getHistory().forEach((step, i) => {
    console.log(`  ${i + 1}. ${step.action.tool}: ${step.action.thought}`);
  });
}

/**
 * EXERCISE:
 * 1. Add tool for reading existing tests
 * 2. Implement agent memory for context
 * 3. Create agent for test maintenance
 * 4. Add human approval for actions
 * 5. Implement agent collaboration
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do agents differ from chains?
 * A1: Chains have fixed sequences, while agents
 *     dynamically decide which tools to use based
 *     on the task and intermediate observations.
 *
 * Q2: How do you prevent agents from looping?
 * A2: Set max iterations, detect repeated actions,
 *     implement stopping conditions, and add
 *     progress tracking to identify stuck states.
 */

/**
 * LEARNING:
 * - Agents use LLMs to decide actions dynamically
 * - ReAct pattern: Reason, Act, Observe, Repeat
 * - Tools extend agent capabilities
 * - Stopping conditions prevent infinite loops
 *
 * ONE LINER:
 * "Agents: LLMs that think, act, and learn from results."
 */

export { ReActAgent, AgentFactory, testAutomationTools };
