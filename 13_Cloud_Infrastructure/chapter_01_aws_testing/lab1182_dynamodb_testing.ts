/**
 * Lab 1182: DynamoDB Testing for Test Automation
 *
 * CONCEPT:
 * Amazon DynamoDB is a NoSQL database often used for storing test data,
 * session state, and test results. This lab covers DynamoDB integration
 * patterns for test automation including local development with DynamoDB Local.
 *
 * BULLET POINTS:
 * - DynamoDB operations (CRUD)
 * - Test data seeding
 * - DynamoDB Local for testing
 * - Query and scan patterns
 * - Test state management
 *
 * EXAMPLES:
 * - Store test execution results
 * - Manage test user data
 * - Track test metrics
 */

// ============================================
// 1. DynamoDB Configuration
// ============================================

/*
AWS SDK Installation:
npm install @aws-sdk/client-dynamodb @aws-sdk/lib-dynamodb
*/

interface DynamoDBConfig {
  region: string;
  tableName: string;
  endpoint?: string; // For DynamoDB Local
}

const DEFAULT_DYNAMODB_CONFIG: DynamoDBConfig = {
  region: 'us-east-1',
  tableName: 'test-automation-data',
  endpoint: 'http://localhost:8000', // DynamoDB Local
};

// ============================================
// 2. DynamoDB Test Helper
// ============================================

interface TestRecord {
  pk: string;  // Partition key
  sk: string;  // Sort key
  data: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

class DynamoDBTestHelper {
  private config: DynamoDBConfig;

  constructor(config: DynamoDBConfig = DEFAULT_DYNAMODB_CONFIG) {
    this.config = config;
  }

  // Put item
  async putItem(pk: string, sk: string, data: Record<string, any>): Promise<void> {
    const item: TestRecord = {
      pk,
      sk,
      data,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    console.log(`📝 Putting item: ${pk}/${sk}`);

    // Mock implementation
    /*
    const command = new PutCommand({
      TableName: this.config.tableName,
      Item: item,
    });
    await docClient.send(command);
    */

    console.log(`   ✅ Item saved`);
  }

  // Get item
  async getItem(pk: string, sk: string): Promise<TestRecord | null> {
    console.log(`📖 Getting item: ${pk}/${sk}`);

    // Mock implementation
    /*
    const command = new GetCommand({
      TableName: this.config.tableName,
      Key: { pk, sk },
    });
    const response = await docClient.send(command);
    return response.Item as TestRecord;
    */

    // Mock response
    return {
      pk,
      sk,
      data: { status: 'passed', duration: 1500 },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  // Query items by partition key
  async queryItems(pk: string, skPrefix?: string): Promise<TestRecord[]> {
    console.log(`🔍 Querying items: ${pk}${skPrefix ? `/${skPrefix}*` : ''}`);

    // Mock implementation
    /*
    const command = new QueryCommand({
      TableName: this.config.tableName,
      KeyConditionExpression: skPrefix
        ? 'pk = :pk AND begins_with(sk, :sk)'
        : 'pk = :pk',
      ExpressionAttributeValues: {
        ':pk': pk,
        ...(skPrefix && { ':sk': skPrefix }),
      },
    });
    const response = await docClient.send(command);
    return response.Items as TestRecord[];
    */

    // Mock response
    return [
      { pk, sk: 'test#1', data: { status: 'passed' }, createdAt: '', updatedAt: '' },
      { pk, sk: 'test#2', data: { status: 'failed' }, createdAt: '', updatedAt: '' },
    ];
  }

  // Delete item
  async deleteItem(pk: string, sk: string): Promise<void> {
    console.log(`🗑️ Deleting item: ${pk}/${sk}`);

    // Mock implementation
    /*
    const command = new DeleteCommand({
      TableName: this.config.tableName,
      Key: { pk, sk },
    });
    await docClient.send(command);
    */

    console.log(`   ✅ Item deleted`);
  }

  // Batch write items
  async batchWrite(items: TestRecord[]): Promise<void> {
    console.log(`📦 Batch writing ${items.length} items`);

    // Mock implementation - DynamoDB batch write max 25 items
    /*
    const chunks = chunkArray(items, 25);
    for (const chunk of chunks) {
      const command = new BatchWriteCommand({
        RequestItems: {
          [this.config.tableName]: chunk.map(item => ({
            PutRequest: { Item: item },
          })),
        },
      });
      await docClient.send(command);
    }
    */

    console.log(`   ✅ Batch write complete`);
  }
}

// ============================================
// 3. Test Data Seeder
// ============================================

interface TestUser {
  userId: string;
  email: string;
  name: string;
  role: 'admin' | 'user' | 'guest';
}

class TestDataSeeder {
  private db: DynamoDBTestHelper;

  constructor(config?: DynamoDBConfig) {
    this.db = new DynamoDBTestHelper(config);
  }

  // Seed test users
  async seedUsers(count: number = 10): Promise<TestUser[]> {
    console.log(`\n🌱 Seeding ${count} test users...`);

    const users: TestUser[] = [];
    for (let i = 1; i <= count; i++) {
      const user: TestUser = {
        userId: `user-${i}`,
        email: `testuser${i}@example.com`,
        name: `Test User ${i}`,
        role: i === 1 ? 'admin' : 'user',
      };
      users.push(user);

      await this.db.putItem('USER', `USER#${user.userId}`, user);
    }

    console.log(`   ✅ Seeded ${users.length} users`);
    return users;
  }

  // Seed test results
  async seedTestResults(runId: string, results: any[]): Promise<void> {
    console.log(`\n🌱 Seeding ${results.length} test results...`);

    for (const result of results) {
      await this.db.putItem(`RUN#${runId}`, `TEST#${result.testId}`, result);
    }

    console.log(`   ✅ Seeded test results`);
  }

  // Clean up test data
  async cleanup(pk: string): Promise<void> {
    console.log(`\n🧹 Cleaning up data for: ${pk}`);

    const items = await this.db.queryItems(pk);
    for (const item of items) {
      await this.db.deleteItem(item.pk, item.sk);
    }

    console.log(`   ✅ Cleaned up ${items.length} items`);
  }
}

// ============================================
// 4. Test Result Storage
// ============================================

interface TestResult {
  testId: string;
  testName: string;
  status: 'passed' | 'failed' | 'skipped';
  duration: number;
  error?: string;
  retries: number;
}

class TestResultStorage {
  private db: DynamoDBTestHelper;
  private runId: string;

  constructor(runId?: string, config?: DynamoDBConfig) {
    this.db = new DynamoDBTestHelper(config);
    this.runId = runId || new Date().toISOString().replace(/[:.]/g, '-');
  }

  // Store test result
  async storeResult(result: TestResult): Promise<void> {
    await this.db.putItem(`RUN#${this.runId}`, `TEST#${result.testId}`, result);
  }

  // Get all results for run
  async getRunResults(): Promise<TestResult[]> {
    const items = await this.db.queryItems(`RUN#${this.runId}`);
    return items.map(item => item.data as TestResult);
  }

  // Get summary
  async getSummary(): Promise<{
    total: number;
    passed: number;
    failed: number;
    skipped: number;
    duration: number;
  }> {
    const results = await this.getRunResults();

    return {
      total: results.length,
      passed: results.filter(r => r.status === 'passed').length,
      failed: results.filter(r => r.status === 'failed').length,
      skipped: results.filter(r => r.status === 'skipped').length,
      duration: results.reduce((sum, r) => sum + r.duration, 0),
    };
  }
}

// ============================================
// 5. DynamoDB Local Setup
// ============================================

const DYNAMODB_LOCAL_SETUP = `
# DynamoDB Local Setup

## Option 1: Docker
docker run -p 8000:8000 amazon/dynamodb-local

## Option 2: JAR file
java -Djava.library.path=./DynamoDBLocal_lib -jar DynamoDBLocal.jar -sharedDb

## Create table
aws dynamodb create-table \\
  --table-name test-automation-data \\
  --attribute-definitions \\
    AttributeName=pk,AttributeType=S \\
    AttributeName=sk,AttributeType=S \\
  --key-schema \\
    AttributeName=pk,KeyType=HASH \\
    AttributeName=sk,KeyType=RANGE \\
  --billing-mode PAY_PER_REQUEST \\
  --endpoint-url http://localhost:8000
`;

// ============================================
// 6. Example Usage
// ============================================

function exampleDynamoDBTesting(): void {
  console.log('='.repeat(50));
  console.log('🗄️ DYNAMODB TESTING');
  console.log('='.repeat(50));

  // Basic operations
  console.log('\n1️⃣ Basic Operations:\n');
  const db = new DynamoDBTestHelper();
  db.putItem('USER', 'USER#123', { name: 'Test User', email: 'test@example.com' });
  db.getItem('USER', 'USER#123');
  db.queryItems('USER');

  // Test data seeding
  console.log('\n2️⃣ Test Data Seeding:\n');
  const seeder = new TestDataSeeder();
  seeder.seedUsers(3);

  // Test result storage
  console.log('\n3️⃣ Test Result Storage:\n');
  const storage = new TestResultStorage();
  storage.storeResult({
    testId: 'test-1',
    testName: 'Login Test',
    status: 'passed',
    duration: 1500,
    retries: 0,
  });
}

// Run example
exampleDynamoDBTesting();

/**
 * EXERCISE:
 * 1. Set up DynamoDB Local
 * 2. Create test data table
 * 3. Implement test data seeding
 * 4. Store test results in DynamoDB
 * 5. Query and analyze test history
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: When should you use DynamoDB vs S3?
 * A1: DynamoDB for structured data with queries (test results, user data).
 *     S3 for large files (screenshots, videos, reports).
 *
 * Q2: How do you handle DynamoDB throttling?
 * A2: Use exponential backoff, batch operations,
 *     and consider on-demand capacity mode.
 */

/**
 * LEARNING:
 * - DynamoDB is great for test data and results
 * - Use DynamoDB Local for development
 * - Design keys for your query patterns
 * - Batch operations for efficiency
 *
 * ONE LINER:
 * "DynamoDB: Fast, flexible test data at any scale."
 */

export { DynamoDBTestHelper, TestDataSeeder, TestResultStorage };
