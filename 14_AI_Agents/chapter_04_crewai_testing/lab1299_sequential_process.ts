/**
 * Lab 1299: Sequential Process in CrewAI
 *
 * CONCEPT:
 * Sequential process executes tasks one after another, where each
 * task's output becomes the next task's input. This is ideal for
 * workflows with clear dependencies like: analyze -> design -> implement.
 *
 * BULLET POINTS:
 * - Linear execution: Task A -> Task B -> Task C
 * - Output chaining: Previous output feeds next input
 * - Clear dependencies: Each step builds on previous
 * - Predictable flow: Easy to debug and trace
 * - Error handling: Stop or continue on failure
 *
 * EXAMPLES:
 * - Analyze page -> Design tests -> Write tests -> Review tests
 * - Read requirements -> Generate scenarios -> Implement tests
 */

// ============================================
// 1. Sequential Process Types
// ============================================

interface SequentialTask {
  id: string;
  name: string;
  description: string;
  agent: string;
  expectedOutput: string;
  context?: string[];  // IDs of tasks whose output to include
}

interface TaskResult {
  taskId: string;
  agent: string;
  output: any;
  duration: number;
  success: boolean;
  error?: string;
}

interface ProcessResult {
  success: boolean;
  tasks: TaskResult[];
  totalDuration: number;
  finalOutput: any;
}

// ============================================
// 2. Sequential Process Executor
// ============================================

class SequentialProcess {
  private tasks: SequentialTask[] = [];
  private agents: Map<string, MockAgent> = new Map();
  private results: TaskResult[] = [];

  constructor(private name: string) {
    console.log(`📋 Created sequential process: ${name}`);
  }

  // Add task to sequence
  addTask(task: SequentialTask): this {
    this.tasks.push(task);
    console.log(`  + Task ${this.tasks.length}: ${task.name} (${task.agent})`);
    return this;
  }

  // Register agent
  registerAgent(agent: MockAgent): this {
    this.agents.set(agent.name, agent);
    return this;
  }

  // Execute the process
  async execute(): Promise<ProcessResult> {
    console.log(`\n🚀 Starting sequential process: ${this.name}`);
    console.log('='.repeat(50));

    const startTime = Date.now();
    this.results = [];
    let previousOutput: any = null;

    for (let i = 0; i < this.tasks.length; i++) {
      const task = this.tasks[i];
      console.log(`\n📌 Task ${i + 1}/${this.tasks.length}: ${task.name}`);

      const agent = this.agents.get(task.agent);
      if (!agent) {
        console.log(`❌ Agent not found: ${task.agent}`);
        return this.createFailureResult(`Agent not found: ${task.agent}`);
      }

      // Build context from previous tasks
      const context = this.buildContext(task, previousOutput);

      // Execute task
      const taskStart = Date.now();
      try {
        const output = await agent.execute(task, context);
        const duration = Date.now() - taskStart;

        const result: TaskResult = {
          taskId: task.id,
          agent: task.agent,
          output,
          duration,
          success: true,
        };

        this.results.push(result);
        previousOutput = output;

        console.log(`✅ Completed in ${duration}ms`);
        console.log(`   Output: ${JSON.stringify(output).substring(0, 100)}...`);

      } catch (error: any) {
        const duration = Date.now() - taskStart;
        const result: TaskResult = {
          taskId: task.id,
          agent: task.agent,
          output: null,
          duration,
          success: false,
          error: error.message,
        };

        this.results.push(result);
        console.log(`❌ Failed: ${error.message}`);

        return this.createFailureResult(error.message);
      }
    }

    const totalDuration = Date.now() - startTime;

    console.log('\n' + '='.repeat(50));
    console.log(`✅ Process completed in ${totalDuration}ms`);

    return {
      success: true,
      tasks: this.results,
      totalDuration,
      finalOutput: previousOutput,
    };
  }

  // Build context for task
  private buildContext(task: SequentialTask, previousOutput: any): any {
    const context: any = {
      previousOutput,
    };

    // Include specific task outputs if requested
    if (task.context) {
      task.context.forEach(taskId => {
        const result = this.results.find(r => r.taskId === taskId);
        if (result) {
          context[taskId] = result.output;
        }
      });
    }

    return context;
  }

  // Create failure result
  private createFailureResult(error: string): ProcessResult {
    return {
      success: false,
      tasks: this.results,
      totalDuration: 0,
      finalOutput: { error },
    };
  }
}

// ============================================
// 3. Mock Agent for Testing
// ============================================

class MockAgent {
  constructor(
    public name: string,
    public role: string,
    private handler: (task: SequentialTask, context: any) => Promise<any>
  ) {}

  async execute(task: SequentialTask, context: any): Promise<any> {
    return this.handler(task, context);
  }
}

// ============================================
// 4. Example Usage
// ============================================

async function exampleSequentialProcess() {
  const process = new SequentialProcess('Test Generation Pipeline');

  // Register agents
  process.registerAgent(new MockAgent(
    'architect',
    'TestArchitect',
    async (task, context) => {
      // Simulate analysis
      await new Promise(r => setTimeout(r, 100));
      return {
        scenarios: [
          'Login with valid credentials',
          'Login with invalid password',
          'Login with empty fields',
        ],
      };
    }
  ));

  process.registerAgent(new MockAgent(
    'writer',
    'TestWriter',
    async (task, context) => {
      // Use previous output
      const scenarios = context.previousOutput?.scenarios || [];
      await new Promise(r => setTimeout(r, 150));
      return {
        tests: scenarios.map((s: string) => ({
          name: s,
          code: `test('${s}', async ({ page }) => { /* ... */ });`,
        })),
      };
    }
  ));

  process.registerAgent(new MockAgent(
    'reviewer',
    'TestReviewer',
    async (task, context) => {
      const tests = context.previousOutput?.tests || [];
      await new Promise(r => setTimeout(r, 100));
      return {
        approved: true,
        feedback: tests.map((t: any) => ({
          test: t.name,
          status: 'approved',
          suggestions: [],
        })),
      };
    }
  ));

  // Define tasks
  process
    .addTask({
      id: 'analyze',
      name: 'Analyze Login Page',
      description: 'Identify test scenarios for the login page',
      agent: 'architect',
      expectedOutput: 'List of test scenarios',
    })
    .addTask({
      id: 'write',
      name: 'Write Test Cases',
      description: 'Implement Playwright tests for each scenario',
      agent: 'writer',
      expectedOutput: 'Playwright test code',
      context: ['analyze'],
    })
    .addTask({
      id: 'review',
      name: 'Review Tests',
      description: 'Review tests for quality and completeness',
      agent: 'reviewer',
      expectedOutput: 'Review feedback',
      context: ['write'],
    });

  // Execute
  const result = await process.execute();

  console.log('\n📊 Final Result:');
  console.log(JSON.stringify(result.finalOutput, null, 2));
}

/**
 * EXERCISE:
 * 1. Add retry logic for failed tasks
 * 2. Implement checkpointing for long processes
 * 3. Add parallel branches within sequence
 * 4. Create process templates
 * 5. Add progress callbacks
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: When should you use sequential vs parallel process?
 * A1: Use sequential when tasks have dependencies and
 *     each step needs the previous output. Use parallel
 *     when tasks are independent.
 *
 * Q2: How do you handle failures in sequential process?
 * A2: Options include: stop immediately, retry the failed
 *     task, skip and continue, or rollback previous tasks.
 */

/**
 * LEARNING:
 * - Sequential process ensures ordered execution
 * - Output chaining passes data between tasks
 * - Clear dependencies make debugging easier
 * - Error handling determines process resilience
 *
 * ONE LINER:
 * "Sequential process: One step at a time, building on success."
 */

export { SequentialProcess, SequentialTask };
