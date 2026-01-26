/**
 * Lab 1349: Multi-Agent Systems for Test Automation
 *
 * CONCEPT:
 * Multi-agent systems use multiple specialized AI agents that collaborate
 * to accomplish complex testing tasks. Each agent has a specific role
 * (planner, executor, reviewer) and they communicate to achieve goals.
 *
 * BULLET POINTS:
 * - Agent specialization: Each agent has a specific role
 * - Communication: Agents share information via messages
 * - Coordination: Orchestrator manages agent interactions
 * - Consensus: Agents agree on decisions collectively
 * - Scalability: Add more agents for parallel work
 *
 * EXAMPLES:
 * - Test planning agent + execution agent + reporting agent
 * - Bug finder + bug fixer + code reviewer agents
 * - Parallel test runners coordinated by orchestrator
 */

// ============================================
// 1. Agent Base Class
// ============================================

interface AgentMessage {
  from: string;
  to: string;
  type: 'request' | 'response' | 'broadcast';
  content: any;
  timestamp: Date;
}

interface AgentCapability {
  name: string;
  description: string;
  inputSchema: Record<string, any>;
  outputSchema: Record<string, any>;
}

abstract class BaseAgent {
  readonly id: string;
  readonly name: string;
  readonly role: string;
  protected capabilities: AgentCapability[] = [];
  protected messageQueue: AgentMessage[] = [];
  protected orchestrator: AgentOrchestrator | null = null;

  constructor(id: string, name: string, role: string) {
    this.id = id;
    this.name = name;
    this.role = role;
  }

  abstract process(task: any): Promise<any>;

  registerCapability(capability: AgentCapability): void {
    this.capabilities.push(capability);
  }

  getCapabilities(): AgentCapability[] {
    return this.capabilities;
  }

  receiveMessage(message: AgentMessage): void {
    this.messageQueue.push(message);
    console.log(`📨 ${this.name} received message from ${message.from}`);
  }

  async sendMessage(to: string, content: any): Promise<void> {
    if (!this.orchestrator) {
      throw new Error('Agent not connected to orchestrator');
    }

    const message: AgentMessage = {
      from: this.id,
      to,
      type: 'request',
      content,
      timestamp: new Date(),
    };

    await this.orchestrator.routeMessage(message);
  }

  setOrchestrator(orchestrator: AgentOrchestrator): void {
    this.orchestrator = orchestrator;
  }
}

// ============================================
// 2. Specialized Test Agents
// ============================================

class TestPlannerAgent extends BaseAgent {
  constructor() {
    super('planner-1', 'Test Planner', 'planning');
    this.registerCapability({
      name: 'create_test_plan',
      description: 'Create a test plan from requirements',
      inputSchema: { requirements: 'string[]' },
      outputSchema: { testPlan: 'TestPlan' },
    });
  }

  async process(task: { requirements: string[] }): Promise<any> {
    console.log(`📋 ${this.name}: Creating test plan...`);

    const testPlan = {
      id: `plan-${Date.now()}`,
      scenarios: task.requirements.map((req, i) => ({
        id: `scenario-${i + 1}`,
        requirement: req,
        steps: [`Verify ${req}`],
        priority: i === 0 ? 'high' : 'medium',
      })),
      estimatedTime: task.requirements.length * 30, // 30 min per scenario
    };

    // Notify executor agent
    await this.sendMessage('executor-1', {
      type: 'test_plan_ready',
      testPlan,
    });

    return testPlan;
  }
}

class TestExecutorAgent extends BaseAgent {
  constructor() {
    super('executor-1', 'Test Executor', 'execution');
    this.registerCapability({
      name: 'run_tests',
      description: 'Execute test scenarios',
      inputSchema: { scenarios: 'TestScenario[]' },
      outputSchema: { results: 'TestResult[]' },
    });
  }

  async process(task: { scenarios: any[] }): Promise<any> {
    console.log(`🚀 ${this.name}: Executing ${task.scenarios.length} scenarios...`);

    const results = [];
    for (const scenario of task.scenarios) {
      // Simulate test execution
      const passed = Math.random() > 0.2; // 80% pass rate
      results.push({
        scenarioId: scenario.id,
        status: passed ? 'passed' : 'failed',
        duration: Math.floor(Math.random() * 5000) + 1000,
        error: passed ? null : 'Assertion failed',
      });
    }

    // Notify reviewer agent
    await this.sendMessage('reviewer-1', {
      type: 'execution_complete',
      results,
    });

    return results;
  }
}

class TestReviewerAgent extends BaseAgent {
  constructor() {
    super('reviewer-1', 'Test Reviewer', 'review');
    this.registerCapability({
      name: 'review_results',
      description: 'Review test results and provide insights',
      inputSchema: { results: 'TestResult[]' },
      outputSchema: { report: 'TestReport' },
    });
  }

  async process(task: { results: any[] }): Promise<any> {
    console.log(`🔍 ${this.name}: Reviewing ${task.results.length} results...`);

    const passed = task.results.filter(r => r.status === 'passed').length;
    const failed = task.results.filter(r => r.status === 'failed').length;

    const report = {
      summary: {
        total: task.results.length,
        passed,
        failed,
        passRate: ((passed / task.results.length) * 100).toFixed(1) + '%',
      },
      failures: task.results
        .filter(r => r.status === 'failed')
        .map(r => ({
          scenarioId: r.scenarioId,
          error: r.error,
          recommendation: 'Review test assertions and fix flaky tests',
        })),
      insights: [
        passed === task.results.length
          ? '✅ All tests passed!'
          : `⚠️ ${failed} tests need attention`,
      ],
    };

    return report;
  }
}

// ============================================
// 3. Agent Orchestrator
// ============================================

class AgentOrchestrator {
  private agents: Map<string, BaseAgent> = new Map();
  private taskQueue: any[] = [];
  private results: Map<string, any> = new Map();

  registerAgent(agent: BaseAgent): void {
    agent.setOrchestrator(this);
    this.agents.set(agent.id, agent);
    console.log(`✅ Registered agent: ${agent.name} (${agent.role})`);
  }

  async routeMessage(message: AgentMessage): Promise<void> {
    const targetAgent = this.agents.get(message.to);
    if (!targetAgent) {
      console.error(`❌ Agent not found: ${message.to}`);
      return;
    }

    targetAgent.receiveMessage(message);

    // Auto-process if it's a task
    if (message.content.type === 'test_plan_ready') {
      const result = await targetAgent.process({
        scenarios: message.content.testPlan.scenarios,
      });
      this.results.set('execution', result);
    } else if (message.content.type === 'execution_complete') {
      const result = await targetAgent.process({
        results: message.content.results,
      });
      this.results.set('review', result);
    }
  }

  async executeWorkflow(requirements: string[]): Promise<any> {
    console.log('\n🎯 Starting multi-agent test workflow...\n');

    // Step 1: Planning
    const planner = this.agents.get('planner-1');
    if (!planner) throw new Error('Planner agent not found');

    const testPlan = await planner.process({ requirements });
    this.results.set('planning', testPlan);

    // Wait for cascade to complete
    await new Promise(resolve => setTimeout(resolve, 100));

    // Return final report
    return {
      testPlan: this.results.get('planning'),
      executionResults: this.results.get('execution'),
      reviewReport: this.results.get('review'),
    };
  }

  getAgentStatus(): any[] {
    return Array.from(this.agents.values()).map(agent => ({
      id: agent.id,
      name: agent.name,
      role: agent.role,
      capabilities: agent.getCapabilities().map(c => c.name),
    }));
  }
}

// ============================================
// 4. Example Usage
// ============================================

async function demonstrateMultiAgentSystem() {
  // Create orchestrator
  const orchestrator = new AgentOrchestrator();

  // Register agents
  orchestrator.registerAgent(new TestPlannerAgent());
  orchestrator.registerAgent(new TestExecutorAgent());
  orchestrator.registerAgent(new TestReviewerAgent());

  // Show agent status
  console.log('\n📊 Registered Agents:');
  orchestrator.getAgentStatus().forEach(agent => {
    console.log(`   - ${agent.name} (${agent.role}): ${agent.capabilities.join(', ')}`);
  });

  // Execute workflow
  const requirements = [
    'User can login with valid credentials',
    'User sees error with invalid credentials',
    'User can reset password',
    'User can logout',
  ];

  const result = await orchestrator.executeWorkflow(requirements);

  console.log('\n📋 Final Report:');
  console.log(`   Test Plan: ${result.testPlan.scenarios.length} scenarios`);
  console.log(`   Execution: ${result.executionResults?.length || 0} tests run`);
  console.log(`   Review: ${result.reviewReport?.summary?.passRate || 'N/A'} pass rate`);
}

/**
 * EXERCISE:
 * 1. Add a bug fixer agent that auto-fixes failing tests
 * 2. Implement parallel execution with multiple executor agents
 * 3. Add a coordinator agent for complex workflows
 * 4. Implement agent voting for consensus decisions
 * 5. Add persistent memory for agents to learn from history
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: When should you use multi-agent vs single agent?
 * A1: Multi-agent is better for complex tasks that benefit from
 *     specialization, parallel processing, or different perspectives.
 *     Single agent is simpler for straightforward tasks.
 *
 * Q2: How do agents reach consensus?
 * A2: Common approaches: voting, weighted opinions based on
 *     confidence, hierarchical decision (lead agent decides),
 *     or iterative refinement until agreement.
 */

/**
 * LEARNING:
 * - Multi-agent systems divide complex tasks among specialists
 * - Orchestrator coordinates agent communication
 * - Agents can work in parallel for efficiency
 * - Message passing enables loose coupling
 *
 * ONE LINER:
 * "Multi-agent systems: Divide and conquer complex testing tasks."
 */

export { BaseAgent, AgentOrchestrator, TestPlannerAgent, TestExecutorAgent, TestReviewerAgent };
