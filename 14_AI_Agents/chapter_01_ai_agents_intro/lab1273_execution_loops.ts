/**
 * Lab 1273: AI Agent Execution Loops
 *
 * CONCEPT:
 * Execution loops are the core runtime of AI agents. They manage
 * the cycle of receiving input, processing, taking action, and
 * observing results until a goal is achieved or limits are reached.
 *
 * BULLET POINTS:
 * - Basic loop: Input -> Process -> Action -> Observe
 * - Termination conditions: Goal achieved, max iterations, timeout
 * - State management: Track progress and context
 * - Feedback integration: Learn from observations
 * - Concurrency: Handle parallel actions
 *
 * EXAMPLES:
 * - Test execution agent loop
 * - Self-healing test loop
 * - Exploratory testing loop
 */

// ============================================
// 1. Execution Loop Types
// ============================================

interface ExecutionState {
  iteration: number;
  startTime: Date;
  goal: string;
  context: Record<string, any>;
  history: ExecutionStep[];
  status: 'running' | 'completed' | 'failed' | 'timeout';
}

interface ExecutionStep {
  iteration: number;
  thought: string;
  action: Action;
  observation: Observation;
  timestamp: Date;
}

interface Action {
  type: string;
  params: Record<string, any>;
}

interface Observation {
  success: boolean;
  result: any;
  error?: string;
}

interface LoopConfig {
  maxIterations: number;
  timeoutMs: number;
  onStep?: (step: ExecutionStep) => void;
  onComplete?: (state: ExecutionState) => void;
}

// ============================================
// 2. Basic Execution Loop
// ============================================

class BasicExecutionLoop {
  private config: LoopConfig;

  constructor(config: Partial<LoopConfig> = {}) {
    this.config = {
      maxIterations: 10,
      timeoutMs: 60000,
      ...config,
    };
  }

  async run(goal: string, tools: ToolExecutor): Promise<ExecutionState> {
    const state: ExecutionState = {
      iteration: 0,
      startTime: new Date(),
      goal,
      context: {},
      history: [],
      status: 'running',
    };

    console.log(`🚀 Starting execution loop for: ${goal}`);

    while (this.shouldContinue(state)) {
      state.iteration++;
      console.log(`\n📍 Iteration ${state.iteration}`);

      try {
        // Step 1: Think - Decide what to do
        const thought = await this.think(state);
        console.log(`   💭 Thought: ${thought}`);

        // Step 2: Act - Execute action
        const action = await this.selectAction(thought, state);
        console.log(`   🎯 Action: ${action.type}`);

        // Step 3: Execute - Run the action
        const observation = await tools.execute(action);
        console.log(`   👁️ Observation: ${observation.success ? 'Success' : 'Failed'}`);

        // Step 4: Record - Save step to history
        const step: ExecutionStep = {
          iteration: state.iteration,
          thought,
          action,
          observation,
          timestamp: new Date(),
        };
        state.history.push(step);

        // Callback
        this.config.onStep?.(step);

        // Step 5: Check - Is goal achieved?
        if (this.isGoalAchieved(state, observation)) {
          state.status = 'completed';
          console.log(`\n✅ Goal achieved in ${state.iteration} iterations`);
          break;
        }

        // Update context based on observation
        this.updateContext(state, observation);

      } catch (error: any) {
        console.log(`   ❌ Error: ${error.message}`);
        state.status = 'failed';
        break;
      }
    }

    // Check termination reason
    if (state.status === 'running') {
      if (state.iteration >= this.config.maxIterations) {
        state.status = 'failed';
        console.log(`\n⚠️ Max iterations reached`);
      } else if (this.isTimeout(state)) {
        state.status = 'timeout';
        console.log(`\n⏰ Timeout reached`);
      }
    }

    this.config.onComplete?.(state);
    return state;
  }

  private shouldContinue(state: ExecutionState): boolean {
    return (
      state.status === 'running' &&
      state.iteration < this.config.maxIterations &&
      !this.isTimeout(state)
    );
  }

  private isTimeout(state: ExecutionState): boolean {
    return Date.now() - state.startTime.getTime() > this.config.timeoutMs;
  }

  private async think(state: ExecutionState): Promise<string> {
    // Analyze current state and decide next action
    if (state.history.length === 0) {
      return `Starting fresh. Goal: ${state.goal}. Need to take first action.`;
    }

    const lastStep = state.history[state.history.length - 1];
    if (lastStep.observation.success) {
      return `Last action succeeded. Continuing toward goal.`;
    } else {
      return `Last action failed: ${lastStep.observation.error}. Need to try alternative.`;
    }
  }

  private async selectAction(thought: string, state: ExecutionState): Promise<Action> {
    // Select action based on thought and state
    // In real implementation, would use LLM

    if (state.iteration === 1) {
      return { type: 'navigate', params: { url: '/test' } };
    }

    return { type: 'verify', params: { selector: '.result' } };
  }

  private isGoalAchieved(state: ExecutionState, observation: Observation): boolean {
    // Check if goal is achieved based on observation
    return observation.result?.goalAchieved === true;
  }

  private updateContext(state: ExecutionState, observation: Observation): void {
    // Update context with new information
    if (observation.result) {
      state.context = { ...state.context, ...observation.result };
    }
  }
}

// ============================================
// 3. Tool Executor Interface
// ============================================

interface ToolExecutor {
  execute(action: Action): Promise<Observation>;
}

class PlaywrightToolExecutor implements ToolExecutor {
  private page: any; // Would be Playwright Page

  constructor(page: any) {
    this.page = page;
  }

  async execute(action: Action): Promise<Observation> {
    try {
      let result: any;

      switch (action.type) {
        case 'navigate':
          await this.page.goto(action.params.url);
          result = { url: action.params.url };
          break;

        case 'click':
          await this.page.locator(action.params.selector).click();
          result = { clicked: action.params.selector };
          break;

        case 'fill':
          await this.page.locator(action.params.selector).fill(action.params.value);
          result = { filled: action.params.selector };
          break;

        case 'verify':
          const visible = await this.page.locator(action.params.selector).isVisible();
          result = { visible, goalAchieved: visible };
          break;

        default:
          throw new Error(`Unknown action type: ${action.type}`);
      }

      return { success: true, result };
    } catch (error: any) {
      return { success: false, result: null, error: error.message };
    }
  }
}

// ============================================
// 4. Adaptive Execution Loop
// ============================================

class AdaptiveExecutionLoop extends BasicExecutionLoop {
  private learningRate = 0.1;
  private actionScores: Map<string, number> = new Map();

  async run(goal: string, tools: ToolExecutor): Promise<ExecutionState> {
    // Run with adaptive action selection
    return super.run(goal, {
      execute: async (action: Action) => {
        const observation = await tools.execute(action);

        // Update action scores based on success
        this.updateActionScore(action.type, observation.success);

        return observation;
      },
    });
  }

  private updateActionScore(actionType: string, success: boolean): void {
    const currentScore = this.actionScores.get(actionType) || 0.5;
    const reward = success ? 1 : 0;
    const newScore = currentScore + this.learningRate * (reward - currentScore);
    this.actionScores.set(actionType, newScore);
  }

  // Override to use learned scores
  protected selectActionWithScores(availableActions: string[]): string {
    let bestAction = availableActions[0];
    let bestScore = -1;

    for (const action of availableActions) {
      const score = this.actionScores.get(action) || 0.5;
      if (score > bestScore) {
        bestScore = score;
        bestAction = action;
      }
    }

    return bestAction;
  }
}

// ============================================
// 5. Parallel Execution Loop
// ============================================

class ParallelExecutionLoop {
  private maxConcurrency = 3;

  async runParallel(
    goals: string[],
    toolFactory: () => ToolExecutor
  ): Promise<ExecutionState[]> {
    const results: ExecutionState[] = [];
    const running: Promise<ExecutionState>[] = [];

    for (const goal of goals) {
      if (running.length >= this.maxConcurrency) {
        // Wait for one to complete
        const completed = await Promise.race(running);
        results.push(completed);
        running.splice(running.indexOf(Promise.resolve(completed)), 1);
      }

      // Start new execution
      const loop = new BasicExecutionLoop();
      const promise = loop.run(goal, toolFactory());
      running.push(promise);
    }

    // Wait for remaining
    const remaining = await Promise.all(running);
    results.push(...remaining);

    return results;
  }
}

// ============================================
// 6. Example Usage
// ============================================

async function exampleExecutionLoops() {
  console.log('='.repeat(50));
  console.log('🔄 AI AGENT EXECUTION LOOPS');
  console.log('='.repeat(50));

  // Mock tool executor
  const mockTools: ToolExecutor = {
    execute: async (action: Action): Promise<Observation> => {
      console.log(`      Executing: ${action.type}`);
      await new Promise(r => setTimeout(r, 100)); // Simulate delay

      if (action.type === 'verify') {
        return { success: true, result: { goalAchieved: true } };
      }
      return { success: true, result: { action: action.type } };
    },
  };

  const loop = new BasicExecutionLoop({
    maxIterations: 5,
    timeoutMs: 30000,
    onStep: (step) => {
      console.log(`      [Callback] Step ${step.iteration} recorded`);
    },
  });

  const state = await loop.run('Verify login page loads correctly', mockTools);

  console.log('\n📊 Final State:');
  console.log(`   Status: ${state.status}`);
  console.log(`   Iterations: ${state.iteration}`);
  console.log(`   Steps: ${state.history.length}`);
}

/**
 * EXERCISE:
 * 1. Implement checkpointing for long-running loops
 * 2. Add loop visualization/debugging
 * 3. Implement loop composition (nested loops)
 * 4. Add resource management (cleanup on exit)
 * 5. Implement loop metrics collection
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you prevent infinite loops?
 * A1: Use max iterations, timeouts, and detect
 *     repeated states. Also implement circuit breakers
 *     for repeated failures.
 *
 * Q2: How do you handle async actions in loops?
 * A2: Use async/await, implement proper error handling,
 *     and consider timeouts for individual actions.
 */

/**
 * LEARNING:
 * - Execution loops are the agent's runtime
 * - Termination conditions prevent runaway execution
 * - State management enables learning and recovery
 * - Feedback integration improves performance
 *
 * ONE LINER:
 * "Execution loops: The heartbeat of AI agents."
 */

export { BasicExecutionLoop, AdaptiveExecutionLoop, ParallelExecutionLoop };
