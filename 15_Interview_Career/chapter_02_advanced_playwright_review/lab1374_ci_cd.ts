/**
 * Lab 1374: CI/CD Integration Review (Interview Prep)
 *
 * CONCEPT:
 * CI/CD integration runs Playwright tests automatically on code changes.
 * Understanding GitHub Actions, Docker, and optimization is essential.
 *
 * BULLET POINTS:
 * - GitHub Actions setup
 * - Docker containerization
 * - Caching strategies
 * - Parallel execution in CI
 * - Artifact management
 *
 * EXAMPLES:
 * - GitHub Actions workflow
 * - Docker configuration
 * - CI optimization techniques
 */

// ============================================
// 1. Interview Questions - CI/CD
// ============================================

interface InterviewQuestion {
  question: string;
  answer: string;
  difficulty: 'easy' | 'medium' | 'hard';
  codeExample?: string;
}

const CICD_QUESTIONS: InterviewQuestion[] = [
  {
    question: 'How do you run Playwright tests in GitHub Actions?',
    answer: `Create a workflow file in .github/workflows/:`,
    difficulty: 'easy',
    codeExample: `name: Playwright Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npx playwright install --with-deps
      - run: npx playwright test`,
  },
  {
    question: 'How do you optimize Playwright in CI?',
    answer: `1) Cache browsers and dependencies
2) Use sharding for parallel execution
3) Only run on relevant file changes
4) Use Docker with pre-installed browsers`,
    difficulty: 'medium',
    codeExample: `# Cache node_modules and browsers
- uses: actions/cache@v4
  with:
    path: |
      ~/.cache/ms-playwright
      node_modules
    key: \${{ runner.os }}-playwright-\${{ hashFiles('**/package-lock.json') }}`,
  },
  {
    question: 'How do you run Playwright in Docker?',
    answer: `Use official Microsoft Playwright Docker images:`,
    difficulty: 'medium',
    codeExample: `FROM mcr.microsoft.com/playwright:v1.40.0-jammy

WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .

CMD ["npx", "playwright", "test"]`,
  },
  {
    question: 'How do you implement sharding in CI?',
    answer: `Use matrix strategy to split tests across jobs:`,
    difficulty: 'hard',
    codeExample: `jobs:
  test:
    strategy:
      fail-fast: false
      matrix:
        shard: [1, 2, 3, 4]
    steps:
      - run: npx playwright test --shard=\${{ matrix.shard }}/4`,
  },
  {
    question: 'How do you handle test artifacts in CI?',
    answer: `Upload reports and traces as GitHub artifacts:`,
    difficulty: 'medium',
    codeExample: `- uses: actions/upload-artifact@v4
  if: always()
  with:
    name: playwright-report
    path: playwright-report/
    retention-days: 30`,
  },
];

// ============================================
// 2. CI/CD Configuration Examples
// ============================================

const CICD_CONFIGS = {
  githubActions: `name: Playwright Tests
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]
jobs:
  test:
    timeout-minutes: 60
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
      - run: npm ci
      - run: npx playwright install --with-deps
      - run: npx playwright test
      - uses: actions/upload-artifact@v4
        if: failure()
        with:
          name: test-results
          path: test-results/`,

  dockerCompose: `version: '3'
services:
  playwright:
    image: mcr.microsoft.com/playwright:v1.40.0-jammy
    volumes:
      - .:/app
    working_dir: /app
    command: npx playwright test`,

  jenkinsfile: `pipeline {
  agent {
    docker {
      image 'mcr.microsoft.com/playwright:v1.40.0-jammy'
    }
  }
  stages {
    stage('Test') {
      steps {
        sh 'npm ci'
        sh 'npx playwright test'
      }
    }
  }
}`,
};

// ============================================
// 3. Quick Reference
// ============================================

const CICD_CHEATSHEET = {
  commands: [
    'npx playwright install --with-deps   // Install browsers + deps',
    'npx playwright test --shard=1/4      // Run shard 1 of 4',
    'npx playwright test --workers=2      // Limit workers',
    'CI=true npx playwright test          // CI mode',
  ],
  dockerImages: [
    'mcr.microsoft.com/playwright:v1.40.0-jammy  // Ubuntu',
    'mcr.microsoft.com/playwright:v1.40.0-focal  // Ubuntu 20.04',
  ],
  envVars: [
    'CI=true                              // Enable CI mode',
    'PLAYWRIGHT_BROWSERS_PATH=0           // Use system browsers',
  ],
};

// ============================================
// 4. Example Usage
// ============================================

function reviewCICD(): void {
  console.log('='.repeat(50));
  console.log('🚀 CI/CD INTEGRATION - INTERVIEW REVIEW');
  console.log('='.repeat(50));

  // Questions
  console.log('\n1️⃣ Interview Questions:\n');
  CICD_QUESTIONS.slice(0, 3).forEach((q, i) => {
    console.log(`   Q${i + 1} [${q.difficulty}]: ${q.question}`);
    console.log(`   A: ${q.answer.split('\n')[0]}\n`);
  });

  // Configs
  console.log('2️⃣ CI/CD Configurations:\n');
  Object.keys(CICD_CONFIGS).forEach(config => {
    console.log(`   📌 ${config}`);
  });

  // Cheatsheet
  console.log('\n3️⃣ Quick Reference:\n');
  CICD_CHEATSHEET.commands.slice(0, 2).forEach(cmd => {
    console.log(`   ${cmd}`);
  });
}

// Run review
reviewCICD();

/**
 * EXERCISE:
 * 1. Review all CI/CD questions
 * 2. Create GitHub Actions workflow
 * 3. Set up Docker container
 * 4. Implement sharding
 * 5. Explain patterns in mock interview
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you reduce CI run time for Playwright tests?
 * A1: Cache browsers, use sharding, run in parallel,
 *     skip unchanged tests, use Docker with pre-built images.
 *
 * Q2: How do you handle flaky tests in CI?
 * A2: Use retries (--retries=2), capture traces on failure,
 *     run with single worker to isolate, fix root cause.
 */

/**
 * LEARNING:
 * - Use official Playwright Docker images
 * - Cache browsers and node_modules
 * - Shard tests across multiple jobs
 * - Upload artifacts for debugging
 *
 * ONE LINER:
 * "CI/CD + Playwright: Catch bugs before they catch users."
 */

export { CICD_QUESTIONS, CICD_CONFIGS, CICD_CHEATSHEET };
