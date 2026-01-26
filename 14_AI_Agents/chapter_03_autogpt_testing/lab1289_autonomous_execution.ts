/**
 * Lab 1289: Autonomous Execution for Test Agents
 *
 * CONCEPT:
 * Autonomous execution enables AI agents to run continuously without
 * human intervention, making decisions, handling errors, and adapting
 * to changing conditions in real-time.
 *
 * BULLET POINTS:
 * - Execution loop: Continuous think-act-observe cycle
 * - Self-correction: Detect and recover from errors
 * - Resource management: Monitor and limit resource usage
 * - Checkpointing: Save state for recovery
 * - Termination: Know when to stop
 *
 * EXAMPLES:
 * - Agent that monitors and fixes flaky tests overnight
 * - Agent that generates tests until coverage target is met
 * - Agent that continuously validates production health
 */

// ============================================
// 1. Execution State
// ============================================

interface ExecutionState {
  id: string;
  goal: string;
  status: ExecutionStatus;
  iteration: number;
  startTime: Date;
  lastCheckpoint?: Date;
  actions: ActionRecord[];
  metrics: ExecutionMetrics;
  errors: ErrorRecord[];
}

type ExecutionStatus =
  | 'initializing'
  | 'running'
  | 'paused'
  | 'completed'
  | 'failed'
  | 'terminated';

interface ActionRecord {
  iteration: number;
  action: string;
  input: any;
  output: any;
  duration: number;
  timestamp: Date;
}

interface ExecutionMetrics {
  totalActions: number;
  successfulActions: number;
  failedActions: number;
  totalDuration: number;
  resourceUsage: ResourceUsage;
}

interface ResourceUsage {
  apiCalls: number;
  tokensUsed: number;
  memoryMB: number;
}

interface ErrorRecord {
  iteration: number;
  error: string;
  recoveryAction?: string;
  recovered: boolean;
}

// ============================================
// 2. Execution Limits
// ============================================

interface ExecutionLimits {
  maxIterations: number;
  maxDurationMs: number;
  maxApiCalls: number;
  maxTokens: number;
  maxConsecutiveErrors: number;
}

const DEFAULT_LIMITS: ExecutionLimits = {
  maxIterations: 100,
  maxDurationMs: 30 * 60 * 1000, // 30 minutes
  maxApiCalls: 500,
  maxTokens: 100000,
  maxConsecutiveErrors: 3,
};

// ============================================
// 3. Autonomous Executor
// ============================================

class AutonomousExecutor {
  private state: ExecutionState;
  private limits: ExecutionLimits;
  private consecutiveErrors: number = 0;
  private checkpointInterval: number = 10; // iterations

  constructor(goal: string, limits: Partial<ExecutionLimits> = {}) {
    this.limits = { ...DEFAULT_LIMITS, ...limits };
    this.state = this.initializeState(goal);
  }

  private initializeState(goal: string): ExecutionState {
    return {
      id: `exec-${Date.now()}`,
      goal,
      status: 'initializing',
      iteration: 0,
      startTime: new Date(),
      actions: [],
      metrics: {
        totalActions: 0,
        successfulActions: 0,
        failedActions: 0,
        totalDuration: 0,
        resourceUsage: { apiCalls: 0, tokensUsed: 0, memoryMB: 0 },
      },
      errors: [],
    };
  }

  // Main execution loop
  async run(): Promise<ExecutionState> {
    console.log(`\n🤖 Starting autonomous execution`);
    console.log(`   Goal: ${this.state.goal}`);
    console.log(`   Limits: ${this.limits.maxIterations} iterations, ${this.limits.maxDurationMs / 60000} minutes`);

    this.state.status = 'running';

    while (this.shouldContinue()) {
      this.state.iteration++;

      try {
        // Think: Decide what to do
        const decision = await this.think();

        if (decision.done) {
          this.state.status = 'completed';
          console.log(`\n✅ Goal achieved at iteration ${this.state.iteration}`);
          break;
        }

        // Act: Execute the decision
        const result = await this.act(decision.action, decision.input);

        // Record action
        this.recordAction(decision.action, decision.input, result);

        // Reset error counter on success
        this.consecutiveErrors = 0;

        // Checkpoint periodically
        if (this.state.iteration % this.checkpointInterval === 0) {
          await this.checkpoint();
        }

      } catch (error: any) {
        await this.handleError(error);
      }
    }

    // Final status
    if (this.state.status === 'running') {
      this.state.status = this.determineTerminationReason();
    }

    this.printSummary();
    return this.state;
  }

  // Check if execution should continue
  private shouldContinue(): boolean {
    const elapsed = Date.now() - this.state.startTime.getTime();

    if (this.state.status !== 'running') return false;
    if (this.state.iteration >= this.limits.maxIterations) return false;
    if (elapsed >= this.limits.maxDurationMs) return false;
    if (this.state.metrics.resourceUsage.apiCalls >= this.limits.maxApiCalls) return false;
    if (this.consecutiveErrors >= this.limits.maxConsecutiveErrors) return false;

    return true;
  }

  // Think: Decide next action (mock LLM call)
  private async think(): Promise<{ done: boolean; action: string; input: any }> {
    // Simulate thinking time
    await new Promise(r => setTimeout(r, 100));

    // Mock decision logic
    if (this.state.iteration >= 5) {
      return { done: true, action: 'complete', input: {} };
    }

    const actions = ['analyze', 'generate', 'execute', 'validate'];
    const action = actions[this.state.iteration % actions.length];

    return {
      done: false,
      action,
      input: { target: `step-${this.state.iteration}` },
    };
  }

  // Act: Execute action
  private async act(action: string, input: any): Promise<any> {
    console.log(`   [${this.state.iteration}] ${action}: ${JSON.stringify(input)}`);

    // Simulate action execution
    await new Promise(r => setTimeout(r, 200));

    // Simulate occasional failures
    if (Math.random() < 0.1) {
      throw new Error(`Action ${action} failed randomly`);
    }

    return { success: true, output: `Result of ${action}` };
  }

  // Record action
  private recordAction(action: string, input: any, output: any): void {
    this.state.actions.push({
      iteration: this.state.iteration,
      action,
      input,
      output,
      duration: 200,
      timestamp: new Date(),
    });

    this.state.metrics.totalActions++;
    this.state.metrics.successfulActions++;
    this.state.metrics.resourceUsage.apiCalls++;
  }

  // Handle errors with recovery
  private async handleError(error: Error): Promise<void> {
    console.log(`   ❌ Error: ${error.message}`);

    this.consecutiveErrors++;
    this.state.metrics.failedActions++;

    const errorRecord: ErrorRecord = {
      iteration: this.state.iteration,
      error: error.message,
      recovered: false,
    };

    // Attempt recovery
    if (this.consecutiveErrors < this.limits.maxConsecutiveErrors) {
      const recovered = await this.attemptRecovery(error);
      errorRecord.recovered = recovered;
      errorRecord.recoveryAction = recovered ? 'retry' : 'skip';

      if (recovered) {
        console.log(`   🔄 Recovered from error`);
      }
    }

    this.state.errors.push(errorRecord);
  }

  // Attempt to recover from error
  private async attemptRecovery(error: Error): Promise<boolean> {
    // Simple retry logic
    await new Promise(r => setTimeout(r, 1000));
    return Math.random() > 0.3; // 70% recovery rate
  }

  // Save checkpoint
  private async checkpoint(): Promise<void> {
    this.state.lastCheckpoint = new Date();
    console.log(`   💾 Checkpoint at iteration ${this.state.iteration}`);
    // In production, save state to persistent storage
  }

  // Determine why execution stopped
  private determineTerminationReason(): ExecutionStatus {
    const elapsed = Date.now() - this.state.startTime.getTime();

    if (this.consecutiveErrors >= this.limits.maxConsecutiveErrors) {
      return 'failed';
    }
    if (elapsed >= this.limits.maxDurationMs) {
      return 'terminated';
    }
    if (this.state.iteration >= this.limits.maxIterations) {
      return 'terminated';
    }

    return 'completed';
  }

  // Print execution summary
  private printSummary(): void {
    const elapsed = Date.now() - this.state.startTime.getTime();

    console.log(`\n📊 Execution Summary:`);
    console.log(`   Status: ${this.state.status}`);
    console.log(`   Iterations: ${this.state.iteration}`);
    console.log(`   Duration: ${(elapsed / 1000).toFixed(1)}s`);
    console.log(`   Actions: ${this.state.metrics.successfulActions}/${this.state.metrics.totalActions}`);
    console.log(`   Errors: ${this.state.errors.length}`);
    console.log(`   API Calls: ${this.state.metrics.resourceUsage.apiCalls}`);
  }

  // Pause execution
  pause(): void {
    if (this.state.status === 'running') {
      this.state.status = 'paused';
      console.log('⏸️ Execution paused');
    }
  }

  // Resume execution
  resume(): void {
    if (this.state.status === 'paused') {
      this.state.status = 'running';
      console.log('▶️ Execution resumed');
    }
  }

  // Get current state
  getState(): ExecutionState {
    return { ...this.state };
  }
}

// ============================================
// 4. Example Usage
// ============================================

async function exampleAutonomousExecution() {
  const executor = new AutonomousExecutor(
    'Generate and validate tests for the login feature',
    {
      maxIterations: 10,
      maxDurationMs: 5 * 60 * 1000, // 5 minutes
    }
  );

  const finalState = await executor.run();

  console.log(`\n🏁 Final Status: ${finalState.status}`);
}

/**
 * EXERCISE:
 * 1. Implement persistent checkpointing
 * 2. Add human-in-the-loop approval for critical actions
 * 3. Implement adaptive rate limiting
 * 4. Create execution visualization dashboard
 * 5. Add rollback capability for failed actions
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you prevent runaway autonomous execution?
 * A1: Set hard limits on iterations, time, and resources.
 *     Track consecutive errors. Implement circuit breakers.
 *     Require human approval for destructive actions.
 *
 * Q2: How do you handle partial failures?
 * A2: Use checkpointing to save progress. Implement retry
 *     with exponential backoff. Allow skipping non-critical
 *     steps. Provide detailed error reports for manual review.
 */

/**
 * LEARNING:
 * - Autonomous execution needs strict limits
 * - Error recovery enables resilience
 * - Checkpointing allows resumption
 * - Metrics track resource usage
 *
 * ONE LINER:
 * "Autonomous execution: Let the agent work while you sleep."
 */

export { AutonomousExecutor, ExecutionState, ExecutionLimits };
