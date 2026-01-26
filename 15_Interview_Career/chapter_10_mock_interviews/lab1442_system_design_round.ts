/**
 * Lab 1442: System Design Interview for SDET
 *
 * CONCEPT:
 * System design interviews for SDET roles focus on designing test
 * infrastructure, automation frameworks, and quality systems at scale.
 * You need to think about architecture, scalability, and trade-offs.
 *
 * BULLET POINTS:
 * - SDET-specific design problems
 * - Framework for answering
 * - Key components to discuss
 * - Common patterns
 * - Trade-off discussions
 *
 * EXAMPLES:
 * - Test framework design
 * - CI/CD pipeline design
 * - Test data management
 */

// ============================================
// 1. Common SDET System Design Questions
// ============================================

interface DesignQuestion {
  question: string;
  difficulty: 'medium' | 'hard';
  timeAllocation: string;
  keyTopics: string[];
  followUps: string[];
}

const SDET_DESIGN_QUESTIONS: DesignQuestion[] = [
  {
    question: 'Design a test automation framework for a large e-commerce platform',
    difficulty: 'hard',
    timeAllocation: '45 min',
    keyTopics: ['Architecture', 'Page objects', 'Test data', 'Reporting', 'CI/CD'],
    followUps: ['How would you handle 1000+ tests?', 'How do you manage test data?'],
  },
  {
    question: 'Design a CI/CD pipeline with comprehensive testing',
    difficulty: 'medium',
    timeAllocation: '35 min',
    keyTopics: ['Pipeline stages', 'Test types', 'Parallelization', 'Reporting'],
    followUps: ['How do you handle flaky tests?', 'What about deployment rollback?'],
  },
  {
    question: 'Design a test data management system',
    difficulty: 'medium',
    timeAllocation: '35 min',
    keyTopics: ['Data generation', 'Data isolation', 'Cleanup', 'Sensitive data'],
    followUps: ['How do you handle PII?', 'How do you ensure data freshness?'],
  },
  {
    question: 'Design a distributed test execution system',
    difficulty: 'hard',
    timeAllocation: '45 min',
    keyTopics: ['Parallelization', 'Load balancing', 'Result aggregation', 'Scaling'],
    followUps: ['How do you handle test dependencies?', 'What about resource contention?'],
  },
  {
    question: 'Design a test reporting and analytics dashboard',
    difficulty: 'medium',
    timeAllocation: '35 min',
    keyTopics: ['Metrics', 'Visualization', 'Alerting', 'Historical trends'],
    followUps: ['What metrics matter most?', 'How do you identify flaky tests?'],
  },
];

// ============================================
// 2. System Design Framework
// ============================================

interface DesignStep {
  step: number;
  name: string;
  duration: string;
  questions: string[];
  outputs: string[];
}

const DESIGN_FRAMEWORK: DesignStep[] = [
  {
    step: 1,
    name: 'Requirements Clarification',
    duration: '5 min',
    questions: [
      'What types of tests? (UI, API, unit)',
      'Scale: How many tests? How often?',
      'Team size and skill level?',
      'Existing infrastructure?',
    ],
    outputs: ['Functional requirements', 'Non-functional requirements', 'Constraints'],
  },
  {
    step: 2,
    name: 'High-Level Design',
    duration: '10 min',
    questions: [
      'What are the main components?',
      'How do they interact?',
      'What are the data flows?',
    ],
    outputs: ['Architecture diagram', 'Component list', 'Data flow'],
  },
  {
    step: 3,
    name: 'Deep Dive',
    duration: '15 min',
    questions: [
      'How does each component work?',
      'What technologies to use?',
      'How to handle failures?',
    ],
    outputs: ['Detailed component design', 'Technology choices', 'Error handling'],
  },
  {
    step: 4,
    name: 'Scale & Trade-offs',
    duration: '10 min',
    questions: [
      'How does it scale?',
      'What are the bottlenecks?',
      'What trade-offs did you make?',
    ],
    outputs: ['Scaling strategy', 'Trade-off analysis', 'Future improvements'],
  },
];

// ============================================
// 3. Test Framework Architecture
// ============================================

interface FrameworkComponent {
  name: string;
  purpose: string;
  technologies: string[];
  considerations: string[];
}

const FRAMEWORK_COMPONENTS: FrameworkComponent[] = [
  {
    name: 'Test Runner',
    purpose: 'Execute tests and manage lifecycle',
    technologies: ['Playwright Test', 'Jest', 'Mocha'],
    considerations: ['Parallel execution', 'Retry logic', 'Timeout handling'],
  },
  {
    name: 'Page Objects / Actions',
    purpose: 'Encapsulate UI interactions',
    technologies: ['TypeScript classes', 'Composition patterns'],
    considerations: ['Maintainability', 'Reusability', 'Abstraction level'],
  },
  {
    name: 'Test Data Layer',
    purpose: 'Manage test data creation and cleanup',
    technologies: ['Factories', 'Fixtures', 'API seeding'],
    considerations: ['Isolation', 'Performance', 'Cleanup'],
  },
  {
    name: 'Configuration',
    purpose: 'Environment and test settings',
    technologies: ['Environment variables', 'Config files'],
    considerations: ['Multiple environments', 'Secrets management'],
  },
  {
    name: 'Reporting',
    purpose: 'Results, screenshots, logs',
    technologies: ['HTML reporters', 'Allure', 'Custom dashboards'],
    considerations: ['Debugging info', 'Trends', 'Alerting'],
  },
  {
    name: 'CI/CD Integration',
    purpose: 'Automated execution in pipelines',
    technologies: ['GitHub Actions', 'Jenkins', 'Docker'],
    considerations: ['Parallelization', 'Artifacts', 'Notifications'],
  },
];

// ============================================
// 4. Sample Design: Test Automation Framework
// ============================================

interface DesignSolution {
  title: string;
  requirements: string[];
  architecture: string;
  components: { name: string; description: string }[];
  tradeoffs: { decision: string; tradeoff: string }[];
}

const SAMPLE_DESIGN: DesignSolution = {
  title: 'E-Commerce Test Automation Framework',
  requirements: [
    '500+ E2E tests, 1000+ API tests',
    'Run in CI on every PR',
    'Support multiple environments',
    'Team of 10 engineers',
  ],
  architecture: `
┌─────────────────────────────────────────────────────────┐
│                    CI/CD Pipeline                        │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐    │
│  │ Trigger │→ │  Build  │→ │  Test   │→ │ Report  │    │
│  └─────────┘  └─────────┘  └─────────┘  └─────────┘    │
└─────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────┐
│                 Test Framework Core                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐              │
│  │  Config  │  │  Runner  │  │ Reporter │              │
│  └──────────┘  └──────────┘  └──────────┘              │
└─────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────┐
│                    Test Layers                           │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐              │
│  │   E2E    │  │   API    │  │   Unit   │              │
│  │  Tests   │  │  Tests   │  │  Tests   │              │
│  └──────────┘  └──────────┘  └──────────┘              │
└─────────────────────────────────────────────────────────┘
`,
  components: [
    { name: 'Test Runner', description: 'Playwright Test with parallel execution' },
    { name: 'Page Objects', description: 'Component-based POM with composition' },
    { name: 'API Client', description: 'Typed API client for backend testing' },
    { name: 'Data Factory', description: 'Builder pattern for test data' },
    { name: 'Reporter', description: 'HTML + Slack notifications' },
  ],
  tradeoffs: [
    { decision: 'Playwright over Selenium', tradeoff: 'Modern API vs broader browser support' },
    { decision: 'TypeScript over JavaScript', tradeoff: 'Type safety vs learning curve' },
    { decision: 'Parallel execution', tradeoff: 'Speed vs resource usage' },
  ],
};

// ============================================
// 5. Key Metrics to Discuss
// ============================================

interface DesignMetric {
  metric: string;
  why: string;
  target: string;
}

const DESIGN_METRICS: DesignMetric[] = [
  { metric: 'Test execution time', why: 'Fast feedback loop', target: '<30 min for full suite' },
  { metric: 'Test reliability', why: 'Trust in results', target: '>99% non-flaky' },
  { metric: 'Coverage', why: 'Risk mitigation', target: 'Critical paths 100%' },
  { metric: 'Maintenance cost', why: 'Sustainability', target: '<10% time on maintenance' },
  { metric: 'Time to add new test', why: 'Productivity', target: '<30 min for standard test' },
];

// ============================================
// 6. Example Usage
// ============================================

function exampleSystemDesign(): void {
  console.log('='.repeat(60));
  console.log('🏗️ SYSTEM DESIGN FOR SDET');
  console.log('='.repeat(60));

  // 1. Common questions
  console.log('\n1️⃣ Common Design Questions:\n');
  SDET_DESIGN_QUESTIONS.slice(0, 3).forEach(q =>
    console.log(`   • ${q.question.substring(0, 50)}...`)
  );

  // 2. Design framework
  console.log('\n2️⃣ Design Framework:\n');
  DESIGN_FRAMEWORK.forEach(s =>
    console.log(`   ${s.step}. ${s.name} (${s.duration})`)
  );

  // 3. Framework components
  console.log('\n3️⃣ Framework Components:\n');
  FRAMEWORK_COMPONENTS.slice(0, 4).forEach(c =>
    console.log(`   ${c.name}: ${c.purpose}`)
  );

  // 4. Sample architecture
  console.log('\n4️⃣ Sample Architecture:\n');
  console.log(SAMPLE_DESIGN.architecture);

  // 5. Key metrics
  console.log('\n5️⃣ Key Metrics:\n');
  DESIGN_METRICS.slice(0, 3).forEach(m =>
    console.log(`   ${m.metric}: ${m.target}`)
  );
}

// Run example
exampleSystemDesign();

/**
 * EXERCISE:
 * 1. Practice designing a test framework
 * 2. Draw architecture diagrams
 * 3. Discuss trade-offs aloud
 * 4. Time yourself (45 min)
 * 5. Get feedback from peers
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How detailed should my design be?
 * A1: Start high-level, then dive deep into
 *     1-2 components. Show you can think at
 *     multiple levels of abstraction.
 *
 * Q2: What if I don't know a technology?
 * A2: Focus on concepts and trade-offs.
 *     Say "I'd use a message queue like X"
 *     rather than specific implementation.
 */

/**
 * LEARNING:
 * - Follow a structured framework
 * - Clarify requirements first
 * - Discuss trade-offs explicitly
 * - Draw diagrams
 *
 * ONE LINER:
 * "System design shows how you think about complex problems."
 */

export { SDET_DESIGN_QUESTIONS, DESIGN_FRAMEWORK, FRAMEWORK_COMPONENTS, SAMPLE_DESIGN };
