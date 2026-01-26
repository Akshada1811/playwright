/**
 * Lab 1433: Writing Impactful Experience Bullets
 *
 * CONCEPT:
 * Your experience section tells your professional story. Each bullet
 * should demonstrate impact with specific achievements, not just
 * list responsibilities. Use the STAR method and quantify results.
 *
 * BULLET POINTS:
 * - STAR method (Situation, Task, Action, Result)
 * - Action verbs
 * - Quantifiable achievements
 * - ATS keywords
 * - Avoiding common mistakes
 *
 * EXAMPLES:
 * - Before/after bullet transformations
 * - Metrics and impact statements
 * - Role-specific examples
 */

// ============================================
// 1. STAR Method for Bullets
// ============================================

interface STARBullet {
  situation: string;
  task: string;
  action: string;
  result: string;
  finalBullet: string;
}

const STAR_EXAMPLES: STARBullet[] = [
  {
    situation: 'Manual regression testing took 3 days',
    task: 'Reduce testing time and improve coverage',
    action: 'Built Playwright framework with parallel execution',
    result: 'Reduced testing time by 85%, increased coverage to 90%',
    finalBullet: 'Built Playwright automation framework with parallel execution, reducing regression testing time from 3 days to 4 hours (85% reduction) while increasing test coverage from 40% to 90%',
  },
  {
    situation: 'Frequent production bugs from integration issues',
    task: 'Catch integration bugs earlier',
    action: 'Implemented contract testing with Pact',
    result: 'Reduced production incidents by 70%',
    finalBullet: 'Implemented Pact contract testing across 12 microservices, reducing production integration incidents by 70% and enabling independent deployments',
  },
  {
    situation: 'CI pipeline took 2 hours to complete',
    task: 'Speed up feedback loop for developers',
    action: 'Optimized test suite with parallelization and caching',
    result: 'Reduced pipeline time to 20 minutes',
    finalBullet: 'Optimized CI/CD pipeline through test parallelization and Docker layer caching, reducing build time from 2 hours to 20 minutes (83% improvement)',
  },
];

// ============================================
// 2. Action Verbs by Category
// ============================================

interface ActionVerbCategory {
  category: string;
  verbs: string[];
  useFor: string;
}

const ACTION_VERBS: ActionVerbCategory[] = [
  {
    category: 'Building/Creating',
    verbs: ['Built', 'Developed', 'Created', 'Designed', 'Architected', 'Implemented', 'Established'],
    useFor: 'New frameworks, tools, processes',
  },
  {
    category: 'Improving',
    verbs: ['Improved', 'Enhanced', 'Optimized', 'Streamlined', 'Accelerated', 'Reduced', 'Increased'],
    useFor: 'Performance improvements, efficiency gains',
  },
  {
    category: 'Leading',
    verbs: ['Led', 'Managed', 'Directed', 'Coordinated', 'Mentored', 'Trained', 'Guided'],
    useFor: 'Team leadership, project management',
  },
  {
    category: 'Analyzing',
    verbs: ['Analyzed', 'Evaluated', 'Assessed', 'Investigated', 'Identified', 'Diagnosed', 'Discovered'],
    useFor: 'Problem-solving, root cause analysis',
  },
  {
    category: 'Collaborating',
    verbs: ['Collaborated', 'Partnered', 'Worked with', 'Supported', 'Contributed', 'Facilitated'],
    useFor: 'Cross-team work, stakeholder engagement',
  },
];

// ============================================
// 3. Metrics Templates
// ============================================

interface MetricTemplate {
  category: string;
  metrics: string[];
  examples: string[];
}

const METRIC_TEMPLATES: MetricTemplate[] = [
  {
    category: 'Time Savings',
    metrics: ['Reduced X by Y%', 'Saved X hours per week', 'Accelerated X from Y to Z'],
    examples: [
      'Reduced regression time from 8 hours to 45 minutes (90%)',
      'Saved 20 hours per week through automation',
      'Accelerated release cycle from bi-weekly to daily',
    ],
  },
  {
    category: 'Quality Improvement',
    metrics: ['Increased coverage to X%', 'Reduced bugs by X%', 'Improved detection rate by X%'],
    examples: [
      'Increased test coverage from 40% to 85%',
      'Reduced production bugs by 60%',
      'Improved bug detection rate by 75%',
    ],
  },
  {
    category: 'Scale/Volume',
    metrics: ['Automated X tests', 'Covered X scenarios', 'Tested X endpoints'],
    examples: [
      'Automated 500+ E2E test cases',
      'Covered 200+ user scenarios',
      'Tested 150+ API endpoints',
    ],
  },
  {
    category: 'Team Impact',
    metrics: ['Trained X engineers', 'Mentored X team members', 'Onboarded X new hires'],
    examples: [
      'Trained 15 engineers on Playwright',
      'Mentored 3 junior SDETs',
      'Onboarded 5 new team members',
    ],
  },
];

// ============================================
// 4. Before/After Transformations
// ============================================

interface BulletTransformation {
  before: string;
  issues: string[];
  after: string;
  improvements: string[];
}

const BULLET_TRANSFORMATIONS: BulletTransformation[] = [
  {
    before: 'Responsible for writing automated tests',
    issues: ['Passive voice', 'No metrics', 'Vague'],
    after: 'Built 300+ automated E2E tests using Playwright, achieving 85% coverage and reducing manual testing effort by 70%',
    improvements: ['Active verb', 'Specific numbers', 'Clear impact'],
  },
  {
    before: 'Worked on CI/CD pipeline',
    issues: ['Weak verb', 'No details', 'No outcome'],
    after: 'Designed and implemented GitHub Actions CI/CD pipeline, reducing deployment time from 4 hours to 30 minutes',
    improvements: ['Strong verbs', 'Specific technology', 'Measurable result'],
  },
  {
    before: 'Helped improve test quality',
    issues: ['Vague', 'No specifics', 'Passive'],
    after: 'Implemented code review process and testing standards, reducing bug escape rate from 15% to 3%',
    improvements: ['Specific actions', 'Clear metrics', 'Quantified impact'],
  },
  {
    before: 'Did API testing',
    issues: ['Too brief', 'No context', 'No impact'],
    after: 'Developed comprehensive API test suite covering 150+ endpoints with Pact contract testing, catching 90% of integration issues before deployment',
    improvements: ['Detailed scope', 'Technology mentioned', 'Business impact'],
  },
];

// ============================================
// 5. Experience Bullet Generator
// ============================================

class ExperienceBulletGenerator {
  generate(input: {
    action: string;
    what: string;
    technology: string;
    metric: string;
    impact: string;
  }): string {
    return `${input.action} ${input.what} using ${input.technology}, ${input.metric}, resulting in ${input.impact}`;
  }

  generateFromSTAR(star: {
    situation: string;
    action: string;
    result: string;
  }): string {
    return `${star.action}, ${star.result.toLowerCase()}`;
  }

  improveWeakBullet(bullet: string): string[] {
    const suggestions: string[] = [];

    // Check for weak verbs
    const weakVerbs = ['responsible for', 'helped', 'worked on', 'did', 'was involved'];
    weakVerbs.forEach(verb => {
      if (bullet.toLowerCase().includes(verb)) {
        suggestions.push(`Replace "${verb}" with a strong action verb`);
      }
    });

    // Check for missing metrics
    if (!/\d+/.test(bullet)) {
      suggestions.push('Add quantifiable metrics (numbers, percentages)');
    }

    // Check for missing technology
    const techKeywords = ['playwright', 'cypress', 'selenium', 'typescript', 'api'];
    const hasTech = techKeywords.some(t => bullet.toLowerCase().includes(t));
    if (!hasTech) {
      suggestions.push('Mention specific technologies used');
    }

    // Check length
    if (bullet.length < 50) {
      suggestions.push('Add more detail about impact and scope');
    }

    return suggestions;
  }
}

// ============================================
// 6. Role-Specific Examples
// ============================================

interface RoleExamples {
  role: string;
  bullets: string[];
}

const ROLE_EXAMPLES: RoleExamples[] = [
  {
    role: 'Junior SDET',
    bullets: [
      'Developed 100+ automated test cases using Playwright and TypeScript, contributing to 60% test coverage',
      'Collaborated with developers to implement shift-left testing, catching 40% more bugs in development',
      'Created reusable Page Object Model components, reducing test maintenance time by 30%',
    ],
  },
  {
    role: 'Senior SDET',
    bullets: [
      'Architected Playwright-based E2E framework from scratch, enabling 500+ automated tests with 90% coverage',
      'Led migration from Selenium to Playwright, reducing test execution time by 70% and flakiness by 85%',
      'Mentored team of 4 SDETs, establishing coding standards and review processes',
    ],
  },
  {
    role: 'QA Lead',
    bullets: [
      'Directed quality strategy for 3 product teams, reducing production incidents by 65% year-over-year',
      'Built and managed team of 8 QA engineers, implementing career development framework',
      'Established company-wide testing standards adopted by 50+ engineers across 5 teams',
    ],
  },
];

// ============================================
// 7. Example Usage
// ============================================

function exampleExperienceWriting(): void {
  console.log('='.repeat(60));
  console.log('✍️ WRITING IMPACTFUL EXPERIENCE BULLETS');
  console.log('='.repeat(60));

  // 1. STAR examples
  console.log('\n1️⃣ STAR Method Example:\n');
  const star = STAR_EXAMPLES[0];
  console.log(`   Situation: ${star.situation}`);
  console.log(`   Task: ${star.task}`);
  console.log(`   Action: ${star.action}`);
  console.log(`   Result: ${star.result}`);
  console.log(`\n   Final: ${star.finalBullet.substring(0, 80)}...`);

  // 2. Action verbs
  console.log('\n2️⃣ Strong Action Verbs:\n');
  ACTION_VERBS.slice(0, 3).forEach(c =>
    console.log(`   ${c.category}: ${c.verbs.slice(0, 4).join(', ')}`)
  );

  // 3. Before/After
  console.log('\n3️⃣ Before/After Transformation:\n');
  const transform = BULLET_TRANSFORMATIONS[0];
  console.log(`   Before: ${transform.before}`);
  console.log(`   After: ${transform.after.substring(0, 70)}...`);

  // 4. Generate bullet
  console.log('\n4️⃣ Generated Bullet:\n');
  const generator = new ExperienceBulletGenerator();
  const bullet = generator.generate({
    action: 'Built',
    what: 'comprehensive E2E test framework',
    technology: 'Playwright and TypeScript',
    metric: 'automating 400+ test cases',
    impact: '80% reduction in regression testing time',
  });
  console.log(`   ${bullet.substring(0, 80)}...`);

  // 5. Improvement suggestions
  console.log('\n5️⃣ Bullet Improvement:\n');
  const suggestions = generator.improveWeakBullet('Responsible for testing');
  suggestions.forEach(s => console.log(`   → ${s}`));
}

// Run example
exampleExperienceWriting();

/**
 * EXERCISE:
 * 1. List your top 5 achievements
 * 2. Apply STAR method to each
 * 3. Add metrics and numbers
 * 4. Use strong action verbs
 * 5. Get feedback from peers
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What if I don't have exact metrics?
 * A1: Estimate reasonably. "Reduced by ~50%"
 *     is better than no number. You can also
 *     use ranges: "Automated 200-300 tests".
 *
 * Q2: How many bullets per job?
 * A2: 3-5 bullets for recent roles, 2-3 for
 *     older roles. Focus on most impactful
 *     achievements, not all responsibilities.
 */

/**
 * LEARNING:
 * - Use STAR method for structure
 * - Start with strong action verbs
 * - Quantify everything possible
 * - Focus on impact, not duties
 *
 * ONE LINER:
 * "Show what you achieved, not what you did."
 */

export { ExperienceBulletGenerator, STAR_EXAMPLES, ACTION_VERBS, BULLET_TRANSFORMATIONS };
