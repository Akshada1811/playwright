/**
 * Lab 1400: CI/CD Testing (Testing Concepts Interview)
 *
 * CONCEPT:
 * Continuous Integration and Continuous Delivery require automated testing.
 * Understanding how tests fit into CI/CD pipelines is crucial for interviews.
 *
 * BULLET POINTS:
 * - CI/CD fundamentals
 * - Test automation in pipelines
 * - Test selection strategies
 * - Best practices
 *
 * EXAMPLES:
 * - Pipeline stages
 * - Test strategies
 */

// ============================================
// 1. Interview Questions - CI/CD Testing
// ============================================

interface InterviewQuestion {
  question: string;
  answer: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

const CICD_TESTING_QUESTIONS: InterviewQuestion[] = [
  {
    question: 'What is the difference between CI and CD?',
    answer: `CI (Continuous Integration): Frequently merge code, run automated tests
CD (Continuous Delivery): Automate release process, deploy anytime
CD (Continuous Deployment): Auto-deploy every passing commit
CI catches bugs early, CD ensures releasable code`,
    difficulty: 'easy',
  },
  {
    question: 'Which tests should run in a CI pipeline?',
    answer: `Fast feedback loop:
- Unit tests: Every commit (fast, reliable)
- Integration tests: Every commit or PR
- E2E tests: Critical paths only (slow)
- Smoke tests: Post-deployment
Balance speed vs coverage`,
    difficulty: 'medium',
  },
  {
    question: 'How do you handle flaky tests in CI?',
    answer: `Strategies:
1. Quarantine flaky tests
2. Auto-retry with limit
3. Track flakiness metrics
4. Fix root cause (async issues, race conditions)
5. Don't ignore - they indicate real problems`,
    difficulty: 'medium',
  },
  {
    question: 'What is a test gate or quality gate?',
    answer: `A quality gate is a set of conditions that must pass:
- Minimum code coverage
- All tests passing
- No critical vulnerabilities
- Code review approved
Blocks deployment if criteria not met`,
    difficulty: 'medium',
  },
  {
    question: 'How do you optimize test execution in CI?',
    answer: `Optimization strategies:
- Parallel execution
- Test sharding
- Selective testing (changed files only)
- Caching dependencies
- Running fast tests first
- Skip unchanged test suites`,
    difficulty: 'hard',
  },
];

// ============================================
// 2. CI/CD Pipeline Stages
// ============================================

interface PipelineStage {
  name: string;
  tests: string[];
  timing: string;
  failureAction: string;
}

const PIPELINE_STAGES: PipelineStage[] = [
  {
    name: 'Build',
    tests: ['Lint', 'Type check', 'Unit tests'],
    timing: '< 5 minutes',
    failureAction: 'Block merge',
  },
  {
    name: 'Test',
    tests: ['Integration tests', 'Component tests'],
    timing: '5-15 minutes',
    failureAction: 'Block merge',
  },
  {
    name: 'E2E',
    tests: ['Critical path E2E', 'Smoke tests'],
    timing: '15-30 minutes',
    failureAction: 'Block deploy',
  },
  {
    name: 'Deploy',
    tests: ['Smoke tests', 'Health checks'],
    timing: '< 5 minutes',
    failureAction: 'Rollback',
  },
];

// ============================================
// 3. Test Strategy by Stage
// ============================================

const TEST_STRATEGY = {
  preCommit: {
    tests: ['Lint', 'Format check', 'Affected unit tests'],
    goal: 'Fast local feedback',
    time: '< 30 seconds',
  },
  pullRequest: {
    tests: ['All unit tests', 'Integration tests', 'Coverage check'],
    goal: 'Validate changes',
    time: '< 10 minutes',
  },
  mainBranch: {
    tests: ['Full test suite', 'E2E tests', 'Security scan'],
    goal: 'Ensure quality',
    time: '< 30 minutes',
  },
  deployment: {
    tests: ['Smoke tests', 'Health checks', 'Monitoring'],
    goal: 'Validate deployment',
    time: '< 5 minutes',
  },
};

// ============================================
// 4. Best Practices
// ============================================

const CICD_BEST_PRACTICES = {
  speed: [
    'Run fastest tests first',
    'Parallelize test execution',
    'Cache dependencies',
    'Use test sharding',
  ],
  reliability: [
    'Quarantine flaky tests',
    'Use consistent environments',
    'Retry with exponential backoff',
    'Track test metrics',
  ],
  coverage: [
    'Enforce minimum coverage',
    'Run critical E2E tests',
    'Include security scans',
    'Test infrastructure as code',
  ],
};

// ============================================
// 5. Example Usage
// ============================================

function reviewCiCdTesting(): void {
  console.log('='.repeat(50));
  console.log('🔄 CI/CD TESTING - INTERVIEW REVIEW');
  console.log('='.repeat(50));

  // Questions
  console.log('\n1️⃣ Interview Questions:\n');
  CICD_TESTING_QUESTIONS.slice(0, 3).forEach((q, i) => {
    console.log(`   Q${i + 1} [${q.difficulty}]: ${q.question}`);
    console.log(`   A: ${q.answer.split('\n')[0]}...\n`);
  });

  // Pipeline
  console.log('2️⃣ Pipeline Stages:\n');
  PIPELINE_STAGES.forEach(s => {
    console.log(`   📌 ${s.name}: ${s.tests.join(', ')} (${s.timing})`);
  });

  // Best practices
  console.log('\n3️⃣ Best Practices:\n');
  console.log('   Speed:');
  CICD_BEST_PRACTICES.speed.slice(0, 2).forEach(p => console.log(`     • ${p}`));
  console.log('   Reliability:');
  CICD_BEST_PRACTICES.reliability.slice(0, 2).forEach(p => console.log(`     • ${p}`));
}

// Run review
reviewCiCdTesting();

/**
 * EXERCISE:
 * 1. Design a CI/CD pipeline
 * 2. Choose tests for each stage
 * 3. Handle flaky tests
 * 4. Optimize pipeline speed
 * 5. Define quality gates
 */

/**
 * LEARNING:
 * - Fast feedback is crucial
 * - Right tests at right stage
 * - Flaky tests need fixing
 * - Quality gates prevent bad deploys
 *
 * ONE LINER:
 * "CI/CD: Automate everything, test at every stage."
 */

export { CICD_TESTING_QUESTIONS, PIPELINE_STAGES, TEST_STRATEGY, CICD_BEST_PRACTICES };
