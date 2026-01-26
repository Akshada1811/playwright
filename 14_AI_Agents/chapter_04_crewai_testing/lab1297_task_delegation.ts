/**
 * Lab 1297: Task Delegation in CrewAI
 *
 * CONCEPT:
 * Task delegation allows agents to assign work to other agents
 * based on expertise. A Test Architect can delegate test writing
 * to a Test Writer, enabling efficient division of labor.
 *
 * BULLET POINTS:
 * - Delegation rules: Who can delegate to whom
 * - Task matching: Match tasks to agent capabilities
 * - Handoff protocol: How tasks are transferred
 * - Result aggregation: Collecting delegated results
 * - Escalation: Handling delegation failures
 *
 * EXAMPLES:
 * - Architect delegates test implementation to Writer
 * - Writer delegates data generation to Data Specialist
 * - Reviewer delegates fixes back to Writer
 */

// ============================================
// 1. Delegation Types
// ============================================

interface DelegationTask {
  id: string;
  description: string;
  requiredTools: string[];
  priority: 'low' | 'medium' | 'high' | 'critical';
  deadline?: Date;
  context: Record<string, any>;
}

interface DelegationResult {
  taskId: string;
  delegatedTo: string;
  status: 'pending' | 'accepted' | 'rejected' | 'completed' | 'failed';
  result?: any;
  error?: string;
  startTime?: Date;
  endTime?: Date;
}

interface DelegationRule {
  fromRole: string;
  toRoles: string[];
  taskTypes: string[];
  conditions?: (task: DelegationTask) => boolean;
}

// ============================================
// 2. Delegation Manager
// ============================================

class DelegationManager {
  private rules: DelegationRule[] = [];
  private pendingDelegations: Map<string, DelegationResult> = new Map();
  private agents: Map<string, AgentInfo> = new Map();

  constructor() {
    this.setupDefaultRules();
  }

  // Setup default delegation rules
  private setupDefaultRules(): void {
    // Architect can delegate to Writer and Data Specialist
    this.addRule({
      fromRole: 'TestArchitect',
      toRoles: ['TestWriter', 'TestDataSpecialist'],
      taskTypes: ['write_test', 'generate_data', 'implement_scenario'],
    });

    // Reviewer can delegate fixes to Writer
    this.addRule({
      fromRole: 'TestReviewer',
      toRoles: ['TestWriter'],
      taskTypes: ['fix_test', 'refactor_test', 'add_assertions'],
    });

    // Writer can delegate data tasks
    this.addRule({
      fromRole: 'TestWriter',
      toRoles: ['TestDataSpecialist'],
      taskTypes: ['generate_data', 'setup_fixtures'],
    });

    console.log('📋 Delegation rules configured');
  }

  // Add delegation rule
  addRule(rule: DelegationRule): void {
    this.rules.push(rule);
  }

  // Register an agent
  registerAgent(agent: AgentInfo): void {
    this.agents.set(agent.name, agent);
    console.log(`🤖 Registered agent: ${agent.name} (${agent.role})`);
  }

  // Check if delegation is allowed
  canDelegate(fromRole: string, toRole: string, taskType: string): boolean {
    return this.rules.some(rule =>
      rule.fromRole === fromRole &&
      rule.toRoles.includes(toRole) &&
      rule.taskTypes.includes(taskType)
    );
  }

  // Find best agent for task
  findBestAgent(task: DelegationTask, fromRole: string): AgentInfo | null {
    // Get applicable rules
    const applicableRules = this.rules.filter(rule =>
      rule.fromRole === fromRole &&
      rule.taskTypes.some(t => task.description.toLowerCase().includes(t))
    );

    if (applicableRules.length === 0) return null;

    // Get candidate roles
    const candidateRoles = new Set<string>();
    applicableRules.forEach(rule => {
      rule.toRoles.forEach(role => candidateRoles.add(role));
    });

    // Find available agent with required tools
    for (const [name, agent] of this.agents) {
      if (candidateRoles.has(agent.role)) {
        const hasTools = task.requiredTools.every(tool =>
          agent.tools.includes(tool)
        );
        if (hasTools && agent.available) {
          return agent;
        }
      }
    }

    return null;
  }

  // Delegate task
  async delegate(
    task: DelegationTask,
    fromAgent: string,
    toAgent?: string
  ): Promise<DelegationResult> {
    const from = this.agents.get(fromAgent);
    if (!from) {
      return {
        taskId: task.id,
        delegatedTo: '',
        status: 'rejected',
        error: `Unknown agent: ${fromAgent}`,
      };
    }

    // Find target agent
    let target: AgentInfo | null = null;
    if (toAgent) {
      target = this.agents.get(toAgent) || null;
    } else {
      target = this.findBestAgent(task, from.role);
    }

    if (!target) {
      return {
        taskId: task.id,
        delegatedTo: '',
        status: 'rejected',
        error: 'No suitable agent found for delegation',
      };
    }

    // Check delegation permission
    const taskType = this.inferTaskType(task);
    if (!this.canDelegate(from.role, target.role, taskType)) {
      return {
        taskId: task.id,
        delegatedTo: target.name,
        status: 'rejected',
        error: `Delegation not allowed: ${from.role} -> ${target.role}`,
      };
    }

    // Create delegation
    const result: DelegationResult = {
      taskId: task.id,
      delegatedTo: target.name,
      status: 'pending',
      startTime: new Date(),
    };

    this.pendingDelegations.set(task.id, result);

    console.log(`📤 Delegated: ${task.description}`);
    console.log(`   From: ${from.name} (${from.role})`);
    console.log(`   To: ${target.name} (${target.role})`);

    return result;
  }

  // Infer task type from description
  private inferTaskType(task: DelegationTask): string {
    const desc = task.description.toLowerCase();
    if (desc.includes('write') || desc.includes('implement')) return 'write_test';
    if (desc.includes('fix') || desc.includes('repair')) return 'fix_test';
    if (desc.includes('data') || desc.includes('generate')) return 'generate_data';
    if (desc.includes('refactor')) return 'refactor_test';
    return 'unknown';
  }

  // Complete delegation
  completeDelegation(taskId: string, result: any): void {
    const delegation = this.pendingDelegations.get(taskId);
    if (delegation) {
      delegation.status = 'completed';
      delegation.result = result;
      delegation.endTime = new Date();

      console.log(`✅ Delegation completed: ${taskId}`);
    }
  }

  // Fail delegation
  failDelegation(taskId: string, error: string): void {
    const delegation = this.pendingDelegations.get(taskId);
    if (delegation) {
      delegation.status = 'failed';
      delegation.error = error;
      delegation.endTime = new Date();

      console.log(`❌ Delegation failed: ${taskId} - ${error}`);
    }
  }

  // Get delegation status
  getDelegationStatus(taskId: string): DelegationResult | undefined {
    return this.pendingDelegations.get(taskId);
  }
}

interface AgentInfo {
  name: string;
  role: string;
  tools: string[];
  available: boolean;
}

// ============================================
// 3. Example Usage
// ============================================

function exampleTaskDelegation() {
  const manager = new DelegationManager();

  // Register agents
  manager.registerAgent({
    name: 'architect-1',
    role: 'TestArchitect',
    tools: ['browse_page', 'analyze_requirements'],
    available: true,
  });

  manager.registerAgent({
    name: 'writer-1',
    role: 'TestWriter',
    tools: ['read_file', 'write_file', 'generate_test'],
    available: true,
  });

  manager.registerAgent({
    name: 'data-1',
    role: 'TestDataSpecialist',
    tools: ['generate_data', 'database_query'],
    available: true,
  });

  // Delegate a task
  const task: DelegationTask = {
    id: 'task-001',
    description: 'Write a login test with valid credentials',
    requiredTools: ['write_file', 'generate_test'],
    priority: 'high',
    context: { page: '/login', scenarios: ['valid', 'invalid'] },
  };

  manager.delegate(task, 'architect-1');
}

/**
 * EXERCISE:
 * 1. Add workload balancing for delegation
 * 2. Implement delegation chains (A -> B -> C)
 * 3. Add delegation timeout handling
 * 4. Create delegation history and analytics
 * 5. Implement delegation approval workflow
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: When should an agent delegate vs do the work?
 * A1: Delegate when another agent has better expertise,
 *     when the task is outside the agent's tools, or
 *     when workload balancing is needed.
 *
 * Q2: How do you handle delegation failures?
 * A2: Implement retry with different agents, escalate
 *     to human, or have the original agent attempt
 *     the task with reduced expectations.
 */

/**
 * LEARNING:
 * - Delegation enables specialization
 * - Rules prevent inappropriate delegation
 * - Task matching finds the best agent
 * - Result tracking ensures accountability
 *
 * ONE LINER:
 * "Delegation: Let experts do what they do best."
 */

export { DelegationManager, DelegationTask, DelegationResult };
