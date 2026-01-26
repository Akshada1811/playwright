/**
 * Lab 1234: MongoDB Testing for Test Automation
 *
 * CONCEPT:
 * MongoDB is a document-based NoSQL database. Testing involves verifying
 * document structure, query correctness, and aggregation pipelines.
 * MongoDB's flexible schema requires validation testing.
 *
 * BULLET POINTS:
 * - Document CRUD operations
 * - Schema validation testing
 * - Aggregation pipeline testing
 * - Index performance testing
 * - MongoDB Memory Server for tests
 *
 * EXAMPLES:
 * - Document insertion and retrieval
 * - Complex query testing
 * - Aggregation pipeline verification
 */

// ============================================
// 1. MongoDB Test Configuration
// ============================================

interface MongoConfig {
  uri: string;
  database: string;
  options?: {
    useNewUrlParser?: boolean;
    useUnifiedTopology?: boolean;
  };
}

const TEST_MONGO_CONFIG: MongoConfig = {
  uri: 'mongodb://localhost:27017',
  database: 'test_db',
  options: {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  },
};

// ============================================
// 2. MongoDB Test Helper
// ============================================

class MongoTestHelper {
  private config: MongoConfig;
  private connected: boolean = false;

  constructor(config: MongoConfig = TEST_MONGO_CONFIG) {
    this.config = config;
  }

  // Connect to MongoDB
  async connect(): Promise<void> {
    console.log(`🔗 Connecting to MongoDB at ${this.config.uri}...`);
    // In real implementation: await MongoClient.connect()
    this.connected = true;
    console.log('   ✅ Connected');
  }

  // Insert document
  async insertOne(collection: string, document: Record<string, any>): Promise<string> {
    if (!this.connected) throw new Error('Not connected');
    console.log(`📝 Inserting into ${collection}...`);
    // In real implementation: await db.collection(collection).insertOne(document)
    const insertedId = `mock_${Date.now()}`;
    console.log(`   ✅ Inserted: ${insertedId}`);
    return insertedId;
  }

  // Find documents
  async find(
    collection: string,
    query: Record<string, any>,
    options?: { limit?: number; sort?: Record<string, 1 | -1> }
  ): Promise<Record<string, any>[]> {
    console.log(`🔍 Finding in ${collection}: ${JSON.stringify(query)}`);
    // In real implementation: await db.collection(collection).find(query).toArray()
    return [];
  }

  // Update document
  async updateOne(
    collection: string,
    filter: Record<string, any>,
    update: Record<string, any>
  ): Promise<{ matchedCount: number; modifiedCount: number }> {
    console.log(`📝 Updating in ${collection}...`);
    return { matchedCount: 1, modifiedCount: 1 };
  }

  // Delete document
  async deleteOne(collection: string, filter: Record<string, any>): Promise<{ deletedCount: number }> {
    console.log(`🗑️ Deleting from ${collection}...`);
    return { deletedCount: 1 };
  }

  // Run aggregation pipeline
  async aggregate(collection: string, pipeline: Record<string, any>[]): Promise<Record<string, any>[]> {
    console.log(`📊 Running aggregation on ${collection}...`);
    console.log(`   Pipeline stages: ${pipeline.length}`);
    return [];
  }

  // Drop collection for cleanup
  async dropCollection(collection: string): Promise<void> {
    console.log(`🧹 Dropping collection ${collection}...`);
    console.log('   ✅ Dropped');
  }

  // Verify document exists
  async verifyDocumentExists(
    collection: string,
    query: Record<string, any>
  ): Promise<boolean> {
    const results = await this.find(collection, query, { limit: 1 });
    return results.length > 0;
  }

  // Disconnect
  async disconnect(): Promise<void> {
    console.log('🔌 Disconnecting from MongoDB...');
    this.connected = false;
    console.log('   ✅ Disconnected');
  }
}

// ============================================
// 3. MongoDB Query Examples
// ============================================

interface QueryExample {
  name: string;
  description: string;
  query: Record<string, any>;
}

const MONGO_QUERY_EXAMPLES: QueryExample[] = [
  {
    name: 'Equality Match',
    description: 'Find documents with exact field match',
    query: { status: 'active' },
  },
  {
    name: 'Range Query',
    description: 'Find documents within a range',
    query: { price: { $gte: 10, $lte: 100 } },
  },
  {
    name: 'Array Contains',
    description: 'Find documents with array containing value',
    query: { tags: { $in: ['featured', 'sale'] } },
  },
  {
    name: 'Nested Field',
    description: 'Query nested document fields',
    query: { 'address.city': 'New York' },
  },
  {
    name: 'Text Search',
    description: 'Full-text search',
    query: { $text: { $search: 'test automation' } },
  },
];

// ============================================
// 4. Aggregation Pipeline Examples
// ============================================

const AGGREGATION_EXAMPLES = [
  {
    name: 'Group by Status',
    pipeline: [
      { $match: { createdAt: { $gte: new Date('2024-01-01') } } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ],
  },
  {
    name: 'Join Collections',
    pipeline: [
      { $lookup: { from: 'users', localField: 'userId', foreignField: '_id', as: 'user' } },
      { $unwind: '$user' },
      { $project: { orderTotal: 1, 'user.name': 1 } },
    ],
  },
];

// ============================================
// 5. Example Usage
// ============================================

async function exampleMongoTesting(): Promise<void> {
  console.log('='.repeat(50));
  console.log('🍃 MONGODB TESTING');
  console.log('='.repeat(50));

  // Helper demo
  console.log('\n1️⃣ MongoDB Helper Demo:\n');
  const db = new MongoTestHelper();
  await db.connect();

  // Query examples
  console.log('\n2️⃣ Query Examples:\n');
  MONGO_QUERY_EXAMPLES.slice(0, 3).forEach(ex => {
    console.log(`   ${ex.name}`);
    console.log(`     ${JSON.stringify(ex.query)}`);
  });

  // Aggregation
  console.log('\n3️⃣ Aggregation Pipelines:\n');
  AGGREGATION_EXAMPLES.forEach(ex => {
    console.log(`   ${ex.name}: ${ex.pipeline.length} stages`);
  });

  await db.disconnect();
}

// Run example
exampleMongoTesting();

/**
 * EXERCISE:
 * 1. Set up MongoDB test connection
 * 2. Test CRUD operations
 * 3. Test complex queries
 * 4. Test aggregation pipelines
 * 5. Use MongoDB Memory Server for isolation
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you test MongoDB schema validation?
 * A1: Insert invalid documents and verify rejection.
 *     Test with createCollection and validator option.
 *
 * Q2: What's MongoDB Memory Server?
 * A2: In-memory MongoDB for testing. Fast, isolated,
 *     no external dependencies. Perfect for CI/CD.
 */

/**
 * LEARNING:
 * - Use MongoDB Memory Server for fast, isolated tests
 * - Test schema validation with invalid documents
 * - Verify aggregation results match expectations
 * - Test index performance with explain()
 *
 * ONE LINER:
 * "MongoDB testing: Documents in, verified documents out."
 */

export { MongoTestHelper, MONGO_QUERY_EXAMPLES, TEST_MONGO_CONFIG };
