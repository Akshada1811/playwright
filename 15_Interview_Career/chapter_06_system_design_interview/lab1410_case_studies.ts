/**
 * Lab 1410: System Design Case Studies (Interview)
 *
 * CONCEPT:
 * Practice system design with real-world case studies. These are common
 * interview questions for test automation and QA engineering roles.
 *
 * BULLET POINTS:
 * - Test infrastructure design
 * - Automation framework design
 * - CI/CD pipeline design
 * - Monitoring systems
 *
 * EXAMPLES:
 * - Common case studies
 * - Solution approaches
 */

// ============================================
// 1. Case Study: Test Automation Framework
// ============================================

interface CaseStudy {
  title: string;
  scenario: string;
  requirements: string[];
  keyDecisions: string[];
  components: string[];
}

const CASE_STUDIES: CaseStudy[] = [
  {
    title: 'Design a Test Automation Framework',
    scenario: 'Build a scalable test automation framework for a large e-commerce platform with web, mobile, and API testing needs.',
    requirements: [
      'Support 10,000+ test cases',
      'Run tests in parallel',
      'Support multiple browsers/devices',
      'Integrate with CI/CD',
      'Generate detailed reports',
    ],
    keyDecisions: [
      'Page Object Model for maintainability',
      'Parallel execution with test sharding',
      'Cloud-based browser grid (BrowserStack/Sauce)',
      'Centralized test data management',
      'Allure/HTML reports with screenshots',
    ],
    components: [
      'Test runner (Playwright/Jest)',
      'Page objects layer',
      'API client wrapper',
      'Test data factory',
      'Reporting service',
      'CI/CD integration',
    ],
  },
  {
    title: 'Design a CI/CD Testing Pipeline',
    scenario: 'Create a testing pipeline for a microservices architecture with 50+ services.',
    requirements: [
      'Fast feedback (< 15 min)',
      'Test isolation per service',
      'Contract testing between services',
      'E2E tests for critical flows',
      'Automatic rollback on failure',
    ],
    keyDecisions: [
      'Parallel service testing',
      'Contract tests with Pact',
      'Selective testing based on changes',
      'Staged deployment with gates',
      'Canary releases with monitoring',
    ],
    components: [
      'Unit test stage',
      'Integration test stage',
      'Contract test stage',
      'E2E test stage',
      'Deployment stage',
      'Monitoring/alerting',
    ],
  },
  {
    title: 'Design a Test Data Management System',
    scenario: 'Build a system to manage test data for a banking application with strict data requirements.',
    requirements: [
      'Realistic but anonymized data',
      'Data isolation between tests',
      'Fast data setup/teardown',
      'Support for complex scenarios',
      'Compliance with regulations',
    ],
    keyDecisions: [
      'Data factories for generation',
      'Database snapshots for reset',
      'Containerized test databases',
      'Data masking for PII',
      'Version-controlled seed data',
    ],
    components: [
      'Data factory service',
      'Database provisioner',
      'Data masking tool',
      'Cleanup service',
      'Seed data repository',
    ],
  },
];

// ============================================
// 2. Solution Framework
// ============================================

const SOLUTION_FRAMEWORK = {
  step1: {
    name: 'Clarify Requirements',
    questions: [
      'What types of tests? (unit, integration, E2E)',
      'Scale: How many tests? How often?',
      'Team size and skill level?',
      'Existing infrastructure?',
      'Budget constraints?',
    ],
  },
  step2: {
    name: 'High-Level Design',
    activities: [
      'Identify main components',
      'Define data flow',
      'Choose technologies',
      'Plan for scalability',
    ],
  },
  step3: {
    name: 'Deep Dive',
    focus: [
      'Critical component details',
      'Error handling',
      'Performance optimization',
      'Security considerations',
    ],
  },
  step4: {
    name: 'Trade-offs',
    discuss: [
      'Speed vs thoroughness',
      'Cost vs capability',
      'Simplicity vs flexibility',
      'Build vs buy',
    ],
  },
};

// ============================================
// 3. Common Patterns
// ============================================

const DESIGN_PATTERNS = {
  testPyramid: 'Many unit, some integration, few E2E',
  pageObject: 'Encapsulate page interactions',
  factory: 'Generate test data programmatically',
  builder: 'Construct complex test objects',
  strategy: 'Swap test execution strategies',
  observer: 'Report test events',
};

// ============================================
// 4. Example Usage
// ============================================

function reviewCaseStudies(): void {
  console.log('='.repeat(50));
  console.log('📋 SYSTEM DESIGN CASE STUDIES - INTERVIEW');
  console.log('='.repeat(50));

  // Case studies
  console.log('\n1️⃣ Case Studies:\n');
  CASE_STUDIES.forEach((cs, i) => {
    console.log(`   ${i + 1}. ${cs.title}`);
    console.log(`      Scenario: ${cs.scenario.substring(0, 60)}...`);
    console.log(`      Key: ${cs.keyDecisions[0]}\n`);
  });

  // Framework
  console.log('2️⃣ Solution Framework:\n');
  Object.values(SOLUTION_FRAMEWORK).forEach(step => {
    console.log(`   📌 ${step.name}`);
  });

  // Patterns
  console.log('\n3️⃣ Design Patterns:\n');
  Object.entries(DESIGN_PATTERNS).slice(0, 4).forEach(([name, desc]) => {
    console.log(`   ${name}: ${desc}`);
  });
}

// Run review
reviewCaseStudies();

/**
 * EXERCISE:
 * 1. Practice case study solutions
 * 2. Draw architecture diagrams
 * 3. Discuss trade-offs
 * 4. Estimate scale/capacity
 * 5. Consider failure scenarios
 */

/**
 * LEARNING:
 * - Clarify requirements first
 * - Start high-level, then deep dive
 * - Discuss trade-offs openly
 * - Consider testing aspects
 *
 * ONE LINER:
 * "System design: Requirements → Architecture → Trade-offs."
 */

export { CASE_STUDIES, SOLUTION_FRAMEWORK, DESIGN_PATTERNS };
