/**
 * Lab 1232: Database Testing Introduction
 *
 * CONCEPT:
 * Database testing verifies that your application correctly reads from and
 * writes to the database. This includes testing CRUD operations, data integrity,
 * migrations, and ensuring E2E tests have proper test data.
 *
 * BULLET POINTS:
 * - Test data setup: Seed databases before tests
 * - Data validation: Verify data after API calls
 * - Isolation: Each test gets clean database state
 * - Migrations: Test schema changes work correctly
 * - Performance: Test query performance under load
 *
 * EXAMPLES:
 * - Verify user is created in database after signup
 * - Test data relationships are maintained
 * - Validate data cleanup after tests
 */

// ============================================
// 1. Database Connection Management
// ============================================

interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
}

interface QueryResult<T> {
  rows: T[];
  rowCount: number;
}

// Generic database client interface
interface DatabaseClient {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  query<T>(sql: string, params?: any[]): Promise<QueryResult<T>>;
  transaction<T>(fn: () => Promise<T>): Promise<T>;
}

// ============================================
// 2. PostgreSQL Test Helper
// ============================================

class PostgresTestHelper implements DatabaseClient {
  private config: DatabaseConfig;
  private connected: boolean = false;

  constructor(config?: Partial<DatabaseConfig>) {
    this.config = {
      host: config?.host || process.env.DB_HOST || 'localhost',
      port: config?.port || parseInt(process.env.DB_PORT || '5432'),
      database: config?.database || process.env.DB_NAME || 'test_db',
      user: config?.user || process.env.DB_USER || 'postgres',
      password: config?.password || process.env.DB_PASSWORD || 'password',
    };
  }

  async connect(): Promise<void> {
    // In production, use pg library
    console.log(`🔌 Connecting to PostgreSQL: ${this.config.host}:${this.config.port}`);
    this.connected = true;
  }

  async disconnect(): Promise<void> {
    console.log('🔌 Disconnecting from PostgreSQL');
    this.connected = false;
  }

  async query<T>(sql: string, params: any[] = []): Promise<QueryResult<T>> {
    if (!this.connected) throw new Error('Not connected to database');

    console.log(`📝 Query: ${sql.substring(0, 100)}...`);
    console.log(`   Params: ${JSON.stringify(params)}`);

    // Mock implementation - in production use actual pg client
    return { rows: [], rowCount: 0 };
  }

  async transaction<T>(fn: () => Promise<T>): Promise<T> {
    await this.query('BEGIN');
    try {
      const result = await fn();
      await this.query('COMMIT');
      return result;
    } catch (error) {
      await this.query('ROLLBACK');
      throw error;
    }
  }
}

// ============================================
// 3. Test Data Seeder
// ============================================

interface User {
  id: number;
  email: string;
  name: string;
  created_at: Date;
}

interface Product {
  id: number;
  name: string;
  price: number;
  stock: number;
}

class TestDataSeeder {
  constructor(private db: DatabaseClient) {}

  async seedUsers(count: number = 5): Promise<User[]> {
    const users: User[] = [];

    for (let i = 1; i <= count; i++) {
      const result = await this.db.query<User>(
        `INSERT INTO users (email, name) VALUES ($1, $2) RETURNING *`,
        [`user${i}@test.com`, `Test User ${i}`]
      );
      if (result.rows[0]) users.push(result.rows[0]);
    }

    console.log(`🌱 Seeded ${count} users`);
    return users;
  }

  async seedProducts(count: number = 10): Promise<Product[]> {
    const products: Product[] = [];
    const categories = ['Electronics', 'Books', 'Clothing'];

    for (let i = 1; i <= count; i++) {
      const result = await this.db.query<Product>(
        `INSERT INTO products (name, price, stock) VALUES ($1, $2, $3) RETURNING *`,
        [`Product ${i}`, Math.random() * 100 + 10, Math.floor(Math.random() * 50)]
      );
      if (result.rows[0]) products.push(result.rows[0]);
    }

    console.log(`🌱 Seeded ${count} products`);
    return products;
  }

  async clearAll(): Promise<void> {
    await this.db.query('TRUNCATE TABLE orders CASCADE');
    await this.db.query('TRUNCATE TABLE products CASCADE');
    await this.db.query('TRUNCATE TABLE users CASCADE');
    console.log('🧹 Cleared all test data');
  }
}

// ============================================
// 4. Database Assertions
// ============================================

class DatabaseAssertions {
  constructor(private db: DatabaseClient) {}

  async assertRecordExists(
    table: string,
    conditions: Record<string, any>
  ): Promise<void> {
    const whereClause = Object.keys(conditions)
      .map((key, i) => `${key} = $${i + 1}`)
      .join(' AND ');

    const result = await this.db.query(
      `SELECT COUNT(*) as count FROM ${table} WHERE ${whereClause}`,
      Object.values(conditions)
    );

    const count = (result.rows[0] as any)?.count || 0;
    if (count === 0) {
      throw new Error(
        `Expected record in ${table} with ${JSON.stringify(conditions)} but none found`
      );
    }
  }

  async assertRecordNotExists(
    table: string,
    conditions: Record<string, any>
  ): Promise<void> {
    const whereClause = Object.keys(conditions)
      .map((key, i) => `${key} = $${i + 1}`)
      .join(' AND ');

    const result = await this.db.query(
      `SELECT COUNT(*) as count FROM ${table} WHERE ${whereClause}`,
      Object.values(conditions)
    );

    const count = (result.rows[0] as any)?.count || 0;
    if (count > 0) {
      throw new Error(
        `Expected no record in ${table} with ${JSON.stringify(conditions)} but found ${count}`
      );
    }
  }

  async assertRecordCount(table: string, expected: number): Promise<void> {
    const result = await this.db.query(`SELECT COUNT(*) as count FROM ${table}`);
    const count = parseInt((result.rows[0] as any)?.count || '0');

    if (count !== expected) {
      throw new Error(`Expected ${expected} records in ${table} but found ${count}`);
    }
  }

  async assertColumnValue<T>(
    table: string,
    id: number | string,
    column: string,
    expected: T
  ): Promise<void> {
    const result = await this.db.query(
      `SELECT ${column} FROM ${table} WHERE id = $1`,
      [id]
    );

    const actual = (result.rows[0] as any)?.[column];
    if (actual !== expected) {
      throw new Error(
        `Expected ${table}.${column} to be ${expected} but was ${actual}`
      );
    }
  }
}

// ============================================
// 5. Integration with Playwright Tests
// ============================================

// Example Playwright test setup
async function setupDatabaseForPlaywrightTest() {
  const db = new PostgresTestHelper();
  const seeder = new TestDataSeeder(db);
  const assertions = new DatabaseAssertions(db);

  // Connect before tests
  await db.connect();

  // Clear and seed fresh data
  await seeder.clearAll();
  const users = await seeder.seedUsers(3);
  const products = await seeder.seedProducts(5);

  return { db, seeder, assertions, users, products };
}

// Example test
async function exampleDbTest() {
  const { db, assertions, users } = await setupDatabaseForPlaywrightTest();

  try {
    // Test: After API creates a user, verify in database
    // (After calling POST /api/users with Playwright)

    await assertions.assertRecordExists('users', { email: 'newuser@test.com' });
    await assertions.assertRecordCount('users', 4); // 3 seeded + 1 new

    // Test: After API deletes a user, verify in database
    await assertions.assertRecordNotExists('users', { id: users[0].id });

    console.log('✅ All database assertions passed');
  } finally {
    await db.disconnect();
  }
}

/**
 * EXERCISE:
 * 1. Set up database testing for your application
 * 2. Create seeders for all your test data
 * 3. Add database assertions to your E2E tests
 * 4. Implement transaction rollback for test isolation
 * 5. Test database migrations in CI/CD pipeline
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you ensure test isolation with databases?
 * A1: Use transactions with rollback, truncate tables before tests,
 *     or use separate test databases for each test run.
 *
 * Q2: Should E2E tests directly access the database?
 * A2: Ideally, test through APIs only. But database assertions can
 *     verify side effects and catch bugs that APIs might hide.
 */

/**
 * LEARNING:
 * - Database testing catches data integrity issues
 * - Seeders ensure consistent test data
 * - Assertions verify database state after operations
 * - Transaction rollback provides test isolation
 *
 * ONE LINER:
 * "Database tests: Trust but verify what your APIs do."
 */

export { PostgresTestHelper, TestDataSeeder, DatabaseAssertions };
