/**
 * Lab 1411: Complete System Design Review (Interview)
 *
 * CONCEPT:
 * Comprehensive review of system design concepts for QA/SDET interviews.
 * Quick reference for scalability, reliability, and data management.
 *
 * BULLET POINTS:
 * - Topic summary
 * - Quick reference
 * - Common questions
 * - Interview tips
 *
 * EXAMPLES:
 * - Complete review checklist
 * - Must-know concepts
 */

// ============================================
// 1. System Design Topics Summary
// ============================================

interface TopicSummary {
  topic: string;
  keyPoints: string[];
  commonQuestions: string[];
}

const DESIGN_TOPICS: TopicSummary[] = [
  {
    topic: 'Scalability',
    keyPoints: [
      'Horizontal vs vertical scaling',
      'Load balancing strategies',
      'Caching layers',
      'Database sharding',
    ],
    commonQuestions: [
      'How would you scale this system?',
      'What are the bottlenecks?',
      'How to handle 10x traffic?',
    ],
  },
  {
    topic: 'Reliability',
    keyPoints: [
      'Circuit breaker pattern',
      'Retry with backoff',
      'Graceful degradation',
      'Chaos engineering',
    ],
    commonQuestions: [
      'How to handle failures?',
      'What is circuit breaker?',
      'How to test reliability?',
    ],
  },
  {
    topic: 'Data Management',
    keyPoints: [
      'SQL vs NoSQL tradeoffs',
      'CAP theorem',
      'Caching strategies',
      'Consistency levels',
    ],
    commonQuestions: [
      'Which database would you use?',
      'How to handle data consistency?',
      'Caching strategy?',
    ],
  },
  {
    topic: 'Testing Infrastructure',
    keyPoints: [
      'Test automation framework design',
      'CI/CD pipeline design',
      'Test data management',
      'Parallel execution',
    ],
    commonQuestions: [
      'Design a test framework',
      'How to scale test execution?',
      'Test data strategy?',
    ],
  },
];

// ============================================
// 2. Quick Reference Cheatsheet
// ============================================

const DESIGN_CHEATSHEET = {
  scalability: `
Vertical: Bigger machine (limited)
Horizontal: More machines (preferred)
Load Balancer: Distribute traffic
Cache: Reduce DB load
CDN: Static content delivery`,

  reliability: `
Circuit Breaker: Prevent cascading failures
Retry: Handle transient failures
Timeout: Prevent hanging
Bulkhead: Isolate failures
Fallback: Graceful degradation`,

  data: `
SQL: ACID, complex queries
NoSQL: Scale, flexible schema
Cache-aside: App manages cache
CAP: Pick 2 of 3 during partition`,

  testing: `
Pyramid: Unit > Integration > E2E
Parallel: Shard tests across workers
Data: Factories, isolation, cleanup
CI/CD: Fast feedback, quality gates`,
};

// ============================================
// 3. Interview Framework
// ============================================

const INTERVIEW_FRAMEWORK = {
  step1: 'Clarify requirements and constraints',
  step2: 'Estimate scale (users, data, requests)',
  step3: 'Design high-level architecture',
  step4: 'Deep dive into key components',
  step5: 'Discuss trade-offs and alternatives',
  step6: 'Address testing and monitoring',
};

// ============================================
// 4. Must-Know Concepts
// ============================================

const MUST_KNOW = {
  fundamentals: [
    'Load balancing',
    'Caching',
    'Database selection',
    'API design',
  ],
  patterns: [
    'Circuit breaker',
    'Retry with backoff',
    'Event-driven architecture',
    'Microservices',
  ],
  testing: [
    'Test pyramid',
    'CI/CD integration',
    'Test data management',
    'Parallel execution',
  ],
};

// ============================================
// 5. Interview Tips
// ============================================

const INTERVIEW_TIPS = [
  'Always clarify requirements first',
  'Think out loud - explain your reasoning',
  'Start with high-level, then deep dive',
  'Discuss trade-offs, not just solutions',
  'Consider failure scenarios',
  'Include testing and monitoring',
  'Ask about scale and constraints',
  'Draw diagrams to communicate',
];

// ============================================
// 6. Example Usage
// ============================================

function reviewSystemDesign(): void {
  console.log('='.repeat(50));
  console.log('📚 COMPLETE SYSTEM DESIGN - INTERVIEW REVIEW');
  console.log('='.repeat(50));

  // Topics
  console.log('\n1️⃣ Key Topics:\n');
  DESIGN_TOPICS.forEach(t => {
    console.log(`   📌 ${t.topic}`);
    console.log(`      Key: ${t.keyPoints[0]}`);
  });

  // Framework
  console.log('\n2️⃣ Interview Framework:\n');
  Object.entries(INTERVIEW_FRAMEWORK).forEach(([step, desc]) => {
    console.log(`   ${step}: ${desc}`);
  });

  // Tips
  console.log('\n3️⃣ Interview Tips:\n');
  INTERVIEW_TIPS.slice(0, 4).forEach(tip => {
    console.log(`   ✅ ${tip}`);
  });
}

// Run review
reviewSystemDesign();

/**
 * EXERCISE:
 * 1. Review each topic thoroughly
 * 2. Practice case studies
 * 3. Draw architecture diagrams
 * 4. Discuss trade-offs
 * 5. Mock interview practice
 */

/**
 * LEARNING:
 * - Clarify before designing
 * - Think about scale and failures
 * - Include testing in design
 * - Communicate trade-offs
 *
 * ONE LINER:
 * "System design: Clarify, design, trade-off, test."
 */

export { DESIGN_TOPICS, DESIGN_CHEATSHEET, INTERVIEW_FRAMEWORK, MUST_KNOW, INTERVIEW_TIPS };
