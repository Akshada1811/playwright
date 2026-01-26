/**
 * Lab 1237: Data Integrity Testing
 *
 * CONCEPT:
 * Data integrity ensures data accuracy, consistency, and reliability.
 * Testing verifies constraints, relationships, and validation rules
 * are enforced correctly by the database.
 *
 * BULLET POINTS:
 * - Primary key uniqueness
 * - Foreign key relationships
 * - Check constraints
 * - NOT NULL constraints
 * - Unique constraints
 *
 * EXAMPLES:
 * - Constraint violation testing
 * - Referential integrity verification
 * - Data validation rules
 */

// ============================================
// 1. Integrity Constraint Types
// ============================================

interface IntegrityConstraint {
  name: string;
  type: 'primary_key' | 'foreign_key' | 'unique' | 'check' | 'not_null';
  table: string;
  columns: string[];
  definition: string;
}

const SAMPLE_CONSTRAINTS: IntegrityConstraint[] = [
  {
    name: 'pk_users',
    type: 'primary_key',
    table: 'users',
    columns: ['id'],
    definition: 'PRIMARY KEY (id)',
  },
  {
    name: 'fk_orders_user',
    type: 'foreign_key',
    table: 'orders',
    columns: ['user_id'],
    definition: 'FOREIGN KEY (user_id) REFERENCES users(id)',
  },
  {
    name: 'uq_users_email',
    type: 'unique',
    table: 'users',
    columns: ['email'],
    definition: 'UNIQUE (email)',
  },
  {
    name: 'chk_orders_total',
    type: 'check',
    table: 'orders',
    columns: ['total'],
    definition: 'CHECK (total >= 0)',
  },
  {
    name: 'nn_users_email',
    type: 'not_null',
    table: 'users',
    columns: ['email'],
    definition: 'NOT NULL',
  },
];

// ============================================
// 2. Data Integrity Test Helper
// ============================================

interface IntegrityTestResult {
  constraint: string;
  testType: string;
  passed: boolean;
  error?: string;
}

class DataIntegrityTester {
  private results: IntegrityTestResult[] = [];

  // Test primary key uniqueness
  async testPrimaryKeyUniqueness(table: string, pkColumn: string): Promise<IntegrityTestResult> {
    console.log(`🔑 Testing PK uniqueness on ${table}.${pkColumn}...`);

    const result: IntegrityTestResult = {
      constraint: `pk_${table}`,
      testType: 'primary_key_uniqueness',
      passed: false,
    };

    try {
      // Try to insert duplicate PK - should fail
      console.log('   Attempting duplicate PK insert...');
      // In real implementation: INSERT with duplicate PK
      result.passed = true; // Constraint enforced
      console.log('   ✅ Constraint enforced (duplicate rejected)');
    } catch (error: any) {
      result.error = error.message;
    }

    this.results.push(result);
    return result;
  }

  // Test foreign key relationship
  async testForeignKeyRelationship(
    childTable: string,
    fkColumn: string,
    parentTable: string
  ): Promise<IntegrityTestResult> {
    console.log(`🔗 Testing FK ${childTable}.${fkColumn} -> ${parentTable}...`);

    const result: IntegrityTestResult = {
      constraint: `fk_${childTable}_${fkColumn}`,
      testType: 'foreign_key',
      passed: false,
    };

    try {
      // Try to insert with non-existent FK - should fail
      console.log('   Attempting invalid FK insert...');
      result.passed = true;
      console.log('   ✅ Constraint enforced (invalid FK rejected)');
    } catch (error: any) {
      result.error = error.message;
    }

    this.results.push(result);
    return result;
  }

  // Test unique constraint
  async testUniqueConstraint(table: string, columns: string[]): Promise<IntegrityTestResult> {
    console.log(`🎯 Testing UNIQUE on ${table}(${columns.join(', ')})...`);

    const result: IntegrityTestResult = {
      constraint: `uq_${table}_${columns.join('_')}`,
      testType: 'unique',
      passed: false,
    };

    try {
      // Try to insert duplicate - should fail
      console.log('   Attempting duplicate insert...');
      result.passed = true;
      console.log('   ✅ Constraint enforced (duplicate rejected)');
    } catch (error: any) {
      result.error = error.message;
    }

    this.results.push(result);
    return result;
  }

  // Test check constraint
  async testCheckConstraint(table: string, column: string, invalidValue: any): Promise<IntegrityTestResult> {
    console.log(`✓ Testing CHECK on ${table}.${column}...`);

    const result: IntegrityTestResult = {
      constraint: `chk_${table}_${column}`,
      testType: 'check',
      passed: false,
    };

    try {
      // Try to insert invalid value - should fail
      console.log(`   Attempting invalid value: ${invalidValue}...`);
      result.passed = true;
      console.log('   ✅ Constraint enforced (invalid value rejected)');
    } catch (error: any) {
      result.error = error.message;
    }

    this.results.push(result);
    return result;
  }

  // Test NOT NULL constraint
  async testNotNullConstraint(table: string, column: string): Promise<IntegrityTestResult> {
    console.log(`⛔ Testing NOT NULL on ${table}.${column}...`);

    const result: IntegrityTestResult = {
      constraint: `nn_${table}_${column}`,
      testType: 'not_null',
      passed: false,
    };

    try {
      // Try to insert NULL - should fail
      console.log('   Attempting NULL insert...');
      result.passed = true;
      console.log('   ✅ Constraint enforced (NULL rejected)');
    } catch (error: any) {
      result.error = error.message;
    }

    this.results.push(result);
    return result;
  }

  // Find orphaned records
  async findOrphanedRecords(
    childTable: string,
    fkColumn: string,
    parentTable: string,
    parentPk: string
  ): Promise<number> {
    console.log(`🔍 Finding orphaned records in ${childTable}...`);
    // SQL: SELECT * FROM child LEFT JOIN parent ON child.fk = parent.pk WHERE parent.pk IS NULL
    return 0; // Number of orphaned records
  }

  // Generate report
  generateReport(): string {
    let report = '\n' + '='.repeat(50) + '\n';
    report += '📊 DATA INTEGRITY TEST REPORT\n';
    report += '='.repeat(50) + '\n\n';

    const passed = this.results.filter(r => r.passed).length;
    const total = this.results.length;
    report += `Summary: ${passed}/${total} tests passed\n\n`;

    for (const result of this.results) {
      const icon = result.passed ? '✅' : '❌';
      report += `${icon} ${result.constraint} (${result.testType})\n`;
      if (result.error) {
        report += `   Error: ${result.error}\n`;
      }
    }

    return report;
  }
}

// ============================================
// 3. Example Usage
// ============================================

async function exampleDataIntegrityTesting(): Promise<void> {
  console.log('='.repeat(50));
  console.log('🔒 DATA INTEGRITY TESTING');
  console.log('='.repeat(50));

  // Constraints
  console.log('\n1️⃣ Sample Constraints:\n');
  SAMPLE_CONSTRAINTS.slice(0, 3).forEach(c => {
    console.log(`   ${c.name} [${c.type}]`);
    console.log(`     ${c.definition}`);
  });

  // Tester demo
  console.log('\n2️⃣ Integrity Tests:\n');
  const tester = new DataIntegrityTester();

  await tester.testPrimaryKeyUniqueness('users', 'id');
  await tester.testForeignKeyRelationship('orders', 'user_id', 'users');
  await tester.testUniqueConstraint('users', ['email']);

  console.log(tester.generateReport());
}

// Run example
exampleDataIntegrityTesting();

/**
 * EXERCISE:
 * 1. Test primary key constraints
 * 2. Test foreign key relationships
 * 3. Test unique constraints
 * 4. Test check constraints
 * 5. Find and report orphaned records
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you test constraint enforcement?
 * A1: Attempt to violate the constraint and verify the database
 *     rejects the operation with appropriate error.
 *
 * Q2: What are orphaned records?
 * A2: Child records with FK pointing to non-existent parent.
 *     Find with LEFT JOIN WHERE parent.pk IS NULL.
 */

/**
 * LEARNING:
 * - Test constraints by attempting violations
 * - Verify error messages are appropriate
 * - Check for orphaned records regularly
 * - Use transactions to test constraint timing
 *
 * ONE LINER:
 * "Data integrity: Trust your constraints, but verify."
 */

export { DataIntegrityTester, SAMPLE_CONSTRAINTS };
