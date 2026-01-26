/**
 * Lab 1407: Data Management (System Design Interview)
 *
 * CONCEPT:
 * Data management in system design covers databases, caching, and data
 * consistency. Understanding these concepts is crucial for interviews.
 *
 * BULLET POINTS:
 * - Database selection
 * - Caching strategies
 * - Data consistency
 * - Partitioning/Sharding
 *
 * EXAMPLES:
 * - Database tradeoffs
 * - Caching patterns
 */

// ============================================
// 1. Interview Questions - Data Management
// ============================================

interface InterviewQuestion {
  question: string;
  answer: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

const DATA_MANAGEMENT_QUESTIONS: InterviewQuestion[] = [
  {
    question: 'When would you use SQL vs NoSQL?',
    answer: `SQL: Structured data, ACID transactions, complex queries
NoSQL: Flexible schema, horizontal scaling, high write throughput
SQL: Banking, e-commerce orders
NoSQL: Social feeds, IoT data, caching`,
    difficulty: 'medium',
  },
  {
    question: 'What caching strategies would you use?',
    answer: `Cache-aside: App manages cache, most common
Write-through: Write to cache and DB together
Write-behind: Write to cache, async to DB
Read-through: Cache fetches from DB on miss
Choose based on read/write patterns`,
    difficulty: 'medium',
  },
  {
    question: 'What is the CAP theorem?',
    answer: `CAP: Consistency, Availability, Partition tolerance
Can only guarantee 2 of 3 during network partition:
- CP: Consistent but may be unavailable (banking)
- AP: Available but may be inconsistent (social media)
- CA: Not possible in distributed systems`,
    difficulty: 'hard',
  },
  {
    question: 'How would you handle database scaling?',
    answer: `Scaling strategies:
- Vertical: Bigger machine (limited)
- Read replicas: Scale reads
- Sharding: Partition data across DBs
- Caching: Reduce DB load
Choose based on read/write ratio and data size`,
    difficulty: 'hard',
  },
  {
    question: 'What is eventual consistency?',
    answer: `Eventual consistency: All replicas converge to same state
- Not immediately consistent
- Higher availability
- Used in distributed systems
Example: Social media likes may show different counts briefly`,
    difficulty: 'medium',
  },
];

// ============================================
// 2. Database Comparison
// ============================================

interface DatabaseType {
  type: string;
  examples: string[];
  useWhen: string[];
  avoidWhen: string[];
}

const DATABASE_TYPES: DatabaseType[] = [
  {
    type: 'Relational (SQL)',
    examples: ['PostgreSQL', 'MySQL', 'SQL Server'],
    useWhen: ['ACID required', 'Complex queries', 'Structured data'],
    avoidWhen: ['Massive scale', 'Flexible schema needed'],
  },
  {
    type: 'Document (NoSQL)',
    examples: ['MongoDB', 'CouchDB', 'Firestore'],
    useWhen: ['Flexible schema', 'Nested data', 'Rapid development'],
    avoidWhen: ['Complex joins', 'Strong consistency needed'],
  },
  {
    type: 'Key-Value',
    examples: ['Redis', 'DynamoDB', 'Memcached'],
    useWhen: ['Caching', 'Session storage', 'Simple lookups'],
    avoidWhen: ['Complex queries', 'Relationships'],
  },
  {
    type: 'Wide-Column',
    examples: ['Cassandra', 'HBase', 'ScyllaDB'],
    useWhen: ['Time-series', 'High write throughput', 'Massive scale'],
    avoidWhen: ['Ad-hoc queries', 'Strong consistency'],
  },
];

// ============================================
// 3. Caching Patterns
// ============================================

const CACHING_PATTERNS = {
  cacheAside: {
    description: 'Application manages cache',
    flow: 'Read: Check cache → Miss → Read DB → Update cache',
    pros: ['Simple', 'Resilient to cache failure'],
    cons: ['Cache miss penalty', 'Stale data possible'],
  },
  writeThrough: {
    description: 'Write to cache and DB synchronously',
    flow: 'Write: Update cache → Update DB',
    pros: ['Cache always fresh', 'Simple reads'],
    cons: ['Write latency', 'Cache churn'],
  },
  writeBehind: {
    description: 'Write to cache, async to DB',
    flow: 'Write: Update cache → Queue → Async DB write',
    pros: ['Fast writes', 'Batch DB writes'],
    cons: ['Data loss risk', 'Complexity'],
  },
};

// ============================================
// 4. Data Consistency Levels
// ============================================

const CONSISTENCY_LEVELS = {
  strong: {
    description: 'All reads see latest write',
    tradeoff: 'Lower availability, higher latency',
    useCase: 'Banking, inventory',
  },
  eventual: {
    description: 'Reads may see stale data temporarily',
    tradeoff: 'Higher availability, lower latency',
    useCase: 'Social media, analytics',
  },
  causal: {
    description: 'Preserves cause-effect ordering',
    tradeoff: 'Balance between strong and eventual',
    useCase: 'Messaging, comments',
  },
};

// ============================================
// 5. Example Usage
// ============================================

function reviewDataManagement(): void {
  console.log('='.repeat(50));
  console.log('💾 DATA MANAGEMENT - SYSTEM DESIGN INTERVIEW');
  console.log('='.repeat(50));

  // Questions
  console.log('\n1️⃣ Interview Questions:\n');
  DATA_MANAGEMENT_QUESTIONS.slice(0, 3).forEach((q, i) => {
    console.log(`   Q${i + 1} [${q.difficulty}]: ${q.question}`);
    console.log(`   A: ${q.answer.split('\n')[0]}...\n`);
  });

  // Databases
  console.log('2️⃣ Database Types:\n');
  DATABASE_TYPES.forEach(db => {
    console.log(`   📌 ${db.type}: ${db.examples.join(', ')}`);
    console.log(`      Use: ${db.useWhen[0]}`);
  });

  // Caching
  console.log('\n3️⃣ Caching Patterns:\n');
  Object.entries(CACHING_PATTERNS).forEach(([name, p]) => {
    console.log(`   ${name}: ${p.description}`);
  });
}

// Run review
reviewDataManagement();

/**
 * EXERCISE:
 * 1. Choose database for scenario
 * 2. Design caching strategy
 * 3. Explain CAP theorem
 * 4. Plan data partitioning
 * 5. Handle consistency tradeoffs
 */

/**
 * LEARNING:
 * - Choose DB based on requirements
 * - Caching reduces DB load
 * - CAP theorem guides tradeoffs
 * - Consistency vs availability
 *
 * ONE LINER:
 * "Data management: Right tool for the right job."
 */

export { DATA_MANAGEMENT_QUESTIONS, DATABASE_TYPES, CACHING_PATTERNS, CONSISTENCY_LEVELS };
