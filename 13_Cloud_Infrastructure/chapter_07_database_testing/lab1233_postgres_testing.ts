/**
 * Lab 1233: PostgreSQL Testing for Test Automation
 *
 * CONCEPT:
 * PostgreSQL is a powerful relational database. Testing involves verifying
 * data persistence, query correctness, and performance. E2E tests often
 * need to set up and verify database state.
 *
 * BULLET POINTS:
 * - Database connection and pooling
 * - Test data setup and teardown
 * - Query verification
 * - Transaction testing
 * - Performance benchmarking
 *
 * EXAMPLES:
 * - CRUD operation tests
 * - Transaction rollback tests
 * - Query performance tests
 */

// ============================================
// 1. PostgreSQL Test Connection
// ============================================

interface PostgresConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
  ssl?: boolean;
}

const TEST_POSTGRES_CONFIG: PostgresConfig = {
  host: 'localhost',
  port: 5432,
  database: 'test_db',
  user: 'test_user',
  password: 'test_pass',
  ssl: false,
};

// ============================================
// 2. PostgreSQL Test Helper
// ============================================

class PostgresTestHelper {
  private config: PostgresConfig;
  private connected: boolean = false;

  constructor(config: PostgresConfig = TEST_POSTGRES_CONFIG) {
    this.config = config;
  }

  // Connect to database
  async connect(): Promise<void> {
    console.log(`🔗 Connecting to PostgreSQL at ${this.config.host}:${this.config.port}...`);
    // In real implementation: await pool.connect()
    this.connected = true;
    console.log('   ✅ Connected');
  }

  // Execute query
  async query<T>(sql: string, params: any[] = []): Promise<T[]> {
    if (!this.connected) throw new Error('Not connected');
    console.log(`📝 Executing: ${sql.slice(0, 50)}...`);
    // In real implementation: return await pool.query(sql, params)
    return [] as T[];
  }

  // Execute in transaction
  async transaction<T>(callback: () => Promise<T>): Promise<T> {
    console.log('🔄 BEGIN TRANSACTION');
    try {
      await this.query('BEGIN');
      const result = await callback();
      await this.query('COMMIT');
      console.log('   ✅ COMMIT');
      return result;
    } catch (error) {
      await this.query('ROLLBACK');
      console.log('   ❌ ROLLBACK');
      throw error;
    }
  }

  // Setup test data
  async setupTestData(tableName: string, data: Record<string, any>[]): Promise<void> {
    console.log(`📦 Setting up test data in ${tableName}...`);
    for (const row of data) {
      const columns = Object.keys(row).join(', ');
      const values = Object.values(row);
      const placeholders = values.map((_, i) => `$${i + 1}`).join(', ');
      await this.query(`INSERT INTO ${tableName} (${columns}) VALUES (${placeholders})`, values);
    }
    console.log(`   ✅ Inserted ${data.length} rows`);
  }

  // Clean up test data
  async cleanupTestData(tableName: string, condition?: string): Promise<void> {
    console.log(`🧹 Cleaning up ${tableName}...`);
    const sql = condition
      ? `DELETE FROM ${tableName} WHERE ${condition}`
      : `TRUNCATE TABLE ${tableName} CASCADE`;
    await this.query(sql);
    console.log('   ✅ Cleaned');
  }

  // Verify row exists
  async verifyRowExists(
    tableName: string,
    conditions: Record<string, any>
  ): Promise<boolean> {
    const whereClause = Object.keys(conditions)
      .map((k, i) => `${k} = $${i + 1}`)
      .join(' AND ');
    const sql = `SELECT 1 FROM ${tableName} WHERE ${whereClause} LIMIT 1`;
    const result = await this.query(sql, Object.values(conditions));
    return result.length > 0;
  }

  // Disconnect
  async disconnect(): Promise<void> {
    console.log('🔌 Disconnecting from PostgreSQL...');
    // In real implementation: await pool.end()
    this.connected = false;
    console.log('   ✅ Disconnected');
  }
}

// ============================================
// 3. Common PostgreSQL Test Patterns
// ============================================

interface TestPattern {
  name: string;
  description: string;
  sql: string;
}

const POSTGRES_TEST_PATTERNS: TestPattern[] = [
  {
    name: 'Count Verification',
    description: 'Verify expected number of rows',
    sql: 'SELECT COUNT(*) as count FROM users WHERE status = $1',
  },
  {
    name: 'Data Integrity Check',
    description: 'Verify foreign key relationships',
    sql: `SELECT o.* FROM orders o
          LEFT JOIN users u ON o.user_id = u.id
          WHERE u.id IS NULL`,
  },
  {
    name: 'Unique Constraint Test',
    description: 'Verify uniqueness violations',
    sql: `INSERT INTO users (email) VALUES ($1)
          ON CONFLICT (email) DO NOTHING
          RETURNING id`,
  },
  {
    name: 'Transaction Isolation',
    description: 'Test concurrent transactions',
    sql: 'SELECT * FROM accounts WHERE id = $1 FOR UPDATE',
  },
  {
    name: 'Performance Query',
    description: 'Test query performance with EXPLAIN',
    sql: 'EXPLAIN ANALYZE SELECT * FROM orders WHERE created_at > $1',
  },
];

// ============================================
// 4. Database Test Fixtures
// ============================================

interface TestFixture {
  table: string;
  data: Record<string, any>[];
}

const SAMPLE_FIXTURES: TestFixture[] = [
  {
    table: 'users',
    data: [
      { id: 1, email: 'test@example.com', name: 'Test User', status: 'active' },
      { id: 2, email: 'admin@example.com', name: 'Admin User', status: 'active' },
    ],
  },
  {
    table: 'orders',
    data: [
      { id: 1, user_id: 1, total: 99.99, status: 'completed' },
      { id: 2, user_id: 1, total: 49.99, status: 'pending' },
    ],
  },
];

// ============================================
// 5. Example Usage
// ============================================

async function examplePostgresTesting(): Promise<void> {
  console.log('='.repeat(50));
  console.log('🐘 POSTGRESQL TESTING');
  console.log('='.repeat(50));

  // Helper demo
  console.log('\n1️⃣ Database Helper Demo:\n');
  const db = new PostgresTestHelper();
  await db.connect();

  // Test patterns
  console.log('\n2️⃣ Common Test Patterns:\n');
  POSTGRES_TEST_PATTERNS.slice(0, 3).forEach(pattern => {
    console.log(`   ${pattern.name}`);
    console.log(`     ${pattern.description}`);
  });

  // Fixtures
  console.log('\n3️⃣ Test Fixtures:\n');
  SAMPLE_FIXTURES.forEach(fixture => {
    console.log(`   ${fixture.table}: ${fixture.data.length} rows`);
  });

  await db.disconnect();
}

// Run example
examplePostgresTesting();

/**
 * EXERCISE:
 * 1. Set up PostgreSQL test connection
 * 2. Create test fixtures
 * 3. Test CRUD operations
 * 4. Test transaction rollback
 * 5. Measure query performance
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you isolate database tests?
 * A1: Use transactions with rollback, separate test database,
 *     or Docker containers for each test run.
 *
 * Q2: How do you handle test data cleanup?
 * A2: TRUNCATE CASCADE in beforeEach, or wrap tests in
 *     transactions and rollback in afterEach.
 */

/**
 * LEARNING:
 * - Use transactions for test isolation
 * - Clean up test data after each test
 * - Verify data integrity, not just presence
 * - Test query performance with EXPLAIN ANALYZE
 *
 * ONE LINER:
 * "PostgreSQL testing: Trust but verify your data."
 */

export { PostgresTestHelper, POSTGRES_TEST_PATTERNS, TEST_POSTGRES_CONFIG };
