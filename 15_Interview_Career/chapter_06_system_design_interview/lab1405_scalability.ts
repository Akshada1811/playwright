/**
 * Lab 1405: Scalability Patterns for Test Infrastructure
 *
 * CONCEPT:
 * Scalability ensures test infrastructure handles growing workloads.
 * Understanding horizontal/vertical scaling, sharding, and caching
 * is essential for designing robust test platforms.
 *
 * BULLET POINTS:
 * - Horizontal vs vertical scaling
 * - Database sharding strategies
 * - Caching patterns
 * - Load balancing
 * - Auto-scaling policies
 *
 * EXAMPLES:
 * - Scale test executors
 * - Shard test results database
 * - Cache test configurations
 */

// ============================================
// 1. Scaling Concepts
// ============================================

interface ScalingStrategy {
  name: string;
  type: 'horizontal' | 'vertical';
  description: string;
  pros: string[];
  cons: string[];
  useCase: string;
}

const SCALING_STRATEGIES: ScalingStrategy[] = [
  {
    name: 'Horizontal Scaling (Scale Out)',
    type: 'horizontal',
    description: 'Add more machines to distribute load',
    pros: [
      'Near-linear scalability',
      'High availability',
      'Cost-effective at scale',
      'No single point of failure',
    ],
    cons: [
      'Distributed system complexity',
      'Data consistency challenges',
      'Network overhead',
    ],
    useCase: 'Test executors, stateless services',
  },
  {
    name: 'Vertical Scaling (Scale Up)',
    type: 'vertical',
    description: 'Add more resources to existing machine',
    pros: [
      'Simple implementation',
      'No distributed complexity',
      'Strong consistency',
    ],
    cons: [
      'Hardware limits',
      'Single point of failure',
      'Expensive at scale',
      'Downtime for upgrades',
    ],
    useCase: 'Databases, legacy systems',
  },
];

// ============================================
// 2. Load Balancing
// ============================================

interface LoadBalancer {
  algorithm: string;
  description: string;
  bestFor: string;
}

const LOAD_BALANCING_ALGORITHMS: LoadBalancer[] = [
  {
    algorithm: 'Round Robin',
    description: 'Distribute requests sequentially to each server',
    bestFor: 'Homogeneous servers, stateless requests',
  },
  {
    algorithm: 'Weighted Round Robin',
    description: 'Distribute based on server capacity weights',
    bestFor: 'Heterogeneous servers',
  },
  {
    algorithm: 'Least Connections',
    description: 'Route to server with fewest active connections',
    bestFor: 'Long-running requests, varying load',
  },
  {
    algorithm: 'IP Hash',
    description: 'Route based on client IP hash',
    bestFor: 'Session affinity, stateful applications',
  },
  {
    algorithm: 'Least Response Time',
    description: 'Route to fastest responding server',
    bestFor: 'Performance-critical applications',
  },
];

class TestExecutorLoadBalancer {
  private executors: ExecutorNode[] = [];
  private algorithm: string;
  private currentIndex = 0;

  constructor(algorithm = 'least-connections') {
    this.algorithm = algorithm;
  }

  addExecutor(executor: ExecutorNode): void {
    this.executors.push(executor);
  }

  removeExecutor(executorId: string): void {
    this.executors = this.executors.filter(e => e.id !== executorId);
  }

  selectExecutor(testType: string): ExecutorNode | null {
    const capable = this.executors.filter(e =>
      e.status === 'healthy' && e.capabilities.includes(testType)
    );

    if (capable.length === 0) return null;

    switch (this.algorithm) {
      case 'round-robin':
        return this.roundRobin(capable);
      case 'least-connections':
        return this.leastConnections(capable);
      case 'weighted':
        return this.weighted(capable);
      default:
        return capable[0];
    }
  }

  private roundRobin(executors: ExecutorNode[]): ExecutorNode {
    this.currentIndex = (this.currentIndex + 1) % executors.length;
    return executors[this.currentIndex];
  }

  private leastConnections(executors: ExecutorNode[]): ExecutorNode {
    return executors.reduce((min, e) =>
      e.activeConnections < min.activeConnections ? e : min
    );
  }

  private weighted(executors: ExecutorNode[]): ExecutorNode {
    const totalWeight = executors.reduce((sum, e) => sum + e.weight, 0);
    let random = Math.random() * totalWeight;

    for (const executor of executors) {
      random -= executor.weight;
      if (random <= 0) return executor;
    }

    return executors[0];
  }
}

interface ExecutorNode {
  id: string;
  status: 'healthy' | 'unhealthy' | 'draining';
  capabilities: string[];
  activeConnections: number;
  weight: number;
}

// ============================================
// 3. Database Sharding
// ============================================

interface ShardingStrategy {
  name: string;
  description: string;
  pros: string[];
  cons: string[];
  example: string;
}

const SHARDING_STRATEGIES: ShardingStrategy[] = [
  {
    name: 'Range-Based Sharding',
    description: 'Partition data by value ranges',
    pros: ['Simple implementation', 'Range queries efficient'],
    cons: ['Hotspots possible', 'Rebalancing difficult'],
    example: 'Shard by date: Jan-Mar → Shard1, Apr-Jun → Shard2',
  },
  {
    name: 'Hash-Based Sharding',
    description: 'Partition by hash of key',
    pros: ['Even distribution', 'No hotspots'],
    cons: ['Range queries inefficient', 'Adding shards complex'],
    example: 'hash(testId) % numShards → target shard',
  },
  {
    name: 'Directory-Based Sharding',
    description: 'Lookup table maps keys to shards',
    pros: ['Flexible', 'Easy rebalancing'],
    cons: ['Lookup overhead', 'Single point of failure'],
    example: 'Lookup service: projectId → shardId',
  },
  {
    name: 'Geographic Sharding',
    description: 'Partition by geographic region',
    pros: ['Low latency', 'Data locality'],
    cons: ['Cross-region queries complex'],
    example: 'US tests → US shard, EU tests → EU shard',
  },
];

class TestResultShardRouter {
  private shards: Map<number, ShardInfo> = new Map();
  private numShards: number;

  constructor(numShards: number) {
    this.numShards = numShards;
    for (let i = 0; i < numShards; i++) {
      this.shards.set(i, {
        id: i,
        host: `shard-${i}.db.internal`,
        status: 'active',
      });
    }
  }

  // Hash-based routing
  getShardForTest(testId: string): ShardInfo {
    const hash = this.hashString(testId);
    const shardId = hash % this.numShards;
    return this.shards.get(shardId)!;
  }

  // Range-based routing by date
  getShardForDate(date: Date): ShardInfo {
    const month = date.getMonth();
    const shardId = Math.floor(month / 3) % this.numShards; // Quarterly
    return this.shards.get(shardId)!;
  }

  private hashString(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash);
  }

  getAllShards(): ShardInfo[] {
    return Array.from(this.shards.values());
  }
}

interface ShardInfo {
  id: number;
  host: string;
  status: 'active' | 'readonly' | 'offline';
}

// ============================================
// 4. Caching Strategies
// ============================================

interface CacheStrategy {
  name: string;
  description: string;
  hitRatio: string;
  consistency: string;
  useCase: string;
}

const CACHING_STRATEGIES: CacheStrategy[] = [
  {
    name: 'Cache-Aside (Lazy Loading)',
    description: 'App checks cache, loads from DB on miss',
    hitRatio: 'Varies',
    consistency: 'Eventually consistent',
    useCase: 'Read-heavy, tolerates stale data',
  },
  {
    name: 'Write-Through',
    description: 'Write to cache and DB simultaneously',
    hitRatio: 'High',
    consistency: 'Strong',
    useCase: 'Write-heavy, needs consistency',
  },
  {
    name: 'Write-Behind (Write-Back)',
    description: 'Write to cache, async write to DB',
    hitRatio: 'High',
    consistency: 'Eventually consistent',
    useCase: 'High write throughput',
  },
  {
    name: 'Read-Through',
    description: 'Cache loads from DB on miss automatically',
    hitRatio: 'High after warm-up',
    consistency: 'Eventually consistent',
    useCase: 'Simplify application code',
  },
];

class TestConfigCache {
  private cache: Map<string, CacheEntry> = new Map();
  private maxSize: number;
  private ttlMs: number;

  constructor(maxSize = 1000, ttlMs = 300000) {
    this.maxSize = maxSize;
    this.ttlMs = ttlMs;
  }

  get(key: string): any | null {
    const entry = this.cache.get(key);

    if (!entry) {
      return null; // Cache miss
    }

    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null; // Expired
    }

    entry.lastAccessed = Date.now();
    entry.hits++;
    return entry.value;
  }

  set(key: string, value: any): void {
    // Evict if at capacity
    if (this.cache.size >= this.maxSize) {
      this.evictLRU();
    }

    this.cache.set(key, {
      value,
      createdAt: Date.now(),
      expiresAt: Date.now() + this.ttlMs,
      lastAccessed: Date.now(),
      hits: 0,
    });
  }

  private evictLRU(): void {
    let oldest: string | null = null;
    let oldestTime = Infinity;

    for (const [key, entry] of this.cache) {
      if (entry.lastAccessed < oldestTime) {
        oldestTime = entry.lastAccessed;
        oldest = key;
      }
    }

    if (oldest) {
      this.cache.delete(oldest);
    }
  }

  getStats(): CacheStats {
    let totalHits = 0;
    let expired = 0;
    const now = Date.now();

    for (const entry of this.cache.values()) {
      totalHits += entry.hits;
      if (now > entry.expiresAt) expired++;
    }

    return {
      size: this.cache.size,
      maxSize: this.maxSize,
      totalHits,
      expired,
    };
  }

  clear(): void {
    this.cache.clear();
  }
}

interface CacheEntry {
  value: any;
  createdAt: number;
  expiresAt: number;
  lastAccessed: number;
  hits: number;
}

interface CacheStats {
  size: number;
  maxSize: number;
  totalHits: number;
  expired: number;
}

// ============================================
// 5. Auto-Scaling
// ============================================

interface AutoScalingPolicy {
  name: string;
  metric: string;
  scaleUpThreshold: number;
  scaleDownThreshold: number;
  cooldownSeconds: number;
  minInstances: number;
  maxInstances: number;
}

class AutoScaler {
  private policy: AutoScalingPolicy;
  private currentInstances: number;
  private lastScaleTime: Date | null = null;

  constructor(policy: AutoScalingPolicy) {
    this.policy = policy;
    this.currentInstances = policy.minInstances;
  }

  evaluate(currentMetric: number): ScalingDecision {
    const now = new Date();

    // Check cooldown
    if (this.lastScaleTime) {
      const elapsed = (now.getTime() - this.lastScaleTime.getTime()) / 1000;
      if (elapsed < this.policy.cooldownSeconds) {
        return { action: 'none', reason: 'In cooldown period' };
      }
    }

    // Scale up
    if (currentMetric > this.policy.scaleUpThreshold) {
      if (this.currentInstances < this.policy.maxInstances) {
        this.currentInstances++;
        this.lastScaleTime = now;
        return {
          action: 'scale-up',
          reason: `${this.policy.metric} (${currentMetric}) > threshold (${this.policy.scaleUpThreshold})`,
          newCount: this.currentInstances,
        };
      }
      return { action: 'none', reason: 'At max instances' };
    }

    // Scale down
    if (currentMetric < this.policy.scaleDownThreshold) {
      if (this.currentInstances > this.policy.minInstances) {
        this.currentInstances--;
        this.lastScaleTime = now;
        return {
          action: 'scale-down',
          reason: `${this.policy.metric} (${currentMetric}) < threshold (${this.policy.scaleDownThreshold})`,
          newCount: this.currentInstances,
        };
      }
      return { action: 'none', reason: 'At min instances' };
    }

    return { action: 'none', reason: 'Within thresholds' };
  }

  getCurrentInstances(): number {
    return this.currentInstances;
  }
}

interface ScalingDecision {
  action: 'scale-up' | 'scale-down' | 'none';
  reason: string;
  newCount?: number;
}

// ============================================
// 6. Example Usage
// ============================================

function exampleScalability(): void {
  console.log('='.repeat(60));
  console.log('📈 SCALABILITY PATTERNS');
  console.log('='.repeat(60));

  // 1. Load Balancing
  console.log('\n1️⃣ Load Balancing:\n');

  const lb = new TestExecutorLoadBalancer('least-connections');
  lb.addExecutor({ id: 'exec-1', status: 'healthy', capabilities: ['e2e'], activeConnections: 5, weight: 1 });
  lb.addExecutor({ id: 'exec-2', status: 'healthy', capabilities: ['e2e'], activeConnections: 2, weight: 1 });
  lb.addExecutor({ id: 'exec-3', status: 'healthy', capabilities: ['api'], activeConnections: 3, weight: 1 });

  const selected = lb.selectExecutor('e2e');
  console.log(`   Selected executor: ${selected?.id} (${selected?.activeConnections} connections)`);

  // 2. Sharding
  console.log('\n2️⃣ Database Sharding:\n');

  const router = new TestResultShardRouter(4);
  const testIds = ['TEST-001', 'TEST-002', 'TEST-003', 'TEST-100'];

  testIds.forEach(id => {
    const shard = router.getShardForTest(id);
    console.log(`   ${id} → ${shard.host}`);
  });

  // 3. Caching
  console.log('\n3️⃣ Caching:\n');

  const cache = new TestConfigCache(100, 60000);
  cache.set('config:project-1', { parallel: 4, retries: 2 });
  cache.set('config:project-2', { parallel: 8, retries: 1 });

  const config = cache.get('config:project-1');
  console.log(`   Cache hit: ${JSON.stringify(config)}`);
  console.log(`   Cache stats: ${JSON.stringify(cache.getStats())}`);

  // 4. Auto-Scaling
  console.log('\n4️⃣ Auto-Scaling:\n');

  const scaler = new AutoScaler({
    name: 'test-executors',
    metric: 'cpu_utilization',
    scaleUpThreshold: 80,
    scaleDownThreshold: 30,
    cooldownSeconds: 300,
    minInstances: 2,
    maxInstances: 10,
  });

  const decisions = [
    scaler.evaluate(85), // High CPU
    scaler.evaluate(25), // Low CPU (in cooldown)
  ];

  decisions.forEach((d, i) =>
    console.log(`   Decision ${i + 1}: ${d.action} - ${d.reason}`)
  );
}

// Run example
exampleScalability();

/**
 * EXERCISE:
 * 1. Implement consistent hashing
 * 2. Add cache warming strategy
 * 3. Create predictive auto-scaling
 * 4. Implement circuit breaker
 * 5. Design multi-region scaling
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you scale a test execution platform?
 * A1: Horizontal scaling for executors, sharding for
 *     results DB, caching for configs, auto-scaling
 *     based on queue depth and CPU utilization.
 *
 * Q2: How do you handle database hotspots?
 * A2: Use hash-based sharding for even distribution,
 *     add read replicas, implement caching layer,
 *     and consider time-based partitioning.
 */

/**
 * LEARNING:
 * - Horizontal scaling for stateless services
 * - Sharding for database scalability
 * - Caching reduces database load
 * - Auto-scaling adapts to demand
 *
 * ONE LINER:
 * "Scalability: Design for 10x, implement for 2x."
 */

export { TestExecutorLoadBalancer, TestResultShardRouter, TestConfigCache, AutoScaler };
