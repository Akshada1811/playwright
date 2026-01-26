/**
 * Lab 1354: Multi-Agent Orchestration
 *
 * CONCEPT:
 * Orchestration coordinates multiple agents to execute complex
 * testing workflows. The orchestrator manages agent lifecycle,
 * workflow execution, and ensures overall system goals are met.
 *
 * BULLET POINTS:
 * - Workflow definition and execution
 * - Agent lifecycle management
 * - Dependency handling
 * - Parallel and sequential execution
 * - Error recovery and compensation
 *
 * EXAMPLES:
 * - Orchestrate E2E test pipeline
 * - Coordinate multi-stage testing
 * - Manage test environment setup
 */

// ============================================
// 1. Workflow Types
// ============================================

interface Workflow {
  id: string;
  name: string;
  steps: WorkflowStep[];
  status: WorkflowStatus;
  startedAt?: Date;
  completedAt?: Date;
  context: WorkflowContext;
}

interface WorkflowStep {
  id: string;
  name: string;
  type: StepType;
  agentType: string;
  config: Record<string, any>;
  dependencies: string[];
  timeout: number;
  retries: number;
  status: StepStatus;
  result?: StepResult;
}

type StepType = 'task' | 'parallel' | 'conditional' | 'loop' | 'wait';
type WorkflowStatus = 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
type StepStatus = 'pending' | 'running' | 'completed' | 'failed' | 'skipped';

interface StepResult {
  success: boolean;
  output: any;
  duration: number;
  error?: string;
}

interface WorkflowContext {
  variables: Record<string, any>;
  outputs: Record<string, any>;
  errors: string[];
}

// ============================================
// 2. Agent Pool
// ============================================

interface OrchestratedAgent {
  id: string;
  type: string;
  status: 'idle' | 'busy' | 'error' | 'offline';
  capabilities: string[];
  currentStep?: string;
  metrics: AgentMetrics;
}

interface AgentMetrics {
  tasksCompleted: number;
  tasksFailed: number;
  averageDuration: number;
  uptime: number;
}

class AgentPool {
  private agents: Map<string, OrchestratedAgent> = new Map();

  register(agent: OrchestratedAgent): void {
    this.agents.set(agent.id, agent);
    console.log(`Agent ${agent.id} registered (type: ${agent.type})`);
  }

  unregister(agentId: string): void {
    this.agents.delete(agentId);
  }

  getAvailable(agentType: string): OrchestratedAgent | null {
    for (const agent of this.agents.values()) {
      if (agent.type === agentType && agent.status === 'idle') {
        return agent;
      }
    }
    return null;
  }

  getAll(): OrchestratedAgent[] {
    return Array.from(this.agents.values());
  }

  getByType(agentType: string): OrchestratedAgent[] {
    return Array.from(this.agents.values()).filter(a => a.type === agentType);
  }

  updateStatus(agentId: string, status: OrchestratedAgent['status']): void {
    const agent = this.agents.get(agentId);
    if (agent) {
      agent.status = status;
    }
  }

  assignStep(agentId: string, stepId: string): void {
    const agent = this.agents.get(agentId);
    if (agent) {
      agent.status = 'busy';
      agent.currentStep = stepId;
    }
  }

  releaseAgent(agentId: string): void {
    const agent = this.agents.get(agentId);
    if (agent) {
      agent.status = 'idle';
      agent.currentStep = undefined;
    }
  }
}

// ============================================
// 3. Workflow Engine
// ============================================

class WorkflowEngine {
  private workflows: Map<string, Workflow> = new Map();
  private agentPool: AgentPool;
  private stepExecutors: Map<StepType, StepExecutor> = new Map();

  constructor(agentPool: AgentPool) {
    this.agentPool = agentPool;
    this.registerDefaultExecutors();
  }

  private registerDefaultExecutors(): void {
    this.stepExecutors.set('task', new TaskStepExecutor(this.agentPool));
    this.stepExecutors.set('parallel', new ParallelStepExecutor(this));
    this.stepExecutors.set('conditional', new ConditionalStepExecutor(this));
    this.stepExecutors.set('wait', new WaitStepExecutor());
  }

  createWorkflow(name: string, steps: WorkflowStep[]): Workflow {
    const workflow: Workflow = {
      id: `WF-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      name,
      steps,
      status: 'pending',
      context: { variables: {}, outputs: {}, errors: [] },
    };

    this.workflows.set(workflow.id, workflow);
    return workflow;
  }

  async executeWorkflow(workflowId: string): Promise<WorkflowResult> {
    const workflow = this.workflows.get(workflowId);
    if (!workflow) {
      throw new Error(`Workflow ${workflowId} not found`);
    }

    workflow.status = 'running';
    workflow.startedAt = new Date();

    console.log(`\n🚀 Starting workflow: ${workflow.name}`);

    try {
      // Execute steps in dependency order
      const executed = new Set<string>();

      while (executed.size < workflow.steps.length) {
        const readySteps = workflow.steps.filter(step =>
          step.status === 'pending' &&
          step.dependencies.every(dep => executed.has(dep))
        );

        if (readySteps.length === 0) {
          // Check for failed dependencies
          const pendingSteps = workflow.steps.filter(s => s.status === 'pending');
          if (pendingSteps.length > 0) {
            throw new Error('Workflow blocked - unresolved dependencies');
          }
          break;
        }

        // Execute ready steps (could be parallel)
        await Promise.all(readySteps.map(step => this.executeStep(workflow, step)));

        for (const step of readySteps) {
          executed.add(step.id);
        }
      }

      workflow.status = 'completed';
      workflow.completedAt = new Date();

      return {
        workflowId,
        success: true,
        duration: workflow.completedAt.getTime() - workflow.startedAt.getTime(),
        outputs: workflow.context.outputs,
      };
    } catch (error) {
      workflow.status = 'failed';
      workflow.completedAt = new Date();
      workflow.context.errors.push((error as Error).message);

      return {
        workflowId,
        success: false,
        duration: workflow.completedAt.getTime() - workflow.startedAt.getTime(),
        error: (error as Error).message,
      };
    }
  }

  private async executeStep(workflow: Workflow, step: WorkflowStep): Promise<void> {
    console.log(`  ▶ Executing step: ${step.name}`);
    step.status = 'running';

    const executor = this.stepExecutors.get(step.type);
    if (!executor) {
      throw new Error(`No executor for step type: ${step.type}`);
    }

    let attempts = 0;
    let lastError: Error | null = null;

    while (attempts <= step.retries) {
      try {
        const result = await this.executeWithTimeout(
          executor.execute(step, workflow.context),
          step.timeout
        );

        step.status = 'completed';
        step.result = result;
        workflow.context.outputs[step.id] = result.output;

        console.log(`  ✓ Step completed: ${step.name}`);
        return;
      } catch (error) {
        lastError = error as Error;
        attempts++;
        if (attempts <= step.retries) {
          console.log(`  ⟳ Retrying step: ${step.name} (attempt ${attempts + 1})`);
        }
      }
    }

    step.status = 'failed';
    step.result = {
      success: false,
      output: null,
      duration: 0,
      error: lastError?.message,
    };

    throw lastError;
  }

  private async executeWithTimeout<T>(promise: Promise<T>, timeout: number): Promise<T> {
    return Promise.race([
      promise,
      new Promise<T>((_, reject) =>
        setTimeout(() => reject(new Error('Step timeout')), timeout)
      ),
    ]);
  }

  getWorkflow(workflowId: string): Workflow | null {
    return this.workflows.get(workflowId) || null;
  }

  cancelWorkflow(workflowId: string): void {
    const workflow = this.workflows.get(workflowId);
    if (workflow && workflow.status === 'running') {
      workflow.status = 'cancelled';
      workflow.completedAt = new Date();
    }
  }
}

interface WorkflowResult {
  workflowId: string;
  success: boolean;
  duration: number;
  outputs?: Record<string, any>;
  error?: string;
}

// ============================================
// 4. Step Executors
// ============================================

interface StepExecutor {
  execute(step: WorkflowStep, context: WorkflowContext): Promise<StepResult>;
}

class TaskStepExecutor implements StepExecutor {
  constructor(private agentPool: AgentPool) {}

  async execute(step: WorkflowStep, context: WorkflowContext): Promise<StepResult> {
    const startTime = Date.now();

    // Get available agent
    const agent = this.agentPool.getAvailable(step.agentType);
    if (!agent) {
      throw new Error(`No available agent of type: ${step.agentType}`);
    }

    this.agentPool.assignStep(agent.id, step.id);

    try {
      // Simulate task execution
      const output = await this.runTask(step, context, agent);

      return {
        success: true,
        output,
        duration: Date.now() - startTime,
      };
    } finally {
      this.agentPool.releaseAgent(agent.id);
    }
  }

  private async runTask(step: WorkflowStep, context: WorkflowContext, agent: OrchestratedAgent): Promise<any> {
    // Simulate task execution
    await new Promise(resolve => setTimeout(resolve, 100));

    return {
      stepId: step.id,
      agentId: agent.id,
      config: step.config,
      timestamp: new Date(),
    };
  }
}

class ParallelStepExecutor implements StepExecutor {
  constructor(private engine: WorkflowEngine) {}

  async execute(step: WorkflowStep, context: WorkflowContext): Promise<StepResult> {
    const startTime = Date.now();
    const subSteps = step.config.steps as WorkflowStep[];

    const results = await Promise.all(
      subSteps.map(subStep => this.engine['executeStep']({ context } as Workflow, subStep))
    );

    return {
      success: true,
      output: { parallelResults: results },
      duration: Date.now() - startTime,
    };
  }
}

class ConditionalStepExecutor implements StepExecutor {
  constructor(private engine: WorkflowEngine) {}

  async execute(step: WorkflowStep, context: WorkflowContext): Promise<StepResult> {
    const startTime = Date.now();
    const condition = step.config.condition as string;

    // Evaluate condition
    const shouldExecute = this.evaluateCondition(condition, context);

    if (shouldExecute) {
      const thenStep = step.config.then as WorkflowStep;
      await this.engine['executeStep']({ context } as Workflow, thenStep);
    } else if (step.config.else) {
      const elseStep = step.config.else as WorkflowStep;
      await this.engine['executeStep']({ context } as Workflow, elseStep);
    }

    return {
      success: true,
      output: { conditionMet: shouldExecute },
      duration: Date.now() - startTime,
    };
  }

  private evaluateCondition(condition: string, context: WorkflowContext): boolean {
    // Simple condition evaluation
    if (condition.includes('==')) {
      const [left, right] = condition.split('==').map(s => s.trim());
      const leftValue = context.variables[left] || context.outputs[left];
      return leftValue === right;
    }
    return Boolean(context.variables[condition] || context.outputs[condition]);
  }
}

class WaitStepExecutor implements StepExecutor {
  async execute(step: WorkflowStep, _context: WorkflowContext): Promise<StepResult> {
    const duration = step.config.duration as number;
    await new Promise(resolve => setTimeout(resolve, duration));

    return {
      success: true,
      output: { waited: duration },
      duration,
    };
  }
}

// ============================================
// 5. Example Usage
// ============================================

async function exampleOrchestration() {
  console.log('='.repeat(50));
  console.log('🎭 MULTI-AGENT ORCHESTRATION');
  console.log('='.repeat(50));

  // Create agent pool
  const agentPool = new AgentPool();

  agentPool.register({
    id: 'setup-agent-1',
    type: 'setup',
    status: 'idle',
    capabilities: ['environment', 'database'],
    metrics: { tasksCompleted: 0, tasksFailed: 0, averageDuration: 0, uptime: 100 },
  });

  agentPool.register({
    id: 'test-agent-1',
    type: 'test',
    status: 'idle',
    capabilities: ['e2e', 'api'],
    metrics: { tasksCompleted: 0, tasksFailed: 0, averageDuration: 0, uptime: 100 },
  });

  agentPool.register({
    id: 'report-agent-1',
    type: 'report',
    status: 'idle',
    capabilities: ['html', 'json'],
    metrics: { tasksCompleted: 0, tasksFailed: 0, averageDuration: 0, uptime: 100 },
  });

  // Create workflow engine
  const engine = new WorkflowEngine(agentPool);

  // Define workflow
  const workflow = engine.createWorkflow('E2E Test Pipeline', [
    {
      id: 'setup',
      name: 'Setup Environment',
      type: 'task',
      agentType: 'setup',
      config: { environment: 'staging' },
      dependencies: [],
      timeout: 30000,
      retries: 2,
      status: 'pending',
    },
    {
      id: 'run-tests',
      name: 'Run E2E Tests',
      type: 'task',
      agentType: 'test',
      config: { suite: 'smoke' },
      dependencies: ['setup'],
      timeout: 60000,
      retries: 1,
      status: 'pending',
    },
    {
      id: 'generate-report',
      name: 'Generate Report',
      type: 'task',
      agentType: 'report',
      config: { format: 'html' },
      dependencies: ['run-tests'],
      timeout: 10000,
      retries: 0,
      status: 'pending',
    },
  ]);

  // Execute workflow
  const result = await engine.executeWorkflow(workflow.id);

  console.log('\n📊 Workflow Result:');
  console.log(`   Success: ${result.success}`);
  console.log(`   Duration: ${result.duration}ms`);

  if (result.outputs) {
    console.log('   Outputs:', Object.keys(result.outputs));
  }
}

/**
 * EXERCISE:
 * 1. Add workflow persistence
 * 2. Implement compensation (rollback)
 * 3. Create workflow templates
 * 4. Add event-driven triggers
 * 5. Implement workflow versioning
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you handle long-running workflows?
 * A1: Use checkpointing to save state, implement
 *     resumable workflows, and use async execution
 *     with status polling.
 *
 * Q2: How do you handle partial failures?
 * A2: Implement compensation actions for rollback,
 *     use saga pattern for distributed transactions,
 *     and support manual intervention points.
 */

/**
 * LEARNING:
 * - Workflows define complex test pipelines
 * - Agent pools manage resources
 * - Dependency ordering ensures correctness
 * - Retries and timeouts add resilience
 *
 * ONE LINER:
 * "Orchestration: Conducting the symphony of agents."
 */

export { WorkflowEngine, AgentPool, Workflow, WorkflowStep };
