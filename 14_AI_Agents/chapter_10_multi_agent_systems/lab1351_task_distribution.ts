/**
 * Lab 1351: Multi-Agent Task Distribution
 *
 * CONCEPT:
 * Task distribution algorithms allocate testing tasks across
 * multiple agents based on capabilities, load, and priorities.
 * Efficient distribution maximizes throughput and resource use.
 *
 * BULLET POINTS:
 * - Load balancing strategies
 * - Capability-based routing
 * - Priority queuing
 * - Work stealing
 * - Dynamic rebalancing
 *
 * EXAMPLES:
 * - Distribute tests across agents
 * - Balance load dynamically
 * - Handle agent failures
 */

// ============================================
// 1. Task and Agent Types
// ============================================

interface TestTask {
  id: string;
  type: TaskType;
  priority: Priority;
  requirements: TaskRequirements;
  estimatedDuration: number; // ms
  deadline?: Date;
  retryCount: number;
  maxRetries: number;
  status: TaskStatus;
  assignedTo?: string;
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
}

type TaskType = 'unit' | 'integration' | 'api' | 'e2e' | 'performance' | 'security';
type Priority = 'critical' | 'high' | 'medium' | 'low';
type TaskStatus = 'pending' | 'assigned' | 'running' | 'completed' | 'failed' | 'cancelled';

interface TaskRequirements {
  capabilities: string[];
  minMemory?: number;
  environment?: string;
  exclusive?: boolean;
}

interface Agent {
  id: string;
  capabilities: string[];
  capacity: AgentCapacity;
  status: AgentStatus;
  currentTasks: string[];
  metrics: AgentMetrics;
}

interface AgentCapacity {
  maxConcurrent: number;
  currentLoad: number;
  memoryAvailable: number;
  cpuAvailable: number;
}

type AgentStatus = 'online' | 'busy' | 'overloaded' | 'offline' | 'draining';

interface AgentMetrics {
  tasksCompleted: number;
  tasksFailed: number;
  averageDuration: number;
  successRate: number;
  lastTaskTime: Date | null;
}

// ============================================
// 2. Distribution Strategies
// ============================================

interface DistributionStrategy {
  name: string;
  selectAgent(task: TestTask, agents: Agent[]): Agent | null;
}

class RoundRobinStrategy implements DistributionStrategy {
  name = 'round-robin';
  private lastIndex = -1;

  selectAgent(task: TestTask, agents: Agent[]): Agent | null {
    const available = agents.filter(a => this.isAvailable(a, task));
    if (available.length === 0) return null;

    this.lastIndex = (this.lastIndex + 1) % available.length;
    return available[this.lastIndex];
  }

  private isAvailable(agent: Agent, task: TestTask): boolean {
    if (agent.status === 'offline' || agent.status === 'draining') return false;
    if (agent.capacity.currentLoad >= agent.capacity.maxConcurrent) return false;
    return this.hasCapabilities(agent, task.requirements.capabilities);
  }

  private hasCapabilities(agent: Agent, required: string[]): boolean {
    return required.every(cap => agent.capabilities.includes(cap));
  }
}

class LeastLoadedStrategy implements DistributionStrategy {
  name = 'least-loaded';

  selectAgent(task: TestTask, agents: Agent[]): Agent | null {
    const available = agents
      .filter(a => this.isAvailable(a, task))
      .sort((a, b) => {
        const loadA = a.capacity.currentLoad / a.capacity.maxConcurrent;
        const loadB = b.capacity.currentLoad / b.capacity.maxConcurrent;
        return loadA - loadB;
      });

    return available[0] || null;
  }

  private isAvailable(agent: Agent, task: TestTask): boolean {
    if (agent.status === 'offline' || agent.status === 'draining') return false;
    if (agent.capacity.currentLoad >= agent.capacity.maxConcurrent) return false;
    return task.requirements.capabilities.every(cap =>
      agent.capabilities.includes(cap)
    );
  }
}

class CapabilityMatchStrategy implements DistributionStrategy {
  name = 'capability-match';

  selectAgent(task: TestTask, agents: Agent[]): Agent | null {
    const scored = agents
      .filter(a => this.isAvailable(a, task))
      .map(a => ({
        agent: a,
        score: this.calculateScore(a, task),
      }))
      .sort((a, b) => b.score - a.score);

    return scored[0]?.agent || null;
  }

  private calculateScore(agent: Agent, task: TestTask): number {
    let score = 0;

    // Capability match (more specific = better)
    const matchedCaps = task.requirements.capabilities.filter(cap =>
      agent.capabilities.includes(cap)
    );
    score += matchedCaps.length * 10;

    // Prefer less loaded agents
    const loadRatio = agent.capacity.currentLoad / agent.capacity.maxConcurrent;
    score += (1 - loadRatio) * 20;

    // Prefer agents with better success rate
    score += agent.metrics.successRate * 10;

    // Prefer agents with faster execution
    if (agent.metrics.averageDuration > 0) {
      score += Math.max(0, 10 - agent.metrics.averageDuration / 1000);
    }

    return score;
  }

  private isAvailable(agent: Agent, task: TestTask): boolean {
    if (agent.status === 'offline' || agent.status === 'draining') return false;
    if (agent.capacity.currentLoad >= agent.capacity.maxConcurrent) return false;
    return task.requirements.capabilities.every(cap =>
      agent.capabilities.includes(cap)
    );
  }
}

class PriorityWeightedStrategy implements DistributionStrategy {
  name = 'priority-weighted';

  selectAgent(task: TestTask, agents: Agent[]): Agent | null {
    const available = agents.filter(a => this.isAvailable(a, task));
    if (available.length === 0) return null;

    // For critical tasks, prefer fastest agents
    if (task.priority === 'critical') {
      available.sort((a, b) => a.metrics.averageDuration - b.metrics.averageDuration);
      return available[0];
    }

    // For high priority, prefer agents with best success rate
    if (task.priority === 'high') {
      available.sort((a, b) => b.metrics.successRate - a.metrics.successRate);
      return available[0];
    }

    // For others, use least loaded
    available.sort((a, b) =>
      a.capacity.currentLoad / a.capacity.maxConcurrent -
      b.capacity.currentLoad / b.capacity.maxConcurrent
    );
    return available[0];
  }

  private isAvailable(agent: Agent, task: TestTask): boolean {
    if (agent.status === 'offline' || agent.status === 'draining') return false;
    if (agent.capacity.currentLoad >= agent.capacity.maxConcurrent) return false;
    return task.requirements.capabilities.every(cap =>
      agent.capabilities.includes(cap)
    );
  }
}

// ============================================
// 3. Task Queue
// ============================================

class PriorityTaskQueue {
  private queues: Map<Priority, TestTask[]> = new Map([
    ['critical', []],
    ['high', []],
    ['medium', []],
    ['low', []],
  ]);

  enqueue(task: TestTask): void {
    const queue = this.queues.get(task.priority)!;
    queue.push(task);
  }

  dequeue(): TestTask | null {
    // Process in priority order
    for (const priority of ['critical', 'high', 'medium', 'low'] as Priority[]) {
      const queue = this.queues.get(priority)!;
      if (queue.length > 0) {
        return queue.shift()!;
      }
    }
    return null;
  }

  peek(): TestTask | null {
    for (const priority of ['critical', 'high', 'medium', 'low'] as Priority[]) {
      const queue = this.queues.get(priority)!;
      if (queue.length > 0) {
        return queue[0];
      }
    }
    return null;
  }

  size(): number {
    let total = 0;
    for (const queue of this.queues.values()) {
      total += queue.length;
    }
    return total;
  }

  getByPriority(priority: Priority): TestTask[] {
    return [...(this.queues.get(priority) || [])];
  }

  remove(taskId: string): boolean {
    for (const queue of this.queues.values()) {
      const index = queue.findIndex(t => t.id === taskId);
      if (index !== -1) {
        queue.splice(index, 1);
        return true;
      }
    }
    return false;
  }
}

// ============================================
// 4. Task Distributor
// ============================================

class TaskDistributor {
  private agents: Map<string, Agent> = new Map();
  private taskQueue: PriorityTaskQueue;
  private strategy: DistributionStrategy;
  private runningTasks: Map<string, TestTask> = new Map();
  private completedTasks: TestTask[] = [];
  private distributionInterval: NodeJS.Timeout | null = null;

  constructor(strategy: DistributionStrategy = new CapabilityMatchStrategy()) {
    this.taskQueue = new PriorityTaskQueue();
    this.strategy = strategy;
  }

  registerAgent(agent: Agent): void {
    this.agents.set(agent.id, agent);
    console.log(`Agent ${agent.id} registered`);
  }

  unregisterAgent(agentId: string): void {
    const agent = this.agents.get(agentId);
    if (agent) {
      // Requeue running tasks
      for (const taskId of agent.currentTasks) {
        const task = this.runningTasks.get(taskId);
        if (task) {
          task.status = 'pending';
          task.assignedTo = undefined;
          this.taskQueue.enqueue(task);
          this.runningTasks.delete(taskId);
        }
      }
      this.agents.delete(agentId);
      console.log(`Agent ${agentId} unregistered`);
    }
  }

  submitTask(task: TestTask): void {
    task.status = 'pending';
    task.createdAt = new Date();
    this.taskQueue.enqueue(task);
    console.log(`Task ${task.id} submitted (${task.priority})`);
  }

  async distribute(): Promise<DistributionResult> {
    const assigned: { taskId: string; agentId: string }[] = [];
    const queued: string[] = [];

    while (true) {
      const task = this.taskQueue.peek();
      if (!task) break;

      const agents = Array.from(this.agents.values());
      const agent = this.strategy.selectAgent(task, agents);

      if (!agent) {
        // No available agent, stop distribution
        break;
      }

      // Assign task
      this.taskQueue.dequeue();
      task.status = 'assigned';
      task.assignedTo = agent.id;
      task.startedAt = new Date();

      agent.currentTasks.push(task.id);
      agent.capacity.currentLoad++;
      this.runningTasks.set(task.id, task);

      assigned.push({ taskId: task.id, agentId: agent.id });
      console.log(`Task ${task.id} assigned to ${agent.id}`);
    }

    // Collect queued tasks
    for (const priority of ['critical', 'high', 'medium', 'low'] as Priority[]) {
      queued.push(...this.taskQueue.getByPriority(priority).map(t => t.id));
    }

    return {
      assigned,
      queued,
      timestamp: new Date(),
    };
  }

  completeTask(taskId: string, success: boolean): void {
    const task = this.runningTasks.get(taskId);
    if (!task) return;

    task.status = success ? 'completed' : 'failed';
    task.completedAt = new Date();

    // Update agent
    if (task.assignedTo) {
      const agent = this.agents.get(task.assignedTo);
      if (agent) {
        agent.currentTasks = agent.currentTasks.filter(id => id !== taskId);
        agent.capacity.currentLoad--;

        // Update metrics
        if (success) {
          agent.metrics.tasksCompleted++;
        } else {
          agent.metrics.tasksFailed++;
        }
        agent.metrics.successRate =
          agent.metrics.tasksCompleted /
          (agent.metrics.tasksCompleted + agent.metrics.tasksFailed);

        const duration = task.completedAt.getTime() - (task.startedAt?.getTime() || 0);
        agent.metrics.averageDuration =
          (agent.metrics.averageDuration * (agent.metrics.tasksCompleted - 1) + duration) /
          agent.metrics.tasksCompleted;
        agent.metrics.lastTaskTime = new Date();
      }
    }

    this.runningTasks.delete(taskId);
    this.completedTasks.push(task);

    // Retry failed tasks
    if (!success && task.retryCount < task.maxRetries) {
      const retryTask = { ...task };
      retryTask.retryCount++;
      retryTask.status = 'pending';
      retryTask.assignedTo = undefined;
      this.taskQueue.enqueue(retryTask);
      console.log(`Task ${taskId} requeued (retry ${retryTask.retryCount})`);
    }
  }

  startAutoDistribution(intervalMs = 1000): void {
    this.distributionInterval = setInterval(() => {
      this.distribute();
    }, intervalMs);
  }

  stopAutoDistribution(): void {
    if (this.distributionInterval) {
      clearInterval(this.distributionInterval);
      this.distributionInterval = null;
    }
  }

  getStats(): DistributorStats {
    return {
      queuedTasks: this.taskQueue.size(),
      runningTasks: this.runningTasks.size,
      completedTasks: this.completedTasks.length,
      agents: Array.from(this.agents.values()).map(a => ({
        id: a.id,
        status: a.status,
        load: `${a.capacity.currentLoad}/${a.capacity.maxConcurrent}`,
        successRate: `${(a.metrics.successRate * 100).toFixed(1)}%`,
      })),
    };
  }
}

interface DistributionResult {
  assigned: { taskId: string; agentId: string }[];
  queued: string[];
  timestamp: Date;
}

interface DistributorStats {
  queuedTasks: number;
  runningTasks: number;
  completedTasks: number;
  agents: { id: string; status: string; load: string; successRate: string }[];
}

// ============================================
// 5. Example Usage
// ============================================

async function exampleTaskDistribution() {
  console.log('='.repeat(50));
  console.log('📦 MULTI-AGENT TASK DISTRIBUTION');
  console.log('='.repeat(50));

  // Create distributor with capability-match strategy
  const distributor = new TaskDistributor(new CapabilityMatchStrategy());

  // Register agents
  distributor.registerAgent({
    id: 'agent-e2e-1',
    capabilities: ['e2e', 'playwright', 'chrome'],
    capacity: { maxConcurrent: 2, currentLoad: 0, memoryAvailable: 4096, cpuAvailable: 80 },
    status: 'online',
    currentTasks: [],
    metrics: { tasksCompleted: 10, tasksFailed: 1, averageDuration: 5000, successRate: 0.91, lastTaskTime: null },
  });

  distributor.registerAgent({
    id: 'agent-api-1',
    capabilities: ['api', 'rest', 'graphql'],
    capacity: { maxConcurrent: 5, currentLoad: 0, memoryAvailable: 2048, cpuAvailable: 90 },
    status: 'online',
    currentTasks: [],
    metrics: { tasksCompleted: 50, tasksFailed: 2, averageDuration: 1000, successRate: 0.96, lastTaskTime: null },
  });

  distributor.registerAgent({
    id: 'agent-unit-1',
    capabilities: ['unit', 'jest'],
    capacity: { maxConcurrent: 10, currentLoad: 0, memoryAvailable: 1024, cpuAvailable: 95 },
    status: 'online',
    currentTasks: [],
    metrics: { tasksCompleted: 200, tasksFailed: 5, averageDuration: 100, successRate: 0.975, lastTaskTime: null },
  });

  console.log('\n1️⃣ Submitting tasks...');

  // Submit tasks
  const tasks: TestTask[] = [
    { id: 'T-001', type: 'e2e', priority: 'critical', requirements: { capabilities: ['e2e', 'playwright'] }, estimatedDuration: 5000, retryCount: 0, maxRetries: 2, status: 'pending', createdAt: new Date() },
    { id: 'T-002', type: 'api', priority: 'high', requirements: { capabilities: ['api', 'rest'] }, estimatedDuration: 1000, retryCount: 0, maxRetries: 2, status: 'pending', createdAt: new Date() },
    { id: 'T-003', type: 'unit', priority: 'medium', requirements: { capabilities: ['unit', 'jest'] }, estimatedDuration: 100, retryCount: 0, maxRetries: 2, status: 'pending', createdAt: new Date() },
    { id: 'T-004', type: 'e2e', priority: 'high', requirements: { capabilities: ['e2e', 'chrome'] }, estimatedDuration: 6000, retryCount: 0, maxRetries: 2, status: 'pending', createdAt: new Date() },
    { id: 'T-005', type: 'api', priority: 'low', requirements: { capabilities: ['api', 'graphql'] }, estimatedDuration: 2000, retryCount: 0, maxRetries: 2, status: 'pending', createdAt: new Date() },
  ];

  for (const task of tasks) {
    distributor.submitTask(task);
  }

  console.log('\n2️⃣ Distributing tasks...');
  const result = await distributor.distribute();

  console.log('\n3️⃣ Distribution Result:');
  console.log(`   Assigned: ${result.assigned.length}`);
  result.assigned.forEach(a =>
    console.log(`   - ${a.taskId} → ${a.agentId}`)
  );
  console.log(`   Queued: ${result.queued.length}`);

  // Simulate task completion
  console.log('\n4️⃣ Completing tasks...');
  for (const assignment of result.assigned) {
    distributor.completeTask(assignment.taskId, true);
  }

  console.log('\n5️⃣ Final Stats:');
  const stats = distributor.getStats();
  console.log(`   Queued: ${stats.queuedTasks}`);
  console.log(`   Running: ${stats.runningTasks}`);
  console.log(`   Completed: ${stats.completedTasks}`);
  console.log('   Agents:');
  stats.agents.forEach(a =>
    console.log(`   - ${a.id}: ${a.load} load, ${a.successRate} success`)
  );
}

/**
 * EXERCISE:
 * 1. Implement work stealing
 * 2. Add task dependencies
 * 3. Create fair scheduling
 * 4. Implement task preemption
 * 5. Add deadline-aware scheduling
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you handle agent failures during task execution?
 * A1: Detect via heartbeat timeout, mark agent offline,
 *     requeue running tasks with retry count, and
 *     redistribute to healthy agents.
 *
 * Q2: How do you prevent task starvation?
 * A2: Use aging (increase priority over time),
 *     fair share scheduling, or deadline-based
 *     promotion of low-priority tasks.
 */

/**
 * LEARNING:
 * - Strategy pattern enables flexible distribution
 * - Priority queues ensure critical tasks first
 * - Capability matching improves efficiency
 * - Metrics guide optimization
 *
 * ONE LINER:
 * "Task distribution: Right task, right agent, right time."
 */

export { TaskDistributor, PriorityTaskQueue, CapabilityMatchStrategy, LeastLoadedStrategy };
