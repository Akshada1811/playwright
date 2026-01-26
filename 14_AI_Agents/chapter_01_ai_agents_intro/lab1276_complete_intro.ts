/**
 * Lab 1276: Complete AI Agent for Testing
 *
 * CONCEPT:
 * This lab brings together all AI agent concepts into a complete,
 * functional test automation agent. It demonstrates how planning,
 * execution, error recovery, and evaluation work together.
 *
 * BULLET POINTS:
 * - Integration: Combine all agent components
 * - Workflow: End-to-end agent execution
 * - Configuration: Flexible agent setup
 * - Monitoring: Track agent performance
 * - Production-ready: Handle real-world scenarios
 *
 * EXAMPLES:
 * - Complete test generation agent
 * - Self-healing test runner
 * - Exploratory testing agent
 */

// ============================================
// 1. Agent Configuration
// ============================================

interface AgentConfig {
  name: string;
  model: string;
  maxIterations: number;
  timeoutMs: number;
  tools: ToolDefinition[];
  planningStrategy: 'react' | 'plan-and-execute' | 'adaptive';
  recoveryEnabled: boolean;
  evaluationEnabled: boolean;
}

interface ToolDefinition {
  name: string;
  description: string;
  parameters: Record<string, ParameterDef>;
  execute: (params: Record<string, any>) => Promise<any>;
}

interface ParameterDef {
  type: string;
  description: string;
  required: boolean;
}

// ============================================
// 2. Agent State
// ============================================

interface AgentState {
  status: 'idle' | 'planning' | 'executing' | 'recovering' | 'completed' | 'failed';
  currentGoal: string | null;
  plan: AgentPlan | null;
  executionHistory: ExecutionRecord[];
  metrics: AgentMetrics;
  startTime: Date | null;
  endTime: Date | null;
}

interface AgentPlan {
  id: string;
  goal: string;
  steps: PlanStep[];
  currentStep: number;
}

interface PlanStep {
  id: string;
  tool: string;
  params: Record<string, any>;
  status: 'pending' | 'executing' | 'completed' | 'failed' | 'skipped';
  result?: any;
  error?: string;
}

interface ExecutionRecord {
  timestamp: Date;
  action: string;
  params: Record<string, any>;
  result: any;
  success: boolean;
  duration: number;
}

interface AgentMetrics {
  totalActions: number;
  successfulActions: number;
  failedActions: number;
  recoveryAttempts: number;
  successfulRecoveries: number;
  totalTokens: number;
  totalDuration: number;
}

// ============================================
// 3. Complete Test Agent
// ============================================

class TestAutomationAgent {
  private config: AgentConfig;
  private state: AgentState;
  private tools: Map<string, ToolDefinition>;

  constructor(config: AgentConfig) {
    this.config = config;
    this.tools = new Map(config.tools.map(t => [t.name, t]));
    this.state = this.createInitialState();
  }

  private createInitialState(): AgentState {
    return {
      status: 'idle',
      currentGoal: null,
      plan: null,
      executionHistory: [],
      metrics: {
        totalActions: 0,
        successfulActions: 0,
        failedActions: 0,
        recoveryAttempts: 0,
        successfulRecoveries: 0,
        totalTokens: 0,
        totalDuration: 0,
      },
      startTime: null,
      endTime: null,
    };
  }

  // Main entry point
  async run(goal: string): Promise<AgentResult> {
    console.log(`\n🤖 ${this.config.name} starting...`);
    console.log(`📎 Goal: ${goal}`);

    this.state.status = 'planning';
    this.state.currentGoal = goal;
    this.state.startTime = new Date();

    try {
      // Phase 1: Planning
      console.log('\n📋 Phase 1: Planning');
      const plan = await this.createPlan(goal);
      this.state.plan = plan;
      console.log(`   Created plan with ${plan.steps.length} steps`);

      // Phase 2: Execution
      console.log('\n⚡ Phase 2: Execution');
      this.state.status = 'executing';
      await this.executePlan(plan);

      // Phase 3: Evaluation
      if (this.config.evaluationEnabled) {
        console.log('\n📊 Phase 3: Evaluation');
        const evaluation = this.evaluate();
        console.log(`   Score: ${evaluation.score}/100`);
      }

      this.state.status = 'completed';
      console.log('\n✅ Agent completed successfully');

    } catch (error: any) {
      this.state.status = 'failed';
      console.log(`\n❌ Agent failed: ${error.message}`);
    }

    this.state.endTime = new Date();
    return this.createResult();
  }

  // Create execution plan
  private async createPlan(goal: string): Promise<AgentPlan> {
    const steps: PlanStep[] = [];

    // Simple planning based on goal keywords
    // In real implementation, would use LLM

    if (goal.includes('login')) {
      steps.push(
        { id: 'step-1', tool: 'navigate', params: { url: '/login' }, status: 'pending' },
        { id: 'step-2', tool: 'fill', params: { selector: '#username', value: 'admin' }, status: 'pending' },
        { id: 'step-3', tool: 'fill', params: { selector: '#password', value: 'secret' }, status: 'pending' },
        { id: 'step-4', tool: 'click', params: { selector: 'button[type="submit"]' }, status: 'pending' },
        { id: 'step-5', tool: 'assert', params: { type: 'url', expected: '/dashboard' }, status: 'pending' }
      );
    } else if (goal.includes('search')) {
      steps.push(
        { id: 'step-1', tool: 'navigate', params: { url: '/' }, status: 'pending' },
        { id: 'step-2', tool: 'fill', params: { selector: '#search', value: 'test query' }, status: 'pending' },
        { id: 'step-3', tool: 'click', params: { selector: '.search-btn' }, status: 'pending' },
        { id: 'step-4', tool: 'assert', params: { type: 'visible', selector: '.results' }, status: 'pending' }
      );
    } else {
      // Generic exploration
      steps.push(
        { id: 'step-1', tool: 'navigate', params: { url: '/' }, status: 'pending' },
        { id: 'step-2', tool: 'screenshot', params: { name: 'initial' }, status: 'pending' }
      );
    }

    return {
      id: `plan-${Date.now()}`,
      goal,
      steps,
      currentStep: 0,
    };
  }

  // Execute the plan
  private async executePlan(plan: AgentPlan): Promise<void> {
    for (let i = 0; i < plan.steps.length; i++) {
      const step = plan.steps[i];
      plan.currentStep = i;

      console.log(`   Step ${i + 1}/${plan.steps.length}: ${step.tool}`);

      const startTime = Date.now();
      step.status = 'executing';

      try {
        const result = await this.executeStep(step);
        step.result = result;
        step.status = 'completed';

        this.recordExecution(step, true, Date.now() - startTime);
        console.log(`      ✅ Success`);

      } catch (error: any) {
        step.error = error.message;
        step.status = 'failed';

        console.log(`      ❌ Failed: ${error.message}`);

        // Attempt recovery
        if (this.config.recoveryEnabled) {
          const recovered = await this.attemptRecovery(step, error);
          if (recovered) {
            step.status = 'completed';
            console.log(`      🔧 Recovered`);
          } else {
            this.recordExecution(step, false, Date.now() - startTime);
            throw error;
          }
        } else {
          this.recordExecution(step, false, Date.now() - startTime);
          throw error;
        }
      }

      // Check timeout
      if (this.isTimeout()) {
        throw new Error('Agent timeout exceeded');
      }
    }
  }

  // Execute a single step
  private async executeStep(step: PlanStep): Promise<any> {
    const tool = this.tools.get(step.tool);
    if (!tool) {
      throw new Error(`Unknown tool: ${step.tool}`);
    }

    return await tool.execute(step.params);
  }

  // Attempt to recover from error
  private async attemptRecovery(step: PlanStep, error: Error): Promise<boolean> {
    this.state.status = 'recovering';
    this.state.metrics.recoveryAttempts++;

    console.log(`      🔧 Attempting recovery...`);

    // Simple recovery strategies
    const strategies = [
      () => this.retryWithDelay(step, 1000),
      () => this.retryWithDelay(step, 2000),
      () => this.tryAlternativeSelector(step),
    ];

    for (const strategy of strategies) {
      try {
        await strategy();
        this.state.metrics.successfulRecoveries++;
        this.state.status = 'executing';
        return true;
      } catch {
        continue;
      }
    }

    this.state.status = 'executing';
    return false;
  }

  private async retryWithDelay(step: PlanStep, delay: number): Promise<void> {
    await new Promise(r => setTimeout(r, delay));
    await this.executeStep(step);
  }

  private async tryAlternativeSelector(step: PlanStep): Promise<void> {
    // Try data-testid alternative
    if (step.params.selector) {
      const altSelector = `[data-testid="${step.params.selector.replace(/[#.]/g, '')}"]`;
      const altStep = { ...step, params: { ...step.params, selector: altSelector } };
      await this.executeStep(altStep);
    }
  }

  // Record execution for metrics
  private recordExecution(step: PlanStep, success: boolean, duration: number): void {
    this.state.executionHistory.push({
      timestamp: new Date(),
      action: step.tool,
      params: step.params,
      result: step.result,
      success,
      duration,
    });

    this.state.metrics.totalActions++;
    this.state.metrics.totalDuration += duration;

    if (success) {
      this.state.metrics.successfulActions++;
    } else {
      this.state.metrics.failedActions++;
    }
  }

  // Check if timeout exceeded
  private isTimeout(): boolean {
    if (!this.state.startTime) return false;
    return Date.now() - this.state.startTime.getTime() > this.config.timeoutMs;
  }

  // Evaluate agent performance
  private evaluate(): { score: number; details: Record<string, number> } {
    const successRate = this.state.metrics.totalActions > 0
      ? this.state.metrics.successfulActions / this.state.metrics.totalActions
      : 0;

    const recoveryRate = this.state.metrics.recoveryAttempts > 0
      ? this.state.metrics.successfulRecoveries / this.state.metrics.recoveryAttempts
      : 1;

    const completionRate = this.state.plan
      ? this.state.plan.steps.filter(s => s.status === 'completed').length / this.state.plan.steps.length
      : 0;

    const score = Math.round((successRate * 0.4 + recoveryRate * 0.2 + completionRate * 0.4) * 100);

    return {
      score,
      details: {
        successRate: Math.round(successRate * 100),
        recoveryRate: Math.round(recoveryRate * 100),
        completionRate: Math.round(completionRate * 100),
      },
    };
  }

  // Create final result
  private createResult(): AgentResult {
    return {
      success: this.state.status === 'completed',
      goal: this.state.currentGoal || '',
      plan: this.state.plan,
      metrics: this.state.metrics,
      duration: this.state.endTime && this.state.startTime
        ? this.state.endTime.getTime() - this.state.startTime.getTime()
        : 0,
      evaluation: this.config.evaluationEnabled ? this.evaluate() : undefined,
    };
  }

  // Get current state
  getState(): AgentState {
    return { ...this.state };
  }
}

interface AgentResult {
  success: boolean;
  goal: string;
  plan: AgentPlan | null;
  metrics: AgentMetrics;
  duration: number;
  evaluation?: { score: number; details: Record<string, number> };
}

// ============================================
// 4. Tool Implementations
// ============================================

function createPlaywrightTools(page: any): ToolDefinition[] {
  return [
    {
      name: 'navigate',
      description: 'Navigate to a URL',
      parameters: { url: { type: 'string', description: 'URL to navigate to', required: true } },
      execute: async (params) => {
        await page.goto(params.url);
        return { url: params.url };
      },
    },
    {
      name: 'click',
      description: 'Click an element',
      parameters: { selector: { type: 'string', description: 'Element selector', required: true } },
      execute: async (params) => {
        await page.locator(params.selector).click();
        return { clicked: params.selector };
      },
    },
    {
      name: 'fill',
      description: 'Fill an input field',
      parameters: {
        selector: { type: 'string', description: 'Input selector', required: true },
        value: { type: 'string', description: 'Value to fill', required: true },
      },
      execute: async (params) => {
        await page.locator(params.selector).fill(params.value);
        return { filled: params.selector };
      },
    },
    {
      name: 'assert',
      description: 'Make an assertion',
      parameters: {
        type: { type: 'string', description: 'Assertion type', required: true },
        selector: { type: 'string', description: 'Element selector', required: false },
        expected: { type: 'string', description: 'Expected value', required: false },
      },
      execute: async (params) => {
        if (params.type === 'visible') {
          const visible = await page.locator(params.selector).isVisible();
          if (!visible) throw new Error('Element not visible');
        } else if (params.type === 'url') {
          const url = page.url();
          if (!url.includes(params.expected)) throw new Error(`URL mismatch: ${url}`);
        }
        return { asserted: params.type };
      },
    },
    {
      name: 'screenshot',
      description: 'Take a screenshot',
      parameters: { name: { type: 'string', description: 'Screenshot name', required: true } },
      execute: async (params) => {
        await page.screenshot({ path: `${params.name}.png` });
        return { screenshot: params.name };
      },
    },
  ];
}

// ============================================
// 5. Example Usage
// ============================================

async function exampleCompleteAgent() {
  console.log('='.repeat(50));
  console.log('🤖 COMPLETE AI TEST AGENT');
  console.log('='.repeat(50));

  // Mock page for demonstration
  const mockPage = {
    goto: async (url: string) => console.log(`      [Mock] Navigating to ${url}`),
    locator: (selector: string) => ({
      click: async () => console.log(`      [Mock] Clicking ${selector}`),
      fill: async (value: string) => console.log(`      [Mock] Filling ${selector} with ${value}`),
      isVisible: async () => true,
    }),
    url: () => '/dashboard',
    screenshot: async () => console.log(`      [Mock] Taking screenshot`),
  };

  const config: AgentConfig = {
    name: 'TestBot',
    model: 'gpt-4',
    maxIterations: 20,
    timeoutMs: 60000,
    tools: createPlaywrightTools(mockPage),
    planningStrategy: 'plan-and-execute',
    recoveryEnabled: true,
    evaluationEnabled: true,
  };

  const agent = new TestAutomationAgent(config);
  const result = await agent.run('Test the login functionality');

  console.log('\n📊 Final Results:');
  console.log(`   Success: ${result.success}`);
  console.log(`   Duration: ${result.duration}ms`);
  console.log(`   Actions: ${result.metrics.totalActions}`);
  console.log(`   Success Rate: ${((result.metrics.successfulActions / result.metrics.totalActions) * 100).toFixed(0)}%`);

  if (result.evaluation) {
    console.log(`   Evaluation Score: ${result.evaluation.score}/100`);
  }
}

// Run example
exampleCompleteAgent();

/**
 * EXERCISE:
 * 1. Add LLM integration for dynamic planning
 * 2. Implement agent memory/learning
 * 3. Add multi-agent coordination
 * 4. Create agent monitoring dashboard
 * 5. Implement agent versioning
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you make agents production-ready?
 * A1: Add comprehensive error handling, monitoring,
 *     rate limiting, cost tracking, and graceful
 *     degradation. Test extensively with edge cases.
 *
 * Q2: How do you debug agent behavior?
 * A2: Log all decisions and actions, implement
 *     step-through mode, visualize execution flow,
 *     and add replay capability.
 */

/**
 * LEARNING:
 * - Complete agents integrate multiple components
 * - Configuration enables flexibility
 * - Monitoring ensures reliability
 * - Evaluation drives improvement
 *
 * ONE LINER:
 * "Complete agents: The sum is greater than its parts."
 */

export { TestAutomationAgent, createPlaywrightTools };
