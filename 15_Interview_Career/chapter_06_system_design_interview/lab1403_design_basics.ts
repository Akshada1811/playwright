/**
 * Lab 1403: System Design Basics for Test Automation
 *
 * CONCEPT:
 * System design interviews assess your ability to design scalable,
 * reliable test automation infrastructure. Understanding core
 * concepts helps you articulate architecture decisions clearly.
 *
 * BULLET POINTS:
 * - Requirements gathering
 * - High-level architecture
 * - Component design
 * - Trade-off analysis
 * - Capacity estimation
 *
 * EXAMPLES:
 * - Design a test execution platform
 * - Design a test reporting system
 * - Design a CI/CD pipeline
 */

// ============================================
// 1. System Design Framework
// ============================================

interface SystemDesignFramework {
  step: number;
  name: string;
  duration: string;
  activities: string[];
  deliverables: string[];
}

const DESIGN_FRAMEWORK: SystemDesignFramework[] = [
  {
    step: 1,
    name: 'Requirements Clarification',
    duration: '5-10 minutes',
    activities: [
      'Ask clarifying questions',
      'Identify functional requirements',
      'Identify non-functional requirements',
      'Define scope and constraints',
      'Establish success metrics',
    ],
    deliverables: ['Requirements document', 'Scope definition'],
  },
  {
    step: 2,
    name: 'High-Level Design',
    duration: '10-15 minutes',
    activities: [
      'Draw system architecture',
      'Identify major components',
      'Define data flow',
      'Choose technologies',
      'Identify integration points',
    ],
    deliverables: ['Architecture diagram', 'Component list'],
  },
  {
    step: 3,
    name: 'Deep Dive',
    duration: '15-20 minutes',
    activities: [
      'Design critical components',
      'Define data models',
      'Design APIs',
      'Address scalability',
      'Handle edge cases',
    ],
    deliverables: ['Detailed designs', 'API specs', 'Data models'],
  },
  {
    step: 4,
    name: 'Trade-offs & Wrap-up',
    duration: '5-10 minutes',
    activities: [
      'Discuss trade-offs',
      'Address bottlenecks',
      'Propose improvements',
      'Summarize design',
      'Answer questions',
    ],
    deliverables: ['Trade-off analysis', 'Future improvements'],
  },
];

// ============================================
// 2. Requirements Template
// ============================================

interface FunctionalRequirement {
  id: string;
  description: string;
  priority: 'must-have' | 'should-have' | 'nice-to-have';
  acceptance: string[];
}

interface NonFunctionalRequirement {
  category: string;
  requirement: string;
  target: string;
  measurement: string;
}

class RequirementsGatherer {
  private functional: FunctionalRequirement[] = [];
  private nonFunctional: NonFunctionalRequirement[] = [];

  addFunctional(req: FunctionalRequirement): void {
    this.functional.push(req);
  }

  addNonFunctional(req: NonFunctionalRequirement): void {
    this.nonFunctional.push(req);
  }

  // Common questions to ask
  getClarifyingQuestions(): string[] {
    return [
      'What is the expected scale? (tests/day, users, data volume)',
      'What are the latency requirements?',
      'What is the availability target? (99.9%, 99.99%)',
      'What are the security requirements?',
      'What existing systems need integration?',
      'What is the budget/resource constraint?',
      'Who are the primary users?',
      'What are the peak usage patterns?',
      'What is the data retention policy?',
      'Are there compliance requirements?',
    ];
  }

  generateDocument(): string {
    let doc = '# Requirements Document\n\n';

    doc += '## Functional Requirements\n\n';
    for (const req of this.functional) {
      doc += `### ${req.id}: ${req.description}\n`;
      doc += `Priority: ${req.priority}\n`;
      doc += 'Acceptance Criteria:\n';
      req.acceptance.forEach(a => doc += `- ${a}\n`);
      doc += '\n';
    }

    doc += '## Non-Functional Requirements\n\n';
    doc += '| Category | Requirement | Target | Measurement |\n';
    doc += '|----------|-------------|--------|-------------|\n';
    for (const req of this.nonFunctional) {
      doc += `| ${req.category} | ${req.requirement} | ${req.target} | ${req.measurement} |\n`;
    }

    return doc;
  }
}

// ============================================
// 3. Capacity Estimation
// ============================================

interface CapacityEstimate {
  metric: string;
  daily: number;
  monthly: number;
  yearly: number;
  unit: string;
}

class CapacityEstimator {
  estimate(params: {
    testsPerDay: number;
    avgTestDuration: number; // seconds
    avgResultSize: number; // KB
    retentionDays: number;
  }): CapacityEstimate[] {
    const { testsPerDay, avgTestDuration, avgResultSize, retentionDays } = params;

    return [
      {
        metric: 'Test Executions',
        daily: testsPerDay,
        monthly: testsPerDay * 30,
        yearly: testsPerDay * 365,
        unit: 'tests',
      },
      {
        metric: 'Compute Time',
        daily: (testsPerDay * avgTestDuration) / 3600,
        monthly: (testsPerDay * 30 * avgTestDuration) / 3600,
        yearly: (testsPerDay * 365 * avgTestDuration) / 3600,
        unit: 'hours',
      },
      {
        metric: 'Storage (Results)',
        daily: (testsPerDay * avgResultSize) / 1024,
        monthly: (testsPerDay * 30 * avgResultSize) / 1024,
        yearly: Math.min(testsPerDay * retentionDays * avgResultSize / 1024, testsPerDay * 365 * avgResultSize / 1024),
        unit: 'MB',
      },
      {
        metric: 'Bandwidth',
        daily: (testsPerDay * avgResultSize * 2) / 1024, // upload + download
        monthly: (testsPerDay * 30 * avgResultSize * 2) / 1024,
        yearly: (testsPerDay * 365 * avgResultSize * 2) / 1024,
        unit: 'MB',
      },
    ];
  }

  estimateConcurrency(params: {
    testsPerDay: number;
    avgTestDuration: number;
    peakHours: number;
    peakMultiplier: number;
  }): number {
    const { testsPerDay, avgTestDuration, peakHours, peakMultiplier } = params;

    // Tests during peak hours
    const peakTests = (testsPerDay * peakMultiplier) / (24 / peakHours);

    // Concurrent tests = tests/hour * duration in hours
    const testsPerHour = peakTests / peakHours;
    const durationHours = avgTestDuration / 3600;

    return Math.ceil(testsPerHour * durationHours);
  }

  formatEstimates(estimates: CapacityEstimate[]): string {
    let output = '## Capacity Estimates\n\n';
    output += '| Metric | Daily | Monthly | Yearly | Unit |\n';
    output += '|--------|-------|---------|--------|------|\n';

    for (const est of estimates) {
      output += `| ${est.metric} | ${this.formatNumber(est.daily)} | ${this.formatNumber(est.monthly)} | ${this.formatNumber(est.yearly)} | ${est.unit} |\n`;
    }

    return output;
  }

  private formatNumber(n: number): string {
    if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
    if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
    return n.toFixed(1);
  }
}

// ============================================
// 4. Architecture Components
// ============================================

interface ArchitectureComponent {
  name: string;
  type: ComponentType;
  responsibility: string;
  technologies: string[];
  scalingStrategy: string;
}

type ComponentType = 'service' | 'database' | 'queue' | 'cache' | 'storage' | 'gateway';

const COMMON_COMPONENTS: ArchitectureComponent[] = [
  {
    name: 'API Gateway',
    type: 'gateway',
    responsibility: 'Route requests, authentication, rate limiting',
    technologies: ['Kong', 'AWS API Gateway', 'Nginx'],
    scalingStrategy: 'Horizontal with load balancer',
  },
  {
    name: 'Test Scheduler',
    type: 'service',
    responsibility: 'Schedule and queue test executions',
    technologies: ['Node.js', 'Python', 'Go'],
    scalingStrategy: 'Horizontal with leader election',
  },
  {
    name: 'Test Executor',
    type: 'service',
    responsibility: 'Execute tests and report results',
    technologies: ['Playwright', 'Selenium', 'Cypress'],
    scalingStrategy: 'Horizontal auto-scaling',
  },
  {
    name: 'Result Processor',
    type: 'service',
    responsibility: 'Process and aggregate test results',
    technologies: ['Node.js', 'Python'],
    scalingStrategy: 'Horizontal with partitioning',
  },
  {
    name: 'Message Queue',
    type: 'queue',
    responsibility: 'Decouple services, handle backpressure',
    technologies: ['RabbitMQ', 'Kafka', 'SQS'],
    scalingStrategy: 'Partitioning, multiple consumers',
  },
  {
    name: 'Primary Database',
    type: 'database',
    responsibility: 'Store test definitions, configurations',
    technologies: ['PostgreSQL', 'MySQL'],
    scalingStrategy: 'Read replicas, sharding',
  },
  {
    name: 'Results Database',
    type: 'database',
    responsibility: 'Store test results, metrics',
    technologies: ['MongoDB', 'Elasticsearch', 'TimescaleDB'],
    scalingStrategy: 'Sharding by time/project',
  },
  {
    name: 'Cache Layer',
    type: 'cache',
    responsibility: 'Cache frequently accessed data',
    technologies: ['Redis', 'Memcached'],
    scalingStrategy: 'Cluster mode, consistent hashing',
  },
  {
    name: 'Object Storage',
    type: 'storage',
    responsibility: 'Store artifacts, screenshots, videos',
    technologies: ['S3', 'GCS', 'MinIO'],
    scalingStrategy: 'Managed service auto-scaling',
  },
];

// ============================================
// 5. Trade-off Analysis
// ============================================

interface TradeOff {
  decision: string;
  optionA: { name: string; pros: string[]; cons: string[] };
  optionB: { name: string; pros: string[]; cons: string[] };
  recommendation: string;
  rationale: string;
}

const COMMON_TRADEOFFS: TradeOff[] = [
  {
    decision: 'Database Choice',
    optionA: {
      name: 'SQL (PostgreSQL)',
      pros: ['ACID compliance', 'Complex queries', 'Strong consistency'],
      cons: ['Harder to scale horizontally', 'Schema migrations'],
    },
    optionB: {
      name: 'NoSQL (MongoDB)',
      pros: ['Flexible schema', 'Easy horizontal scaling', 'Fast writes'],
      cons: ['Eventual consistency', 'Limited joins'],
    },
    recommendation: 'SQL for config, NoSQL for results',
    rationale: 'Config needs consistency, results need scale',
  },
  {
    decision: 'Synchronous vs Asynchronous',
    optionA: {
      name: 'Synchronous',
      pros: ['Simpler implementation', 'Immediate feedback', 'Easier debugging'],
      cons: ['Blocking', 'Poor scalability', 'Timeout issues'],
    },
    optionB: {
      name: 'Asynchronous',
      pros: ['Non-blocking', 'Better scalability', 'Resilient'],
      cons: ['Complex error handling', 'Eventual consistency'],
    },
    recommendation: 'Async for test execution',
    rationale: 'Tests are long-running, need non-blocking',
  },
  {
    decision: 'Monolith vs Microservices',
    optionA: {
      name: 'Monolith',
      pros: ['Simple deployment', 'Easy debugging', 'Lower latency'],
      cons: ['Hard to scale parts', 'Single point of failure'],
    },
    optionB: {
      name: 'Microservices',
      pros: ['Independent scaling', 'Technology flexibility', 'Fault isolation'],
      cons: ['Operational complexity', 'Network latency'],
    },
    recommendation: 'Start monolith, extract services',
    rationale: 'Avoid premature optimization',
  },
];

// ============================================
// 6. Example: Design Test Platform
// ============================================

function designTestPlatform(): void {
  console.log('='.repeat(60));
  console.log('📐 SYSTEM DESIGN: TEST EXECUTION PLATFORM');
  console.log('='.repeat(60));

  // Step 1: Requirements
  console.log('\n📋 STEP 1: Requirements\n');

  const requirements = new RequirementsGatherer();

  requirements.addFunctional({
    id: 'FR-1',
    description: 'Execute Playwright tests in parallel',
    priority: 'must-have',
    acceptance: [
      'Support up to 100 concurrent tests',
      'Execute across multiple browsers',
      'Capture screenshots and videos',
    ],
  });

  requirements.addNonFunctional({
    category: 'Performance',
    requirement: 'Test start latency',
    target: '< 5 seconds',
    measurement: 'P95 latency',
  });

  requirements.addNonFunctional({
    category: 'Availability',
    requirement: 'System uptime',
    target: '99.9%',
    measurement: 'Monthly uptime',
  });

  console.log('Clarifying Questions:');
  requirements.getClarifyingQuestions().slice(0, 5).forEach((q, i) =>
    console.log(`  ${i + 1}. ${q}`)
  );

  // Step 2: Capacity
  console.log('\n📊 STEP 2: Capacity Estimation\n');

  const estimator = new CapacityEstimator();
  const estimates = estimator.estimate({
    testsPerDay: 10000,
    avgTestDuration: 30,
    avgResultSize: 500,
    retentionDays: 90,
  });

  console.log('Estimates:');
  estimates.forEach(e =>
    console.log(`  ${e.metric}: ${e.daily.toFixed(0)} ${e.unit}/day`)
  );

  const concurrency = estimator.estimateConcurrency({
    testsPerDay: 10000,
    avgTestDuration: 30,
    peakHours: 8,
    peakMultiplier: 2,
  });
  console.log(`  Peak Concurrency: ${concurrency} tests`);

  // Step 3: Architecture
  console.log('\n🏗️ STEP 3: Architecture Components\n');

  const selectedComponents = COMMON_COMPONENTS.slice(0, 5);
  selectedComponents.forEach(c =>
    console.log(`  ${c.name}: ${c.responsibility}`)
  );

  // Step 4: Trade-offs
  console.log('\n⚖️ STEP 4: Trade-offs\n');

  const tradeoff = COMMON_TRADEOFFS[0];
  console.log(`  Decision: ${tradeoff.decision}`);
  console.log(`  Recommendation: ${tradeoff.recommendation}`);
  console.log(`  Rationale: ${tradeoff.rationale}`);
}

// Run example
designTestPlatform();

/**
 * EXERCISE:
 * 1. Design a test reporting dashboard
 * 2. Design a flaky test detection system
 * 3. Design a test data management system
 * 4. Design a visual regression system
 * 5. Design a distributed test runner
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you approach a system design interview?
 * A1: Follow the framework: clarify requirements,
 *     estimate capacity, design high-level architecture,
 *     deep dive into components, discuss trade-offs.
 *
 * Q2: What makes a good system design answer?
 * A2: Clear communication, structured approach,
 *     justified decisions, awareness of trade-offs,
 *     and consideration of scale and reliability.
 */

/**
 * LEARNING:
 * - Start with requirements clarification
 * - Estimate capacity before designing
 * - Justify every design decision
 * - Discuss trade-offs explicitly
 *
 * ONE LINER:
 * "System design: Think big, start small, scale smart."
 */

export { RequirementsGatherer, CapacityEstimator, DESIGN_FRAMEWORK, COMMON_COMPONENTS };
