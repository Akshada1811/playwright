/**
 * Lab 1111: WebSocket Load Testing
 *
 * CONCEPT:
 * WebSocket servers must handle thousands of concurrent connections.
 * Learn to load test WebSocket applications, measure throughput,
 * identify bottlenecks, and ensure scalability.
 *
 * BULLET POINTS:
 * - Connection load testing
 * - Message throughput testing
 * - Latency measurement
 * - Resource monitoring
 * - Scalability testing
 *
 * EXAMPLES:
 * - Load test scenarios
 * - Metrics collection
 * - Performance analysis
 */

// ============================================
// 1. Load Test Configuration
// ============================================

interface LoadTestConfig {
  targetUrl: string;
  connections: number;
  messagesPerSecond: number;
  duration: number;
  rampUpTime: number;
  messageSize: number;
}

const DEFAULT_LOAD_CONFIG: LoadTestConfig = {
  targetUrl: 'ws://localhost:8080',
  connections: 100,
  messagesPerSecond: 1000,
  duration: 60000,
  rampUpTime: 10000,
  messageSize: 256,
};

// ============================================
// 2. Load Test Metrics
// ============================================

interface LoadTestMetrics {
  totalConnections: number;
  successfulConnections: number;
  failedConnections: number;
  messagesSent: number;
  messagesReceived: number;
  errors: number;
  avgLatency: number;
  p95Latency: number;
  p99Latency: number;
  throughput: number;
  startTime: number;
  endTime: number;
}

class MetricsCollector {
  private latencies: number[] = [];
  private metrics: Partial<LoadTestMetrics> = {
    totalConnections: 0,
    successfulConnections: 0,
    failedConnections: 0,
    messagesSent: 0,
    messagesReceived: 0,
    errors: 0,
  };

  recordConnection(success: boolean): void {
    this.metrics.totalConnections!++;
    if (success) {
      this.metrics.successfulConnections!++;
    } else {
      this.metrics.failedConnections!++;
    }
  }

  recordMessage(sent: boolean): void {
    if (sent) {
      this.metrics.messagesSent!++;
    } else {
      this.metrics.messagesReceived!++;
    }
  }

  recordLatency(latency: number): void {
    this.latencies.push(latency);
  }

  recordError(): void {
    this.metrics.errors!++;
  }

  calculatePercentile(percentile: number): number {
    if (this.latencies.length === 0) return 0;

    const sorted = [...this.latencies].sort((a, b) => a - b);
    const index = Math.ceil((percentile / 100) * sorted.length) - 1;
    return sorted[Math.max(0, index)];
  }

  getMetrics(startTime: number, endTime: number): LoadTestMetrics {
    const duration = (endTime - startTime) / 1000;
    const avgLatency = this.latencies.length > 0
      ? this.latencies.reduce((a, b) => a + b, 0) / this.latencies.length
      : 0;

    return {
      ...this.metrics as LoadTestMetrics,
      avgLatency: Math.round(avgLatency),
      p95Latency: Math.round(this.calculatePercentile(95)),
      p99Latency: Math.round(this.calculatePercentile(99)),
      throughput: Math.round(this.metrics.messagesSent! / duration),
      startTime,
      endTime,
    };
  }

  reset(): void {
    this.latencies = [];
    this.metrics = {
      totalConnections: 0,
      successfulConnections: 0,
      failedConnections: 0,
      messagesSent: 0,
      messagesReceived: 0,
      errors: 0,
    };
  }
}

// ============================================
// 3. Virtual User Simulator
// ============================================

interface VirtualUser {
  id: string;
  connected: boolean;
  messagesSent: number;
  messagesReceived: number;
}

class VirtualUserPool {
  private users: Map<string, VirtualUser> = new Map();
  private metrics: MetricsCollector;

  constructor(metrics: MetricsCollector) {
    this.metrics = metrics;
  }

  createUser(): VirtualUser {
    const user: VirtualUser = {
      id: Math.random().toString(36).substring(2, 11),
      connected: false,
      messagesSent: 0,
      messagesReceived: 0,
    };
    this.users.set(user.id, user);
    return user;
  }

  async connectUser(user: VirtualUser): Promise<boolean> {
    // Simulate connection
    const success = Math.random() > 0.05; // 95% success rate
    user.connected = success;
    this.metrics.recordConnection(success);
    return success;
  }

  async sendMessage(user: VirtualUser): Promise<number> {
    if (!user.connected) return -1;

    const startTime = Date.now();

    // Simulate message send/receive
    await new Promise(resolve => setTimeout(resolve, Math.random() * 50));

    const latency = Date.now() - startTime;
    user.messagesSent++;
    this.metrics.recordMessage(true);
    this.metrics.recordLatency(latency);

    return latency;
  }

  disconnectUser(user: VirtualUser): void {
    user.connected = false;
    this.users.delete(user.id);
  }

  getActiveUsers(): number {
    return Array.from(this.users.values()).filter(u => u.connected).length;
  }

  disconnectAll(): void {
    this.users.forEach(user => user.connected = false);
    this.users.clear();
  }
}

// ============================================
// 4. Load Test Runner
// ============================================

class WebSocketLoadTestRunner {
  private config: LoadTestConfig;
  private metrics: MetricsCollector;
  private userPool: VirtualUserPool;
  private running: boolean = false;

  constructor(config: Partial<LoadTestConfig> = {}) {
    this.config = { ...DEFAULT_LOAD_CONFIG, ...config };
    this.metrics = new MetricsCollector();
    this.userPool = new VirtualUserPool(this.metrics);
  }

  async run(): Promise<LoadTestMetrics> {
    this.running = true;
    const startTime = Date.now();

    console.log(`Starting load test with ${this.config.connections} connections`);

    // Ramp up connections
    await this.rampUp();

    // Run test
    await this.runTest();

    // Cleanup
    this.userPool.disconnectAll();

    const endTime = Date.now();
    this.running = false;

    return this.metrics.getMetrics(startTime, endTime);
  }

  private async rampUp(): Promise<void> {
    const connectionsPerStep = Math.ceil(this.config.connections / 10);
    const stepDelay = this.config.rampUpTime / 10;

    for (let i = 0; i < 10 && this.running; i++) {
      const usersToCreate = Math.min(
        connectionsPerStep,
        this.config.connections - this.userPool.getActiveUsers()
      );

      for (let j = 0; j < usersToCreate; j++) {
        const user = this.userPool.createUser();
        await this.userPool.connectUser(user);
      }

      console.log(`Ramp up: ${this.userPool.getActiveUsers()} connections`);
      await new Promise(resolve => setTimeout(resolve, stepDelay));
    }
  }

  private async runTest(): Promise<void> {
    const endTime = Date.now() + this.config.duration;

    while (Date.now() < endTime && this.running) {
      // Send messages from random users
      const users = Array.from((this.userPool as unknown as { users: Map<string, VirtualUser> }).users?.values() || []);
      const activeUsers = users.filter(u => u.connected);

      if (activeUsers.length > 0) {
        const user = activeUsers[Math.floor(Math.random() * activeUsers.length)];
        await this.userPool.sendMessage(user);
      }

      // Small delay to control message rate
      await new Promise(resolve => setTimeout(resolve, 10));
    }
  }

  stop(): void {
    this.running = false;
  }
}

// ============================================
// 5. Load Test Scenarios
// ============================================

interface LoadTestScenario {
  name: string;
  description: string;
  config: Partial<LoadTestConfig>;
}

const LOAD_TEST_SCENARIOS: LoadTestScenario[] = [
  {
    name: 'Baseline',
    description: 'Normal load with 100 connections',
    config: { connections: 100, messagesPerSecond: 100 },
  },
  {
    name: 'Peak Load',
    description: 'High load with 1000 connections',
    config: { connections: 1000, messagesPerSecond: 5000 },
  },
  {
    name: 'Stress Test',
    description: 'Extreme load to find breaking point',
    config: { connections: 5000, messagesPerSecond: 10000 },
  },
  {
    name: 'Endurance',
    description: 'Long-running test for stability',
    config: { connections: 500, duration: 3600000 },
  },
];

// ============================================
// 6. Example Usage
// ============================================

function exampleLoadTesting(): void {
  console.log('='.repeat(60));
  console.log('📊 WEBSOCKET LOAD TESTING');
  console.log('='.repeat(60));

  // 1. Metrics collector
  console.log('\n1️⃣ Metrics Collection:\n');
  const metrics = new MetricsCollector();
  metrics.recordConnection(true);
  metrics.recordMessage(true);
  metrics.recordLatency(50);
  metrics.recordLatency(100);
  metrics.recordLatency(150);
  console.log(`   P95 Latency: ${metrics.calculatePercentile(95)}ms`);

  // 2. Virtual users
  console.log('\n2️⃣ Virtual User Pool:\n');
  const pool = new VirtualUserPool(metrics);
  const user = pool.createUser();
  console.log(`   Created user: ${user.id}`);
  console.log(`   Active users: ${pool.getActiveUsers()}`);

  // 3. Load test scenarios
  console.log('\n3️⃣ Load Test Scenarios:\n');
  LOAD_TEST_SCENARIOS.forEach(s => {
    console.log(`   ${s.name}: ${s.description}`);
  });

  // 4. Configuration
  console.log('\n4️⃣ Default Configuration:\n');
  console.log(`   Connections: ${DEFAULT_LOAD_CONFIG.connections}`);
  console.log(`   Messages/sec: ${DEFAULT_LOAD_CONFIG.messagesPerSecond}`);
  console.log(`   Duration: ${DEFAULT_LOAD_CONFIG.duration}ms`);

  // 5. Sample metrics
  console.log('\n5️⃣ Sample Metrics:\n');
  const sampleMetrics = metrics.getMetrics(Date.now() - 60000, Date.now());
  console.log(`   Total connections: ${sampleMetrics.totalConnections}`);
  console.log(`   Messages sent: ${sampleMetrics.messagesSent}`);
  console.log(`   Avg latency: ${sampleMetrics.avgLatency}ms`);
}

// Run example
exampleLoadTesting();

/**
 * EXERCISE:
 * 1. Configure load test scenarios
 * 2. Collect performance metrics
 * 3. Analyze latency percentiles
 * 4. Test connection limits
 * 5. Monitor resource usage
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What metrics matter for WebSocket load testing?
 * A1: Connection success rate, message throughput,
 *     latency percentiles (p95, p99), error rate,
 *     and resource utilization.
 *
 * Q2: How to find the breaking point?
 * A2: Gradually increase load until errors spike
 *     or latency becomes unacceptable. Monitor
 *     server resources during the test.
 */

/**
 * LEARNING:
 * - Test with realistic load patterns
 * - Measure latency percentiles
 * - Monitor server resources
 * - Find breaking points
 *
 * ONE LINER:
 * "Load testing reveals how your WebSocket server behaves under pressure."
 */

export { WebSocketLoadTestRunner, MetricsCollector, LOAD_TEST_SCENARIOS };
