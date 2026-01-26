/**
 * Lab 1236: Database Migrations Testing
 *
 * CONCEPT:
 * Database migrations change schema over time. Testing migrations ensures
 * they apply correctly, preserve data, and can be rolled back. This is
 * critical for safe deployments.
 *
 * BULLET POINTS:
 * - Migration up and down testing
 * - Data preservation verification
 * - Idempotency testing
 * - Rollback safety
 * - Migration order dependencies
 *
 * EXAMPLES:
 * - Schema change verification
 * - Data migration testing
 * - Rollback scenario testing
 */

// ============================================
// 1. Migration Definition
// ============================================

interface Migration {
  version: string;
  name: string;
  up: string; // SQL or operation
  down: string; // Rollback SQL
  timestamp: Date;
}

const SAMPLE_MIGRATIONS: Migration[] = [
  {
    version: '001',
    name: 'create_users_table',
    up: `CREATE TABLE users (
      id SERIAL PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    )`,
    down: 'DROP TABLE users',
    timestamp: new Date('2024-01-01'),
  },
  {
    version: '002',
    name: 'add_name_to_users',
    up: 'ALTER TABLE users ADD COLUMN name VARCHAR(255)',
    down: 'ALTER TABLE users DROP COLUMN name',
    timestamp: new Date('2024-01-15'),
  },
  {
    version: '003',
    name: 'create_orders_table',
    up: `CREATE TABLE orders (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id),
      total DECIMAL(10, 2),
      created_at TIMESTAMP DEFAULT NOW()
    )`,
    down: 'DROP TABLE orders',
    timestamp: new Date('2024-02-01'),
  },
];

// ============================================
// 2. Migration Test Helper
// ============================================

interface MigrationTestResult {
  migration: string;
  direction: 'up' | 'down';
  success: boolean;
  duration: number;
  error?: string;
}

class MigrationTestHelper {
  private appliedMigrations: Set<string> = new Set();
  private results: MigrationTestResult[] = [];

  // Apply migration
  async applyMigration(migration: Migration): Promise<MigrationTestResult> {
    const startTime = Date.now();
    console.log(`⬆️ Applying migration ${migration.version}: ${migration.name}...`);

    const result: MigrationTestResult = {
      migration: migration.version,
      direction: 'up',
      success: false,
      duration: 0,
    };

    try {
      // In real implementation: execute migration.up SQL
      console.log(`   SQL: ${migration.up.slice(0, 50)}...`);
      this.appliedMigrations.add(migration.version);
      result.success = true;
      console.log('   ✅ Applied');
    } catch (error: any) {
      result.error = error.message;
      console.log(`   ❌ Failed: ${error.message}`);
    }

    result.duration = Date.now() - startTime;
    this.results.push(result);
    return result;
  }

  // Rollback migration
  async rollbackMigration(migration: Migration): Promise<MigrationTestResult> {
    const startTime = Date.now();
    console.log(`⬇️ Rolling back migration ${migration.version}: ${migration.name}...`);

    const result: MigrationTestResult = {
      migration: migration.version,
      direction: 'down',
      success: false,
      duration: 0,
    };

    try {
      // In real implementation: execute migration.down SQL
      console.log(`   SQL: ${migration.down.slice(0, 50)}...`);
      this.appliedMigrations.delete(migration.version);
      result.success = true;
      console.log('   ✅ Rolled back');
    } catch (error: any) {
      result.error = error.message;
      console.log(`   ❌ Failed: ${error.message}`);
    }

    result.duration = Date.now() - startTime;
    this.results.push(result);
    return result;
  }

  // Test idempotency (running migration twice should be safe)
  async testIdempotency(migration: Migration): Promise<boolean> {
    console.log(`🔄 Testing idempotency for ${migration.version}...`);

    // Apply twice
    await this.applyMigration(migration);
    await this.applyMigration(migration);

    // Should not fail on second run
    const lastResult = this.results[this.results.length - 1];
    return lastResult.success;
  }

  // Test up/down cycle
  async testUpDownCycle(migration: Migration): Promise<boolean> {
    console.log(`🔄 Testing up/down cycle for ${migration.version}...`);

    const up = await this.applyMigration(migration);
    const down = await this.rollbackMigration(migration);
    const upAgain = await this.applyMigration(migration);

    return up.success && down.success && upAgain.success;
  }

  // Get applied migrations
  getAppliedMigrations(): string[] {
    return Array.from(this.appliedMigrations);
  }

  // Generate report
  generateReport(): string {
    let report = '\n' + '='.repeat(50) + '\n';
    report += '📊 MIGRATION TEST REPORT\n';
    report += '='.repeat(50) + '\n\n';

    for (const result of this.results) {
      const icon = result.success ? '✅' : '❌';
      const direction = result.direction === 'up' ? '⬆️' : '⬇️';
      report += `${icon} ${direction} ${result.migration} (${result.duration}ms)\n`;
      if (result.error) {
        report += `   Error: ${result.error}\n`;
      }
    }

    return report;
  }
}

// ============================================
// 3. Migration Testing Best Practices
// ============================================

interface MigrationTestCase {
  name: string;
  description: string;
  importance: 'critical' | 'high' | 'medium';
}

const MIGRATION_TEST_CASES: MigrationTestCase[] = [
  {
    name: 'Forward Migration',
    description: 'Test that migration applies successfully',
    importance: 'critical',
  },
  {
    name: 'Rollback Migration',
    description: 'Test that migration can be rolled back',
    importance: 'critical',
  },
  {
    name: 'Data Preservation',
    description: 'Verify existing data is preserved after migration',
    importance: 'critical',
  },
  {
    name: 'Idempotency',
    description: 'Running migration twice should not fail',
    importance: 'high',
  },
  {
    name: 'Order Dependencies',
    description: 'Migrations run in correct order',
    importance: 'high',
  },
  {
    name: 'Performance',
    description: 'Migration completes in acceptable time',
    importance: 'medium',
  },
];

// ============================================
// 4. Example Usage
// ============================================

async function exampleMigrationTesting(): Promise<void> {
  console.log('='.repeat(50));
  console.log('🔄 DATABASE MIGRATIONS TESTING');
  console.log('='.repeat(50));

  // Helper demo
  console.log('\n1️⃣ Migration Test Demo:\n');
  const helper = new MigrationTestHelper();

  for (const migration of SAMPLE_MIGRATIONS.slice(0, 2)) {
    await helper.applyMigration(migration);
  }

  console.log(helper.generateReport());

  // Test cases
  console.log('\n2️⃣ Test Cases:\n');
  MIGRATION_TEST_CASES.slice(0, 4).forEach(tc => {
    console.log(`   [${tc.importance}] ${tc.name}`);
    console.log(`     ${tc.description}`);
  });
}

// Run example
exampleMigrationTesting();

/**
 * EXERCISE:
 * 1. Test migration up operation
 * 2. Test migration rollback
 * 3. Verify data preservation
 * 4. Test idempotency
 * 5. Test full up/down cycle
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you test data preservation during migration?
 * A1: Insert test data, run migration, verify data still exists
 *     and is correctly transformed if schema changed.
 *
 * Q2: What makes a migration safe to rollback?
 * A2: Additive changes (new columns, tables) are safe.
 *     Data deletion is not. Always backup before destructive migrations.
 */

/**
 * LEARNING:
 * - Always test both up and down migrations
 * - Verify data preservation after schema changes
 * - Test idempotency for safe re-runs
 * - Use transactions for atomic migrations
 *
 * ONE LINER:
 * "Migration testing: Change schemas safely."
 */

export { MigrationTestHelper, SAMPLE_MIGRATIONS, MIGRATION_TEST_CASES };
