/**
 * Lab 1288: Task Decomposition for Autonomous Agents
 *
 * CONCEPT:
 * Task decomposition breaks complex goals into smaller, manageable subtasks.
 * For test automation agents, this means converting "test the checkout flow"
 * into specific, actionable steps the agent can execute.
 *
 * BULLET POINTS:
 * - Hierarchical decomposition: Break tasks into tree structure
 * - Dependency tracking: Identify task prerequisites
 * - Parallelization: Find tasks that can run concurrently
 * - Estimation: Predict time/resources for each subtask
 * - Validation: Ensure decomposition is complete and correct
 *
 * EXAMPLES:
 * - "Test login" → [Navigate, Enter credentials, Click submit, Verify]
 * - "Generate API tests" → [Analyze spec, Identify endpoints, Write tests]
 */

// ============================================
// 1. Task Types
// ============================================

interface Task {
  id: string;
  name: string;
  description: string;
  type: TaskType;
  status: TaskStatus;
  dependencies: string[];
  subtasks: Task[];
  estimatedDuration: number;
  actualDuration?: number;
  result?: any;
}

type TaskType =
  | 'analysis'
  | 'generation'
  | 'execution'
  | 'validation'
  | 'reporting'
  | 'composite';

type TaskStatus =
  | 'pending'
  | 'ready'
  | 'in_progress'
  | 'completed'
  | 'failed'
  | 'blocked';

// ============================================
// 2. Task Decomposer
// ============================================

class TaskDecomposer {
  private templates: Map<string, DecompositionTemplate> = new Map();

  constructor() {
    this.registerDefaultTemplates();
  }

  // Register decomposition templates
  private registerDefaultTemplates(): void {
    // Test generation template
    this.templates.set('test_generation', {
      pattern: /generate.*test/i,
      decompose: (task) => [
        this.createSubtask(task, 'Analyze target', 'analysis', 5),
        this.createSubtask(task, 'Identify test scenarios', 'analysis', 10),
        this.createSubtask(task, 'Generate test code', 'generation', 15),
        this.createSubtask(task, 'Validate tests compile', 'validation', 5),
        this.createSubtask(task, 'Run generated tests', 'execution', 10),
      ],
    });

    // Test execution template
    this.templates.set('test_execution', {
      pattern: /run.*test|execute.*test/i,
      decompose: (task) => [
        this.createSubtask(task, 'Setup test environment', 'execution', 5),
        this.createSubtask(task, 'Run tests', 'execution', 20),
        this.createSubtask(task, 'Collect results', 'reporting', 5),
        this.createSubtask(task, 'Generate report', 'reporting', 5),
      ],
    });

    // Bug investigation template
    this.templates.set('bug_investigation', {
      pattern: /investigate|debug|analyze.*failure/i,
      decompose: (task) => [
        this.createSubtask(task, 'Reproduce the issue', 'execution', 10),
        this.createSubtask(task, 'Analyze logs and traces', 'analysis', 15),
        this.createSubtask(task, 'Identify root cause', 'analysis', 20),
        this.createSubtask(task, 'Suggest fix', 'generation', 10),
      ],
    });

    // E2E test template
    this.templates.set('e2e_test', {
      pattern: /e2e|end.to.end|user.journey/i,
      decompose: (task) => [
        this.createSubtask(task, 'Map user journey', 'analysis', 10),
        this.createSubtask(task, 'Identify page objects needed', 'analysis', 5),
        this.createSubtask(task, 'Create page objects', 'generation', 15),
        this.createSubtask(task, 'Write test steps', 'generation', 15),
        this.createSubtask(task, 'Add assertions', 'generation', 10),
        this.createSubtask(task, 'Run and validate', 'execution', 10),
      ],
    });
  }

  // Decompose a task
  decompose(task: Task): Task {
    // Find matching template
    for (const [name, template] of this.templates) {
      if (template.pattern.test(task.description)) {
        console.log(`📋 Using template: ${name}`);
        task.subtasks = template.decompose(task);
        task.type = 'composite';
        this.setDependencies(task.subtasks);
        return task;
      }
    }

    // No template found - return as atomic task
    console.log('📋 No template found - treating as atomic task');
    return task;
  }

  // Create a subtask
  private createSubtask(
    parent: Task,
    name: string,
    type: TaskType,
    estimatedMinutes: number
  ): Task {
    return {
      id: `${parent.id}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name,
      description: `${name} for: ${parent.description}`,
      type,
      status: 'pending',
      dependencies: [],
      subtasks: [],
      estimatedDuration: estimatedMinutes * 60 * 1000,
    };
  }

  // Set sequential dependencies
  private setDependencies(tasks: Task[]): void {
    for (let i = 1; i < tasks.length; i++) {
      tasks[i].dependencies.push(tasks[i - 1].id);
    }
  }

  // Register custom template
  registerTemplate(name: string, template: DecompositionTemplate): void {
    this.templates.set(name, template);
  }
}

interface DecompositionTemplate {
  pattern: RegExp;
  decompose: (task: Task) => Task[];
}

// ============================================
// 3. Task Scheduler
// ============================================

class TaskScheduler {
  // Get tasks ready to execute (all dependencies met)
  getReadyTasks(tasks: Task[]): Task[] {
    const completedIds = new Set(
      tasks.filter(t => t.status === 'completed').map(t => t.id)
    );

    return tasks.filter(task => {
      if (task.status !== 'pending') return false;
      return task.dependencies.every(depId => completedIds.has(depId));
    });
  }

  // Get parallelizable tasks
  getParallelTasks(tasks: Task[]): Task[][] {
    const levels: Task[][] = [];
    const remaining = [...tasks];
    const completed = new Set<string>();

    while (remaining.length > 0) {
      const level = remaining.filter(task =>
        task.dependencies.every(depId => completed.has(depId))
      );

      if (level.length === 0) {
        console.warn('⚠️ Circular dependency detected');
        break;
      }

      levels.push(level);
      level.forEach(task => {
        completed.add(task.id);
        const idx = remaining.indexOf(task);
        if (idx > -1) remaining.splice(idx, 1);
      });
    }

    return levels;
  }

  // Estimate total duration
  estimateDuration(tasks: Task[]): number {
    const levels = this.getParallelTasks(tasks);

    return levels.reduce((total, level) => {
      const maxDuration = Math.max(...level.map(t => t.estimatedDuration));
      return total + maxDuration;
    }, 0);
  }
}

// ============================================
// 4. Task Executor
// ============================================

class TaskExecutor {
  private scheduler: TaskScheduler;

  constructor() {
    this.scheduler = new TaskScheduler();
  }

  // Execute all tasks
  async executeAll(rootTask: Task): Promise<void> {
    console.log(`\n🚀 Executing: ${rootTask.name}`);
    console.log(`   Subtasks: ${rootTask.subtasks.length}`);

    const totalEstimate = this.scheduler.estimateDuration(rootTask.subtasks);
    console.log(`   Estimated: ${(totalEstimate / 60000).toFixed(1)} minutes`);

    const startTime = Date.now();

    // Execute in parallel levels
    const levels = this.scheduler.getParallelTasks(rootTask.subtasks);

    for (let i = 0; i < levels.length; i++) {
      console.log(`\n📊 Level ${i + 1}: ${levels[i].length} tasks`);

      await Promise.all(
        levels[i].map(task => this.executeTask(task))
      );
    }

    const actualDuration = Date.now() - startTime;
    rootTask.actualDuration = actualDuration;
    rootTask.status = 'completed';

    console.log(`\n✅ Completed in ${(actualDuration / 60000).toFixed(1)} minutes`);
  }

  // Execute single task
  private async executeTask(task: Task): Promise<void> {
    task.status = 'in_progress';
    console.log(`   ▶️ ${task.name}`);

    const startTime = Date.now();

    try {
      // Simulate task execution
      await new Promise(resolve =>
        setTimeout(resolve, Math.min(task.estimatedDuration / 10, 1000))
      );

      task.status = 'completed';
      task.actualDuration = Date.now() - startTime;
      task.result = { success: true };

      console.log(`   ✅ ${task.name} (${task.actualDuration}ms)`);
    } catch (error: any) {
      task.status = 'failed';
      task.result = { success: false, error: error.message };
      console.log(`   ❌ ${task.name}: ${error.message}`);
    }
  }
}

// ============================================
// 5. Example Usage
// ============================================

async function exampleTaskDecomposition() {
  const decomposer = new TaskDecomposer();
  const executor = new TaskExecutor();

  // Create a complex task
  const task: Task = {
    id: 'task-1',
    name: 'Generate E2E Tests',
    description: 'Generate end-to-end tests for the checkout user journey',
    type: 'composite',
    status: 'pending',
    dependencies: [],
    subtasks: [],
    estimatedDuration: 0,
  };

  // Decompose into subtasks
  const decomposed = decomposer.decompose(task);

  console.log('\n📋 Decomposed Task:');
  console.log(`   ${decomposed.name}`);
  decomposed.subtasks.forEach((st, i) => {
    console.log(`   ${i + 1}. ${st.name} (${st.type})`);
    if (st.dependencies.length > 0) {
      console.log(`      Depends on: ${st.dependencies.length} task(s)`);
    }
  });

  // Execute
  await executor.executeAll(decomposed);
}

/**
 * EXERCISE:
 * 1. Create custom decomposition templates
 * 2. Implement dynamic decomposition using LLM
 * 3. Add task priority and resource constraints
 * 4. Implement task cancellation and rollback
 * 5. Create visualization of task tree
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: Why is task decomposition important for AI agents?
 * A1: Complex tasks are too ambiguous for agents. Decomposition
 *     creates clear, actionable steps with defined inputs/outputs,
 *     enabling better planning and error recovery.
 *
 * Q2: How do you handle task dependencies?
 * A2: Build a dependency graph, topologically sort tasks,
 *     execute in levels where each level's tasks can run
 *     in parallel after previous level completes.
 */

/**
 * LEARNING:
 * - Decomposition converts goals into actionable steps
 * - Dependencies define execution order
 * - Parallel execution reduces total time
 * - Templates enable consistent decomposition
 *
 * ONE LINER:
 * "Task decomposition: Break it down to build it up."
 */

export { TaskDecomposer, TaskScheduler, TaskExecutor };
