/**
 * Lab 1333: Parallel Test Execution
 *
 * CONCEPT:
 * Parallel execution runs multiple tests simultaneously to reduce
 * total execution time. An AI agent can optimize parallelization
 * by considering test dependencies, resource usage, and isolation.
 *
 * BULLET POINTS:
 * - Worker pool: Manage concurrent test workers
 * - Test sharding: Distribute tests across workers
 * - Resource isolation: Prevent test interference
 * - Load balancing: Optimize worker utilization
 * - Result aggregation: Combine parallel results
 *
 * EXAMPLES:
 * - Run tests across multiple browsers
 * - Shard tests across CI machines
 * - Parallel API and UI tests
 */

// ============================================
// 1. Types
// ============================================

interface TestTask {
  id: string;
  name: string;
  file: string;
  estimatedDuration: number;
  dependencies?: string[];
  resourceRequirements?: {
    browser?: boolean;
    database?: boolean;
    exclusive?: boolean;
  };
}

interface WorkerStatus {
  id: number;
  status: 'idle' | 'running' | 'error';
  currentTask?: string;
  completedTasks: number;
  totalDuration: number;
}

interface ParallelConfig {
  maxWorkers: number;
  shardIndex?: number;
  totalShards?: number;
  isolationMode: 'none' | 'browser' | 'full';
}

// ============================================
// 2. Worker Pool
// ============================================

class WorkerPool {
  private workers: WorkerStatus[] = [];
  private maxWorkers: number;

  constructor(maxWorkers: number) {
    this.maxWorkers = maxWorkers;

    // Initialize workers
    for (let i = 0; i < maxWorkers; i++) {
      this.workers.push({
        id: i,
        status: 'idle',
        completedTasks: 0,
        totalDuration: 0,
      });
    }
  }

  // Get available worker
  getAvailableWorker(): WorkerStatus | null {
    return this.workers.find(w => w.status === 'idle') || null;
  }

  // Assign task to worker
  assignTask(workerId: number, taskId: string): void {
    const worker = this.workers.find(w => w.id === workerId);
    if (worker) {
      worker.status = 'running';
      worker.currentTask = taskId;
    }
  }

  // Complete task
  completeTask(workerId: number, duration: number): void {
    const worker = this.workers.find(w => w.id === workerId);
    if (worker) {
      worker.status = 'idle';
      worker.currentTask = undefined;
      worker.completedTasks++;
      worker.totalDuration += duration;
    }
  }

  // Get all workers
  getWorkers(): WorkerStatus[] {
    return [...this.workers];
  }

  // Get stats
  getStats(): { active: number; idle: number; total: number } {
    return {
      active: this.workers.filter(w => w.status === 'running').length,
      idle: this.workers.filter(w => w.status === 'idle').length,
      total: this.workers.length,
    };
  }
}

// ============================================
// 3. Test Sharder
// ============================================

class TestSharder {
  // Shard tests by count
  static shardByCount(tests: TestTask[], shardIndex: number, totalShards: number): TestTask[] {
    return tests.filter((_, i) => i % totalShards === shardIndex);
  }

  // Shard tests by duration (balanced)
  static shardByDuration(tests: TestTask[], shardIndex: number, totalShards: number): TestTask[] {
    // Sort by duration descending
    const sorted = [...tests].sort((a, b) => b.estimatedDuration - a.estimatedDuration);

    // Distribute using round-robin with duration consideration
    const shards: TestTask[][] = Array.from({ length: totalShards }, () => []);
    const shardDurations: number[] = new Array(totalShards).fill(0);

    for (const test of sorted) {
      // Find shard with minimum duration
      const minIndex = shardDurations.indexOf(Math.min(...shardDurations));
      shards[minIndex].push(test);
      shardDurations[minIndex] += test.estimatedDuration;
    }

    return shards[shardIndex];
  }

  // Shard tests by file
  static shardByFile(tests: TestTask[], shardIndex: number, totalShards: number): TestTask[] {
    const files = [...new Set(tests.map(t => t.file))];
    const assignedFiles = files.filter((_, i) => i % totalShards === shardIndex);
    return tests.filter(t => assignedFiles.includes(t.file));
  }
}

// ============================================
// 4. Parallel Executor
// ============================================

class ParallelExecutor {
  private config: ParallelConfig;
  private pool: WorkerPool;
  private results: Map<string, { status: string; duration: number }> = new Map();

  constructor(config: Partial<ParallelConfig> = {}) {
    this.config = {
      maxWorkers: 4,
      isolationMode: 'browser',
      ...config,
    };
    this.pool = new WorkerPool(this.config.maxWorkers);
  }

  // Execute tests in parallel
  async execute(tests: TestTask[]): Promise<ExecutionResult> {
    console.log('\n🚀 Starting parallel execution');
    console.log(`   Workers: ${this.config.maxWorkers}`);
    console.log(`   Tests: ${tests.length}`);

    const startTime = Date.now();

    // Apply sharding if configured
    let testsToRun = tests;
    if (this.config.shardIndex !== undefined && this.config.totalShards) {
      testsToRun = TestSharder.shardByDuration(
        tests,
        this.config.shardIndex,
        this.config.totalShards
      );
      console.log(`   Shard ${this.config.shardIndex + 1}/${this.config.totalShards}: ${testsToRun.length} tests`);
    }

    // Sort by dependencies and duration
    const sorted = this.sortByDependencies(testsToRun);

    // Execute with worker pool
    await this.executeWithPool(sorted);

    const duration = Date.now() - startTime;
    return this.generateResult(duration);
  }

  // Sort tests respecting dependencies
  private sortByDependencies(tests: TestTask[]): TestTask[] {
    const sorted: TestTask[] = [];
    const remaining = [...tests];
    const completed = new Set<string>();

    while (remaining.length > 0) {
      const ready = remaining.filter(t =>
        !t.dependencies || t.dependencies.every(d => completed.has(d))
      );

      if (ready.length === 0 && remaining.length > 0) {
        console.warn('⚠️ Circular dependency detected, running remaining tests');
        sorted.push(...remaining);
        break;
      }

      // Sort ready tests by duration (shorter first for better parallelization)
      ready.sort((a, b) => a.estimatedDuration - b.estimatedDuration);

      for (const test of ready) {
        sorted.push(test);
        completed.add(test.id);
        const idx = remaining.indexOf(test);
        remaining.splice(idx, 1);
      }
    }

    return sorted;
  }

  // Execute with worker pool
  private async executeWithPool(tests: TestTask[]): Promise<void> {
    const queue = [...tests];
    const running: Promise<void>[] = [];

    const runNext = async (): Promise<void> => {
      while (queue.length > 0) {
        const worker = this.pool.getAvailableWorker();
        if (!worker) {
          await new Promise(r => setTimeout(r, 50));
          continue;
        }

        const test = queue.shift()!;
        this.pool.assignTask(worker.id, test.id);

        console.log(`   [Worker ${worker.id}] ▶️ ${test.name}`);

        // Simulate test execution
        const duration = await this.runTest(test);

        this.pool.completeTask(worker.id, duration);
        this.results.set(test.id, {
          status: Math.random() > 0.1 ? 'passed' : 'failed',
          duration,
        });

        const status = this.results.get(test.id)!.status;
        console.log(`   [Worker ${worker.id}] ${status === 'passed' ? '✅' : '❌'} ${test.name} (${duration}ms)`);
      }
    };

    // Start workers
    for (let i = 0; i < this.config.maxWorkers; i++) {
      running.push(runNext());
    }

    await Promise.all(running);
  }

  // Run single test (simulated)
  private async runTest(test: TestTask): Promise<number> {
    const duration = test.estimatedDuration * 100 + Math.random() * 200;
    await new Promise(r => setTimeout(r, duration));
    return Math.round(duration);
  }

  // Generate result
  private generateResult(duration: number): ExecutionResult {
    const results = Array.from(this.results.values());
    const workerStats = this.pool.getWorkers();

    return {
      total: results.length,
      passed: results.filter(r => r.status === 'passed').length,
      failed: results.filter(r => r.status === 'failed').length,
      duration,
      parallelEfficiency: this.calculateEfficiency(workerStats, duration),
      workerStats,
    };
  }

  // Calculate parallel efficiency
  private calculateEfficiency(workers: WorkerStatus[], totalDuration: number): number {
    const totalWorkDuration = workers.reduce((sum, w) => sum + w.totalDuration, 0);
    const theoreticalSequential = totalWorkDuration;
    const actualParallel = totalDuration;

    return theoreticalSequential / (actualParallel * workers.length);
  }
}

interface ExecutionResult {
  total: number;
  passed: number;
  failed: number;
  duration: number;
  parallelEfficiency: number;
  workerStats: WorkerStatus[];
}

// ============================================
// 5. Example Usage
// ============================================

async function exampleParallelExecution() {
  const tests: TestTask[] = [
    { id: 't1', name: 'login', file: 'auth.spec.ts', estimatedDuration: 5 },
    { id: 't2', name: 'signup', file: 'auth.spec.ts', estimatedDuration: 8 },
    { id: 't3', name: 'dashboard', file: 'app.spec.ts', estimatedDuration: 6, dependencies: ['t1'] },
    { id: 't4', name: 'profile', file: 'app.spec.ts', estimatedDuration: 4, dependencies: ['t1'] },
    { id: 't5', name: 'settings', file: 'app.spec.ts', estimatedDuration: 3, dependencies: ['t1'] },
    { id: 't6', name: 'search', file: 'search.spec.ts', estimatedDuration: 4 },
    { id: 't7', name: 'filter', file: 'search.spec.ts', estimatedDuration: 3 },
    { id: 't8', name: 'checkout', file: 'cart.spec.ts', estimatedDuration: 10 },
  ];

  const executor = new ParallelExecutor({ maxWorkers: 3 });
  const result = await executor.execute(tests);

  console.log('\n' + '='.repeat(50));
  console.log('📊 PARALLEL EXECUTION RESULTS');
  console.log('='.repeat(50));
  console.log(`Total: ${result.total}`);
  console.log(`Passed: ${result.passed} ✅`);
  console.log(`Failed: ${result.failed} ❌`);
  console.log(`Duration: ${(result.duration / 1000).toFixed(1)}s`);
  console.log(`Efficiency: ${(result.parallelEfficiency * 100).toFixed(0)}%`);

  console.log('\nWorker Stats:');
  result.workerStats.forEach(w => {
    console.log(`  Worker ${w.id}: ${w.completedTasks} tasks, ${w.totalDuration}ms`);
  });
}

/**
 * EXERCISE:
 * 1. Add browser pool management
 * 2. Implement test isolation levels
 * 3. Add dynamic worker scaling
 * 4. Create cross-machine sharding
 * 5. Implement result streaming
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you handle test dependencies in parallel?
 * A1: Build a dependency graph, topologically sort tests,
 *     only run tests when dependencies complete, and
 *     use worker pool for available tests.
 *
 * Q2: How do you optimize parallel efficiency?
 * A2: Balance test duration across workers, minimize
 *     idle time, use smart sharding, and monitor
 *     worker utilization for tuning.
 */

/**
 * LEARNING:
 * - Parallel execution reduces total time
 * - Worker pools manage concurrency
 * - Sharding distributes across machines
 * - Dependencies require careful ordering
 *
 * ONE LINER:
 * "Parallel execution: Run more tests in less time."
 */

export { ParallelExecutor, TestSharder, WorkerPool };
