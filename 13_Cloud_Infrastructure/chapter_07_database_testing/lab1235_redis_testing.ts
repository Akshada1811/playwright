/**
 * Lab 1235: Redis Testing for Test Automation
 *
 * CONCEPT:
 * Redis is an in-memory data store used for caching, sessions, and
 * real-time features. Testing Redis involves verifying key-value
 * operations, TTL behavior, and pub/sub messaging.
 *
 * BULLET POINTS:
 * - Key-value operations
 * - TTL and expiration testing
 * - Data structures (lists, sets, hashes)
 * - Pub/Sub testing
 * - Cache invalidation
 *
 * EXAMPLES:
 * - Session storage testing
 * - Cache hit/miss verification
 * - Pub/Sub message delivery
 */

// ============================================
// 1. Redis Test Configuration
// ============================================

interface RedisConfig {
  host: string;
  port: number;
  password?: string;
  db?: number;
}

const TEST_REDIS_CONFIG: RedisConfig = {
  host: 'localhost',
  port: 6379,
  db: 15, // Use separate DB for tests
};

// ============================================
// 2. Redis Test Helper
// ============================================

class RedisTestHelper {
  private config: RedisConfig;
  private connected: boolean = false;
  private mockData: Map<string, { value: any; ttl?: number; createdAt: number }> = new Map();

  constructor(config: RedisConfig = TEST_REDIS_CONFIG) {
    this.config = config;
  }

  // Connect to Redis
  async connect(): Promise<void> {
    console.log(`🔗 Connecting to Redis at ${this.config.host}:${this.config.port}...`);
    this.connected = true;
    console.log('   ✅ Connected');
  }

  // SET command
  async set(key: string, value: any, ttlSeconds?: number): Promise<void> {
    if (!this.connected) throw new Error('Not connected');
    this.mockData.set(key, {
      value,
      ttl: ttlSeconds,
      createdAt: Date.now(),
    });
    console.log(`📝 SET ${key} = ${JSON.stringify(value).slice(0, 30)}...`);
  }

  // GET command
  async get(key: string): Promise<any | null> {
    const data = this.mockData.get(key);
    if (!data) return null;

    // Check TTL
    if (data.ttl) {
      const elapsed = (Date.now() - data.createdAt) / 1000;
      if (elapsed > data.ttl) {
        this.mockData.delete(key);
        return null;
      }
    }

    return data.value;
  }

  // DEL command
  async del(key: string): Promise<boolean> {
    const existed = this.mockData.has(key);
    this.mockData.delete(key);
    console.log(`🗑️ DEL ${key}: ${existed ? 'deleted' : 'not found'}`);
    return existed;
  }

  // EXISTS command
  async exists(key: string): Promise<boolean> {
    return this.mockData.has(key);
  }

  // TTL command
  async ttl(key: string): Promise<number> {
    const data = this.mockData.get(key);
    if (!data) return -2; // Key doesn't exist
    if (!data.ttl) return -1; // No TTL

    const elapsed = (Date.now() - data.createdAt) / 1000;
    return Math.max(0, data.ttl - elapsed);
  }

  // HSET - Hash set
  async hset(key: string, field: string, value: any): Promise<void> {
    const existing = this.mockData.get(key)?.value || {};
    existing[field] = value;
    this.mockData.set(key, { value: existing, createdAt: Date.now() });
  }

  // HGET - Hash get
  async hget(key: string, field: string): Promise<any | null> {
    const data = this.mockData.get(key);
    return data?.value?.[field] ?? null;
  }

  // LPUSH - List push
  async lpush(key: string, ...values: any[]): Promise<number> {
    const existing = this.mockData.get(key)?.value || [];
    existing.unshift(...values);
    this.mockData.set(key, { value: existing, createdAt: Date.now() });
    return existing.length;
  }

  // LRANGE - List range
  async lrange(key: string, start: number, stop: number): Promise<any[]> {
    const data = this.mockData.get(key);
    if (!data) return [];
    return data.value.slice(start, stop === -1 ? undefined : stop + 1);
  }

  // FLUSHDB - Clear database
  async flushdb(): Promise<void> {
    this.mockData.clear();
    console.log('🧹 FLUSHDB: Database cleared');
  }

  // Disconnect
  async disconnect(): Promise<void> {
    console.log('🔌 Disconnecting from Redis...');
    this.connected = false;
    console.log('   ✅ Disconnected');
  }
}

// ============================================
// 3. Redis Test Scenarios
// ============================================

interface RedisTestScenario {
  name: string;
  description: string;
  commands: string[];
}

const REDIS_TEST_SCENARIOS: RedisTestScenario[] = [
  {
    name: 'Session Storage',
    description: 'Store and retrieve user session',
    commands: ['SET session:user123 {...}', 'EXPIRE session:user123 3600', 'GET session:user123'],
  },
  {
    name: 'Cache Hit/Miss',
    description: 'Test cache behavior',
    commands: ['GET cache:key (miss)', 'SET cache:key value', 'GET cache:key (hit)'],
  },
  {
    name: 'Rate Limiting',
    description: 'Track API rate limits',
    commands: ['INCR rate:ip:127.0.0.1', 'EXPIRE rate:ip:127.0.0.1 60', 'GET rate:ip:127.0.0.1'],
  },
  {
    name: 'Leaderboard',
    description: 'Sorted set for rankings',
    commands: ['ZADD leaderboard 100 player1', 'ZADD leaderboard 150 player2', 'ZREVRANGE leaderboard 0 9'],
  },
];

// ============================================
// 4. Example Usage
// ============================================

async function exampleRedisTesting(): Promise<void> {
  console.log('='.repeat(50));
  console.log('🔴 REDIS TESTING');
  console.log('='.repeat(50));

  // Helper demo
  console.log('\n1️⃣ Redis Helper Demo:\n');
  const redis = new RedisTestHelper();
  await redis.connect();

  // Basic operations
  await redis.set('user:1', { name: 'Test User', email: 'test@example.com' }, 3600);
  const user = await redis.get('user:1');
  console.log(`   Retrieved: ${JSON.stringify(user)}`);

  // Test scenarios
  console.log('\n2️⃣ Test Scenarios:\n');
  REDIS_TEST_SCENARIOS.slice(0, 3).forEach(scenario => {
    console.log(`   ${scenario.name}`);
    console.log(`     ${scenario.description}`);
  });

  await redis.flushdb();
  await redis.disconnect();
}

// Run example
exampleRedisTesting();

/**
 * EXERCISE:
 * 1. Set up Redis test connection
 * 2. Test key-value operations
 * 3. Test TTL expiration
 * 4. Test data structures (lists, sets, hashes)
 * 5. Test cache invalidation
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you test Redis TTL?
 * A1: Set key with short TTL, verify exists, wait, verify expired.
 *     Use mock time or small TTLs for fast tests.
 *
 * Q2: How do you isolate Redis tests?
 * A2: Use separate DB number (SELECT 15), FLUSHDB before tests,
 *     or use Redis container per test run.
 */

/**
 * LEARNING:
 * - Use separate Redis DB for tests (SELECT 15)
 * - Test TTL behavior with short expiration times
 * - Verify cache invalidation on data changes
 * - FLUSHDB for clean test environment
 *
 * ONE LINER:
 * "Redis testing: Fast data, fast tests."
 */

export { RedisTestHelper, REDIS_TEST_SCENARIOS, TEST_REDIS_CONFIG };
