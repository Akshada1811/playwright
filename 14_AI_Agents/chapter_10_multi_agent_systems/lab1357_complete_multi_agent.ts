/**
 * Lab 1357: Complete Multi-Agent Testing System
 *
 * CONCEPT:
 * This lab integrates all multi-agent concepts into a complete
 * testing system: communication, task distribution, consensus,
 * conflict resolution, orchestration, scaling, and monitoring.
 *
 * BULLET POINTS:
 * - End-to-end multi-agent architecture
 * - Integrated component coordination
 * - Production-ready patterns
 * - Fault tolerance and recovery
 * - Comprehensive observability
 *
 * EXAMPLES:
 * - Complete test execution platform
 * - Distributed testing infrastructure
 * - Self-managing test system
 */

// ============================================
// 1. Core Types
// ============================================

interface TestSuite {
  id: string;
  name: string;
  tests: TestCase[];
  config: SuiteConfig;
}

interface TestCase {
  id: string;
  name: string;
  type: 'unit' | 'integration' | 'e2e' | 'api' | 'performance';
  priority: 'critical' | 'high' | 'medium' | 'low';
  timeout: number;
  retries: number;
  tags: string[];
}

interface SuiteConfig {
  parallelism: number;
  environment: string;
  browsers?: string[];
  retryFailedTests: boolean;
}

interface TestResult {
  testId: string;
  status: 'passed' | 'failed' | 'skipped' | 'error';
  duration: number;
  error?: string;
  screenshots?: string[];
  logs: string[];
}

interface ExecutionReport {
  suiteId: string;
  startTime: Date;
  endTime: Date;
  totalTests: number;
  passed: number;
  failed: number;
  skipped: number;
  duration: number;
  results: TestResult[];
}

// ============================================
// 2. Agent Types
// ============================================

interface BaseAgent {
  id: string;
  type: AgentType;
  status: AgentStatus;
  capabilities: string[];
}

type AgentType = 'coordinator' | 'executor' | 'reporter' | 'monitor';
type AgentStatus = 'idle' | 'busy' | 'error' | 'offline';

class ExecutorAgent implements BaseAgent {
  id: string;
  type: AgentType = 'executor';
  status: AgentStatus = 'idle';
  capabilities: string[];
  private currentTest: TestCase | null = null;

  constructor(id: string, capabilities: string[]) {
    this.id = id;
    this.capabilities = capabilities;
  }

  canExecute(test: TestCase): boolean {
    return this.status === 'idle' && this.capabilities.includes(test.type);
  }

  async execute(test: TestCase): Promise<TestResult> {
    this.status = 'busy';
    this.currentTest = test;

    const startTime = Date.now();

    try {
      // Simulate test execution
      await this.runTest(test);

      const passed = Math.random() > 0.1; // 90% pass rate

      return {
        testId: test.id,
        status: passed ? 'passed' : 'failed',
        duration: Date.now() - startTime,
        error: passed ? undefined : 'Assertion failed',
        logs: [`Executed by ${this.id}`],
      };
    } catch (error) {
      return {
        testId: test.id,
        status: 'error',
        duration: Date.now() - startTime,
        error: (error as Error).message,
        logs: [`Error in ${this.id}`],
      };
    } finally {
      this.status = 'idle';
      this.currentTest = null;
    }
  }

  private async runTest(test: TestCase): Promise<void> {
    // Simulate varying execution times
    const baseTime = test.type === 'e2e' ? 500 : test.type === 'api' ? 100 : 50;
    await new Promise(resolve => setTimeout(resolve, baseTime + Math.random() * 200));
  }
}

// ============================================
// 3. Message Bus
// ============================================

type MessageHandler = (message: SystemMessage) => Promise<void>;

interface SystemMessage {
  id: string;
  type: string;
  sender: string;
  payload: any;
  timestamp: Date;
}

class SystemMessageBus {
  private handlers: Map<string, Set<MessageHandler>> = new Map();

  subscribe(messageType: string, handler: MessageHandler): () => void {
    if (!this.handlers.has(messageType)) {
      this.handlers.set(messageType, new Set());
    }
    this.handlers.get(messageType)!.add(handler);

    return () => this.handlers.get(messageType)?.delete(handler);
  }

  async publish(message: SystemMessage): Promise<void> {
    const handlers = this.handlers.get(message.type) || new Set();
    const allHandlers = this.handlers.get('*') || new Set();

    const combined = new Set([...handlers, ...allHandlers]);

    await Promise.all(
      Array.from(combined).map(h => h(message).catch(console.error))
    );
  }
}

// ============================================
// 4. Task Scheduler
// ============================================

class TaskScheduler {
  private queue: TestCase[] = [];
  private running: Map<string, { test: TestCase; agent: ExecutorAgent }> = new Map();
  private completed: TestResult[] = [];

  enqueue(tests: TestCase[]): void {
    // Sort by priority
    const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    const sorted = [...tests].sort((a, b) =>
      priorityOrder[a.priority] - priorityOrder[b.priority]
    );
    this.queue.push(...sorted);
  }

  getNext(): TestCase | null {
    return this.queue.shift() || null;
  }

  markRunning(test: TestCase, agent: ExecutorAgent): void {
    this.running.set(test.id, { test, agent });
  }

  markCompleted(result: TestResult): void {
    this.running.delete(result.testId);
    this.completed.push(result);
  }

  requeue(test: TestCase): void {
    this.running.delete(test.id);
    this.queue.unshift(test); // Add to front for retry
  }

  getStats(): SchedulerStats {
    return {
      queued: this.queue.length,
      running: this.running.size,
      completed: this.completed.length,
      passed: this.completed.filter(r => r.status === 'passed').length,
      failed: this.completed.filter(r => r.status === 'failed').length,
    };
  }

  getResults(): TestResult[] {
    return [...this.completed];
  }
}

interface SchedulerStats {
  queued: number;
  running: number;
  completed: number;
  passed: number;
  failed: number;
}

// ============================================
// 5. Multi-Agent Test System
// ============================================

class MultiAgentTestSystem {
  private bus: SystemMessageBus;
  private scheduler: TaskScheduler;
  private agents: Map<string, ExecutorAgent> = new Map();
  private running = false;
  private currentSuite: TestSuite | null = null;

  constructor() {
    this.bus = new SystemMessageBus();
    this.scheduler = new TaskScheduler();
    this.setupMessageHandlers();
  }

  private setupMessageHandlers(): void {
    this.bus.subscribe('test_completed', async (msg) => {
      const result = msg.payload as TestResult;
      this.scheduler.markCompleted(result);
      console.log(`  ✓ ${result.testId}: ${result.status} (${result.duration}ms)`);
    });

    this.bus.subscribe('agent_error', async (msg) => {
      console.error(`  ✗ Agent error: ${msg.payload.error}`);
    });
  }

  registerAgent(agent: ExecutorAgent): void {
    this.agents.set(agent.id, agent);
    console.log(`📦 Agent registered: ${agent.id} [${agent.capabilities.join(', ')}]`);
  }

  async executeSuite(suite: TestSuite): Promise<ExecutionReport> {
    console.log('\n' + '='.repeat(60));
    console.log(`🚀 EXECUTING SUITE: ${suite.name}`);
    console.log('='.repeat(60));

    this.currentSuite = suite;
    this.running = true;
    const startTime = new Date();

    // Enqueue all tests
    this.scheduler.enqueue(suite.tests);
    console.log(`\n📋 Queued ${suite.tests.length} tests\n`);

    // Start execution loop
    await this.runExecutionLoop(suite.config.parallelism);

    const endTime = new Date();
    const results = this.scheduler.getResults();

    const report: ExecutionReport = {
      suiteId: suite.id,
      startTime,
      endTime,
      totalTests: suite.tests.length,
      passed: results.filter(r => r.status === 'passed').length,
      failed: results.filter(r => r.status === 'failed').length,
      skipped: results.filter(r => r.status === 'skipped').length,
      duration: endTime.getTime() - startTime.getTime(),
      results,
    };

    this.running = false;
    this.currentSuite = null;

    return report;
  }

  private async runExecutionLoop(maxParallel: number): Promise<void> {
    const activeExecutions: Promise<void>[] = [];

    while (this.running) {
      const stats = this.scheduler.getStats();

      // Check if done
      if (stats.queued === 0 && stats.running === 0) {
        break;
      }

      // Find available agents and tests
      while (activeExecutions.length < maxParallel && stats.queued > 0) {
        const test = this.scheduler.getNext();
        if (!test) break;

        const agent = this.findAvailableAgent(test);
        if (!agent) {
          this.scheduler.requeue(test);
          break;
        }

        this.scheduler.markRunning(test, agent);

        const execution = this.executeTest(test, agent);
        activeExecutions.push(execution);
      }

      // Wait for at least one to complete
      if (activeExecutions.length > 0) {
        await Promise.race(activeExecutions);
        // Remove completed promises
        for (let i = activeExecutions.length - 1; i >= 0; i--) {
          // Check if promise is settled (simplified)
          activeExecutions.splice(i, 1);
        }
      }

      // Small delay to prevent tight loop
      await new Promise(resolve => setTimeout(resolve, 10));
    }
  }

  private findAvailableAgent(test: TestCase): ExecutorAgent | null {
    for (const agent of this.agents.values()) {
      if (agent.canExecute(test)) {
        return agent;
      }
    }
    return null;
  }

  private async executeTest(test: TestCase, agent: ExecutorAgent): Promise<void> {
    try {
      const result = await agent.execute(test);

      await this.bus.publish({
        id: `msg-${Date.now()}`,
        type: 'test_completed',
        sender: agent.id,
        payload: result,
        timestamp: new Date(),
      });

      // Handle retries
      if (result.status === 'failed' && test.retries > 0) {
        const retryTest = { ...test, retries: test.retries - 1 };
        this.scheduler.enqueue([retryTest]);
      }
    } catch (error) {
      await this.bus.publish({
        id: `msg-${Date.now()}`,
        type: 'agent_error',
        sender: agent.id,
        payload: { error: (error as Error).message, testId: test.id },
        timestamp: new Date(),
      });
    }
  }

  getSystemStatus(): SystemStatus {
    const agentStatuses = Array.from(this.agents.values()).map(a => ({
      id: a.id,
      status: a.status,
      capabilities: a.capabilities,
    }));

    return {
      running: this.running,
      currentSuite: this.currentSuite?.name || null,
      agents: agentStatuses,
      scheduler: this.scheduler.getStats(),
    };
  }
}

interface SystemStatus {
  running: boolean;
  currentSuite: string | null;
  agents: { id: string; status: string; capabilities: string[] }[];
  scheduler: SchedulerStats;
}

// ============================================
// 6. Report Generator
// ============================================

class ReportGenerator {
  generateConsoleReport(report: ExecutionReport): void {
    console.log('\n' + '='.repeat(60));
    console.log('📊 EXECUTION REPORT');
    console.log('='.repeat(60));

    console.log(`\n📋 Suite: ${report.suiteId}`);
    console.log(`⏱️  Duration: ${(report.duration / 1000).toFixed(2)}s`);

    console.log('\n📈 Results:');
    console.log(`   Total:   ${report.totalTests}`);
    console.log(`   ✅ Passed:  ${report.passed}`);
    console.log(`   ❌ Failed:  ${report.failed}`);
    console.log(`   ⏭️  Skipped: ${report.skipped}`);

    const passRate = (report.passed / report.totalTests * 100).toFixed(1);
    console.log(`\n📊 Pass Rate: ${passRate}%`);

    if (report.failed > 0) {
      console.log('\n❌ Failed Tests:');
      report.results
        .filter(r => r.status === 'failed')
        .forEach(r => console.log(`   - ${r.testId}: ${r.error}`));
    }

    console.log('\n' + '='.repeat(60));
  }

  generateJSONReport(report: ExecutionReport): string {
    return JSON.stringify(report, null, 2);
  }

  generateMarkdownReport(report: ExecutionReport): string {
    const passRate = (report.passed / report.totalTests * 100).toFixed(1);

    return `# Test Execution Report

## Summary
- **Suite**: ${report.suiteId}
- **Duration**: ${(report.duration / 1000).toFixed(2)}s
- **Pass Rate**: ${passRate}%

## Results
| Metric | Count |
|--------|-------|
| Total | ${report.totalTests} |
| Passed | ${report.passed} |
| Failed | ${report.failed} |
| Skipped | ${report.skipped} |

## Failed Tests
${report.results
  .filter(r => r.status === 'failed')
  .map(r => `- **${r.testId}**: ${r.error}`)
  .join('\n') || 'None'}
`;
  }
}

// ============================================
// 7. Example Usage
// ============================================

async function exampleCompleteSystem() {
  console.log('='.repeat(60));
  console.log('🤖 COMPLETE MULTI-AGENT TESTING SYSTEM');
  console.log('='.repeat(60));

  // Create system
  const system = new MultiAgentTestSystem();

  // Register agents with different capabilities
  system.registerAgent(new ExecutorAgent('agent-e2e-1', ['e2e', 'integration']));
  system.registerAgent(new ExecutorAgent('agent-e2e-2', ['e2e', 'integration']));
  system.registerAgent(new ExecutorAgent('agent-api-1', ['api', 'unit']));
  system.registerAgent(new ExecutorAgent('agent-api-2', ['api', 'unit']));
  system.registerAgent(new ExecutorAgent('agent-perf-1', ['performance']));

  // Create test suite
  const suite: TestSuite = {
    id: 'SUITE-001',
    name: 'Smoke Test Suite',
    config: {
      parallelism: 4,
      environment: 'staging',
      retryFailedTests: true,
    },
    tests: [
      { id: 'TEST-001', name: 'Login Flow', type: 'e2e', priority: 'critical', timeout: 30000, retries: 2, tags: ['auth'] },
      { id: 'TEST-002', name: 'User API', type: 'api', priority: 'high', timeout: 10000, retries: 1, tags: ['api'] },
      { id: 'TEST-003', name: 'Dashboard Load', type: 'e2e', priority: 'high', timeout: 20000, retries: 1, tags: ['ui'] },
      { id: 'TEST-004', name: 'Search API', type: 'api', priority: 'medium', timeout: 5000, retries: 1, tags: ['api'] },
      { id: 'TEST-005', name: 'Checkout Flow', type: 'e2e', priority: 'critical', timeout: 45000, retries: 2, tags: ['checkout'] },
      { id: 'TEST-006', name: 'Payment API', type: 'api', priority: 'critical', timeout: 10000, retries: 2, tags: ['payment'] },
      { id: 'TEST-007', name: 'Load Test', type: 'performance', priority: 'low', timeout: 60000, retries: 0, tags: ['perf'] },
      { id: 'TEST-008', name: 'Profile Update', type: 'e2e', priority: 'medium', timeout: 15000, retries: 1, tags: ['profile'] },
      { id: 'TEST-009', name: 'Notification API', type: 'api', priority: 'low', timeout: 5000, retries: 1, tags: ['api'] },
      { id: 'TEST-010', name: 'Settings Page', type: 'e2e', priority: 'low', timeout: 10000, retries: 1, tags: ['settings'] },
    ],
  };

  // Execute suite
  const report = await system.executeSuite(suite);

  // Generate reports
  const reporter = new ReportGenerator();
  reporter.generateConsoleReport(report);

  // Show system status
  console.log('\n📊 Final System Status:');
  const status = system.getSystemStatus();
  console.log(`   Running: ${status.running}`);
  console.log(`   Agents: ${status.agents.length}`);
  status.agents.forEach(a =>
    console.log(`   - ${a.id}: ${a.status}`)
  );
}

// Run example
exampleCompleteSystem().catch(console.error);

/**
 * EXERCISE:
 * 1. Add real browser automation
 * 2. Implement test sharding
 * 3. Add cloud agent support
 * 4. Create visual regression
 * 5. Implement test impact analysis
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you ensure test isolation in multi-agent systems?
 * A1: Use separate test data per agent, implement
 *     database transactions with rollback, use
 *     containerized environments, and namespace
 *     all test artifacts.
 *
 * Q2: How do you handle flaky tests in distributed execution?
 * A2: Implement automatic retries, quarantine flaky
 *     tests, use consensus from multiple runs, and
 *     track flakiness metrics over time.
 */

/**
 * LEARNING:
 * - Multi-agent systems scale testing
 * - Message bus enables loose coupling
 * - Task scheduling optimizes throughput
 * - Comprehensive reporting aids debugging
 *
 * ONE LINER:
 * "Complete multi-agent: The future of test automation at scale."
 */

export { MultiAgentTestSystem, ExecutorAgent, TaskScheduler, ReportGenerator };
