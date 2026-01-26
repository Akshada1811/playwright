/**
 * Lab 1300: Hierarchical Process in CrewAI
 *
 * CONCEPT:
 * Hierarchical process uses a manager agent to coordinate worker agents.
 * The manager breaks down goals, assigns tasks, and aggregates results.
 * This mirrors real team structures with leads and team members.
 *
 * BULLET POINTS:
 * - Manager agent: Coordinates and delegates
 * - Worker agents: Execute assigned tasks
 * - Dynamic assignment: Manager decides who does what
 * - Result aggregation: Manager combines outputs
 * - Escalation: Workers can ask manager for help
 *
 * EXAMPLES:
 * - QA Lead manages Test Writers and Reviewers
 * - Test Architect coordinates specialized testers
 */

// ============================================
// 1. Hierarchical Process Types
// ============================================

interface HierarchicalTask {
  id: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  requiredSkills: string[];
  estimatedDuration: number;
}

interface WorkerAgent {
  name: string;
  role: string;
  skills: string[];
  available: boolean;
  currentTask?: string;
}

interface ManagerDecision {
  taskId: string;
  assignedTo: string;
  reasoning: string;
}

interface HierarchicalResult {
  success: boolean;
  completedTasks: string[];
  failedTasks: string[];
  aggregatedOutput: any;
}

// ============================================
// 2. Manager Agent
// ============================================

class ManagerAgent {
  private workers: Map<string, WorkerAgent> = new Map();
  private taskQueue: HierarchicalTask[] = [];
  private completedTasks: Map<string, any> = new Map();
  private failedTasks: Map<string, string> = new Map();

  constructor(
    public name: string,
    public role: string
  ) {
    console.log(`👔 Manager created: ${name} (${role})`);
  }

  // Register worker
  registerWorker(worker: WorkerAgent): void {
    this.workers.set(worker.name, worker);
    console.log(`  + Worker: ${worker.name} (${worker.role})`);
  }

  // Add task to queue
  addTask(task: HierarchicalTask): void {
    this.taskQueue.push(task);
    // Sort by priority
    this.taskQueue.sort((a, b) => {
      const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  }

  // Find best worker for task
  private findBestWorker(task: HierarchicalTask): WorkerAgent | null {
    let bestWorker: WorkerAgent | null = null;
    let bestScore = -1;

    for (const [, worker] of this.workers) {
      if (!worker.available) continue;

      // Calculate skill match score
      const matchingSkills = task.requiredSkills.filter(
        skill => worker.skills.includes(skill)
      );
      const score = matchingSkills.length / task.requiredSkills.length;

      if (score > bestScore) {
        bestScore = score;
        bestWorker = worker;
      }
    }

    return bestWorker;
  }

  // Assign task to worker
  private assignTask(task: HierarchicalTask): ManagerDecision | null {
    const worker = this.findBestWorker(task);

    if (!worker) {
      console.log(`⚠️ No available worker for: ${task.description}`);
      return null;
    }

    worker.available = false;
    worker.currentTask = task.id;

    const decision: ManagerDecision = {
      taskId: task.id,
      assignedTo: worker.name,
      reasoning: `${worker.name} has skills: ${worker.skills.join(', ')}`,
    };

    console.log(`📋 Assigned "${task.description}" to ${worker.name}`);
    return decision;
  }

  // Execute hierarchical process
  async execute(goal: string): Promise<HierarchicalResult> {
    console.log(`\n🎯 Manager executing goal: ${goal}`);
    console.log('='.repeat(50));

    // Process all tasks
    const assignments: Map<string, ManagerDecision> = new Map();

    while (this.taskQueue.length > 0) {
      const task = this.taskQueue.shift()!;
      const decision = this.assignTask(task);

      if (decision) {
        assignments.set(task.id, decision);

        // Simulate worker execution
        await this.executeWorkerTask(task, decision);
      } else {
        // No worker available, put back in queue
        this.taskQueue.push(task);
        await new Promise(r => setTimeout(r, 100));
      }
    }

    // Aggregate results
    const aggregatedOutput = this.aggregateResults();

    console.log('\n' + '='.repeat(50));
    console.log('📊 Hierarchical process complete');

    return {
      success: this.failedTasks.size === 0,
      completedTasks: Array.from(this.completedTasks.keys()),
      failedTasks: Array.from(this.failedTasks.keys()),
      aggregatedOutput,
    };
  }

  // Execute worker task (simulated)
  private async executeWorkerTask(
    task: HierarchicalTask,
    decision: ManagerDecision
  ): Promise<void> {
    const worker = this.workers.get(decision.assignedTo)!;

    console.log(`\n🔧 ${worker.name} working on: ${task.description}`);

    // Simulate work
    await new Promise(r => setTimeout(r, task.estimatedDuration));

    // Simulate success/failure (90% success rate)
    if (Math.random() > 0.1) {
      const output = {
        taskId: task.id,
        worker: worker.name,
        result: `Completed: ${task.description}`,
      };
      this.completedTasks.set(task.id, output);
      console.log(`✅ ${worker.name} completed: ${task.description}`);
    } else {
      this.failedTasks.set(task.id, 'Simulated failure');
      console.log(`❌ ${worker.name} failed: ${task.description}`);
    }

    // Free up worker
    worker.available = true;
    worker.currentTask = undefined;
  }

  // Aggregate results from all workers
  private aggregateResults(): any {
    const results: any[] = [];

    for (const [taskId, output] of this.completedTasks) {
      results.push(output);
    }

    return {
      totalTasks: this.completedTasks.size + this.failedTasks.size,
      completed: this.completedTasks.size,
      failed: this.failedTasks.size,
      results,
    };
  }
}

// ============================================
// 3. Example Usage
// ============================================

async function exampleHierarchicalProcess() {
  // Create manager
  const manager = new ManagerAgent('qa-lead', 'QA Lead');

  // Register workers
  manager.registerWorker({
    name: 'writer-1',
    role: 'TestWriter',
    skills: ['playwright', 'typescript', 'api-testing'],
    available: true,
  });

  manager.registerWorker({
    name: 'writer-2',
    role: 'TestWriter',
    skills: ['playwright', 'typescript', 'e2e-testing'],
    available: true,
  });

  manager.registerWorker({
    name: 'data-specialist',
    role: 'TestDataSpecialist',
    skills: ['data-generation', 'database', 'fixtures'],
    available: true,
  });

  // Add tasks
  manager.addTask({
    id: 'task-1',
    description: 'Write login page tests',
    priority: 'high',
    requiredSkills: ['playwright', 'e2e-testing'],
    estimatedDuration: 200,
  });

  manager.addTask({
    id: 'task-2',
    description: 'Generate test user data',
    priority: 'high',
    requiredSkills: ['data-generation'],
    estimatedDuration: 100,
  });

  manager.addTask({
    id: 'task-3',
    description: 'Write API tests for auth endpoints',
    priority: 'medium',
    requiredSkills: ['api-testing', 'typescript'],
    estimatedDuration: 150,
  });

  manager.addTask({
    id: 'task-4',
    description: 'Write checkout flow tests',
    priority: 'medium',
    requiredSkills: ['playwright', 'e2e-testing'],
    estimatedDuration: 200,
  });

  // Execute
  const result = await manager.execute('Complete test suite for e-commerce app');

  console.log('\n📊 Final Result:');
  console.log(JSON.stringify(result, null, 2));
}

/**
 * EXERCISE:
 * 1. Add worker skill levels (junior, senior)
 * 2. Implement task dependencies
 * 3. Add workload balancing
 * 4. Create escalation to manager
 * 5. Implement parallel task execution
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: When should you use hierarchical vs sequential?
 * A1: Use hierarchical when tasks can be parallelized
 *     and you need dynamic assignment based on skills.
 *     Use sequential when tasks have strict dependencies.
 *
 * Q2: How does the manager decide task assignment?
 * A2: Match required skills to worker skills, consider
 *     availability, workload, and priority. Can also
 *     factor in past performance.
 */

/**
 * LEARNING:
 * - Hierarchical process enables parallel execution
 * - Manager coordinates and aggregates
 * - Skill matching optimizes assignments
 * - Dynamic allocation handles varying workloads
 *
 * ONE LINER:
 * "Hierarchical process: A manager coordinates the team."
 */

export { ManagerAgent, HierarchicalTask };
