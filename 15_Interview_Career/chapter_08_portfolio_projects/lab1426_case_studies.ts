/**
 * Lab 1426: Writing Compelling Case Studies
 *
 * CONCEPT:
 * Case studies tell the story of your projects with measurable impact.
 * They demonstrate not just what you built, but the problems you solved
 * and the value you delivered.
 *
 * BULLET POINTS:
 * - Problem-solution-result format
 * - Quantifiable metrics
 * - Technical depth
 * - Business impact
 * - Lessons learned
 *
 * EXAMPLES:
 * - Test automation ROI case study
 * - Framework migration story
 * - Performance improvement project
 */

// ============================================
// 1. Case Study Structure
// ============================================

interface CaseStudySection {
  name: string;
  description: string;
  questions: string[];
  tips: string[];
}

const CASE_STUDY_STRUCTURE: CaseStudySection[] = [
  {
    name: 'Executive Summary',
    description: 'Brief overview of the project and results',
    questions: [
      'What was the project?',
      'What was the main outcome?',
      'What was the business impact?',
    ],
    tips: [
      'Keep it to 2-3 sentences',
      'Lead with the most impressive result',
      'Make it scannable',
    ],
  },
  {
    name: 'Problem Statement',
    description: 'The challenge that needed to be solved',
    questions: [
      'What was the pain point?',
      'Who was affected?',
      'What was the cost of not solving it?',
    ],
    tips: [
      'Be specific about the problem',
      'Quantify the impact if possible',
      'Show you understood the business need',
    ],
  },
  {
    name: 'Solution',
    description: 'How you approached and solved the problem',
    questions: [
      'What approach did you take?',
      'What technologies did you use?',
      'What were the key design decisions?',
    ],
    tips: [
      'Explain your reasoning',
      'Highlight innovative approaches',
      'Show technical depth',
    ],
  },
  {
    name: 'Implementation',
    description: 'Details of how you built it',
    questions: [
      'What was the architecture?',
      'What challenges did you face?',
      'How did you overcome them?',
    ],
    tips: [
      'Include code snippets',
      'Show before/after comparisons',
      'Discuss trade-offs',
    ],
  },
  {
    name: 'Results',
    description: 'Measurable outcomes and impact',
    questions: [
      'What metrics improved?',
      'What was the ROI?',
      'What feedback did you receive?',
    ],
    tips: [
      'Use specific numbers',
      'Compare before and after',
      'Include testimonials if available',
    ],
  },
  {
    name: 'Lessons Learned',
    description: 'What you learned and would do differently',
    questions: [
      'What worked well?',
      'What would you change?',
      'What did you learn?',
    ],
    tips: [
      'Be honest about challenges',
      'Show growth mindset',
      'Provide actionable insights',
    ],
  },
];

// ============================================
// 2. Metrics Templates
// ============================================

interface MetricTemplate {
  category: string;
  metrics: Metric[];
}

interface Metric {
  name: string;
  formula: string;
  example: string;
  goodResult: string;
}

const METRICS_TEMPLATES: MetricTemplate[] = [
  {
    category: 'Test Automation ROI',
    metrics: [
      {
        name: 'Time Saved',
        formula: '(Manual Time - Automated Time) × Frequency',
        example: '(4 hours - 30 min) × 20 runs/month = 70 hours/month',
        goodResult: '> 50% time reduction',
      },
      {
        name: 'Cost Savings',
        formula: 'Time Saved × Hourly Rate',
        example: '70 hours × $50/hour = $3,500/month',
        goodResult: 'ROI > 200% in first year',
      },
      {
        name: 'Bug Detection Rate',
        formula: 'Bugs Found by Automation / Total Bugs',
        example: '45 / 60 = 75%',
        goodResult: '> 60% of bugs caught',
      },
    ],
  },
  {
    category: 'Quality Improvement',
    metrics: [
      {
        name: 'Test Coverage',
        formula: 'Covered Lines / Total Lines × 100',
        example: '8,500 / 10,000 = 85%',
        goodResult: '> 80% coverage',
      },
      {
        name: 'Defect Escape Rate',
        formula: 'Production Bugs / Total Bugs × 100',
        example: '5 / 50 = 10%',
        goodResult: '< 15% escape rate',
      },
      {
        name: 'Mean Time to Detect',
        formula: 'Average time from bug introduction to detection',
        example: 'Reduced from 5 days to 4 hours',
        goodResult: '> 80% reduction',
      },
    ],
  },
  {
    category: 'Efficiency',
    metrics: [
      {
        name: 'Test Execution Time',
        formula: 'Total time to run test suite',
        example: 'Reduced from 4 hours to 45 minutes',
        goodResult: '> 50% reduction',
      },
      {
        name: 'Flaky Test Rate',
        formula: 'Flaky Tests / Total Tests × 100',
        example: '3 / 500 = 0.6%',
        goodResult: '< 2% flaky rate',
      },
      {
        name: 'CI Pipeline Time',
        formula: 'Time from commit to deployment',
        example: 'Reduced from 2 hours to 20 minutes',
        goodResult: '< 30 minutes',
      },
    ],
  },
];

// ============================================
// 3. Case Study Generator
// ============================================

interface CaseStudyInput {
  title: string;
  company: string;
  role: string;
  duration: string;
  problem: string;
  solution: string;
  technologies: string[];
  metrics: { name: string; before: string; after: string }[];
  lessons: string[];
}

class CaseStudyGenerator {
  generate(input: CaseStudyInput): string {
    const lines: string[] = [];

    // Title
    lines.push(`# ${input.title}\n`);

    // Meta
    lines.push(`**Role:** ${input.role}`);
    lines.push(`**Duration:** ${input.duration}`);
    lines.push(`**Technologies:** ${input.technologies.join(', ')}\n`);

    // Executive Summary
    lines.push('## Executive Summary\n');
    lines.push(`${input.problem.split('.')[0]}. ${input.solution.split('.')[0]}.\n`);

    // Problem
    lines.push('## The Problem\n');
    lines.push(`${input.problem}\n`);

    // Solution
    lines.push('## The Solution\n');
    lines.push(`${input.solution}\n`);

    // Results
    lines.push('## Results\n');
    lines.push('| Metric | Before | After | Improvement |');
    lines.push('|--------|--------|-------|-------------|');
    input.metrics.forEach(m => {
      const improvement = this.calculateImprovement(m.before, m.after);
      lines.push(`| ${m.name} | ${m.before} | ${m.after} | ${improvement} |`);
    });
    lines.push('');

    // Lessons
    lines.push('## Lessons Learned\n');
    input.lessons.forEach(l => lines.push(`- ${l}`));
    lines.push('');

    return lines.join('\n');
  }

  private calculateImprovement(before: string, after: string): string {
    // Try to extract numbers for comparison
    const beforeNum = parseFloat(before.replace(/[^0-9.]/g, ''));
    const afterNum = parseFloat(after.replace(/[^0-9.]/g, ''));

    if (!isNaN(beforeNum) && !isNaN(afterNum) && beforeNum > 0) {
      const change = ((beforeNum - afterNum) / beforeNum) * 100;
      if (change > 0) return `${change.toFixed(0)}% reduction`;
      if (change < 0) return `${Math.abs(change).toFixed(0)}% increase`;
    }

    return 'Significant improvement';
  }
}

// ============================================
// 4. Example Case Studies
// ============================================

interface ExampleCaseStudy {
  title: string;
  summary: string;
  problem: string;
  solution: string;
  results: string[];
}

const EXAMPLE_CASE_STUDIES: ExampleCaseStudy[] = [
  {
    title: 'E-Commerce Test Automation Framework',
    summary: 'Built a Playwright-based framework that reduced regression testing time by 85%',
    problem: 'Manual regression testing took 3 days before each release, causing delays and missed bugs.',
    solution: 'Implemented a Playwright framework with Page Object Model, parallel execution, and CI/CD integration.',
    results: [
      'Reduced regression time from 3 days to 4 hours',
      'Increased test coverage from 40% to 85%',
      'Caught 30% more bugs before production',
      'Enabled daily releases instead of bi-weekly',
    ],
  },
  {
    title: 'API Contract Testing Implementation',
    summary: 'Implemented Pact contract testing to prevent integration failures in microservices',
    problem: 'Frequent integration failures between 12 microservices caused production incidents.',
    solution: 'Implemented consumer-driven contract testing with Pact, integrated into CI pipeline.',
    results: [
      'Reduced integration failures by 90%',
      'Decreased debugging time by 70%',
      'Improved deployment confidence',
      'Enabled independent service deployments',
    ],
  },
  {
    title: 'Visual Regression Testing System',
    summary: 'Built a visual regression system that caught UI bugs before customers',
    problem: 'CSS changes frequently broke UI across browsers, discovered only by customers.',
    solution: 'Created a Playwright-based visual testing system with baseline management and Slack alerts.',
    results: [
      'Caught 95% of visual bugs before release',
      'Reduced customer-reported UI issues by 80%',
      'Automated testing across 3 browsers',
      'Saved 20 hours/week of manual review',
    ],
  },
];

// ============================================
// 5. Case Study Reviewer
// ============================================

interface ReviewResult {
  score: number;
  strengths: string[];
  improvements: string[];
}

class CaseStudyReviewer {
  review(caseStudy: string): ReviewResult {
    const strengths: string[] = [];
    const improvements: string[] = [];
    let score = 0;

    // Check for metrics
    if (/\d+%/.test(caseStudy)) {
      strengths.push('Includes quantifiable metrics');
      score += 25;
    } else {
      improvements.push('Add specific percentages and numbers');
    }

    // Check for before/after
    if (/before|after/i.test(caseStudy)) {
      strengths.push('Shows before/after comparison');
      score += 20;
    } else {
      improvements.push('Add before/after comparisons');
    }

    // Check for technologies
    if (/playwright|cypress|selenium|typescript/i.test(caseStudy)) {
      strengths.push('Mentions specific technologies');
      score += 15;
    } else {
      improvements.push('Specify technologies used');
    }

    // Check for problem statement
    if (/problem|challenge|issue/i.test(caseStudy)) {
      strengths.push('Clear problem statement');
      score += 15;
    } else {
      improvements.push('Add clear problem statement');
    }

    // Check for lessons
    if (/learn|lesson|improve/i.test(caseStudy)) {
      strengths.push('Includes lessons learned');
      score += 15;
    } else {
      improvements.push('Add lessons learned section');
    }

    // Check length
    if (caseStudy.length > 1000) {
      strengths.push('Sufficient detail');
      score += 10;
    } else {
      improvements.push('Add more detail and context');
    }

    return { score, strengths, improvements };
  }
}

// ============================================
// 6. Example Usage
// ============================================

function exampleCaseStudies(): void {
  console.log('='.repeat(60));
  console.log('📋 WRITING CASE STUDIES');
  console.log('='.repeat(60));

  // 1. Structure
  console.log('\n1️⃣ Case Study Structure:\n');
  CASE_STUDY_STRUCTURE.forEach(s =>
    console.log(`   ${s.name}`)
  );

  // 2. Metrics
  console.log('\n2️⃣ Key Metrics to Include:\n');
  METRICS_TEMPLATES[0].metrics.forEach(m =>
    console.log(`   ${m.name}: ${m.goodResult}`)
  );

  // 3. Generate case study
  console.log('\n3️⃣ Generated Case Study Preview:\n');
  const generator = new CaseStudyGenerator();
  const caseStudy = generator.generate({
    title: 'E2E Test Automation Framework',
    company: 'Tech Company',
    role: 'Senior SDET',
    duration: '6 months',
    problem: 'Manual testing took 3 days per release. Team was blocked waiting for QA.',
    solution: 'Built Playwright framework with parallel execution and CI integration.',
    technologies: ['Playwright', 'TypeScript', 'GitHub Actions'],
    metrics: [
      { name: 'Test Time', before: '3 days', after: '4 hours' },
      { name: 'Coverage', before: '40%', after: '85%' },
    ],
    lessons: ['Start with critical paths', 'Invest in test data management'],
  });

  console.log(caseStudy.split('\n').slice(0, 12).map(l => `   ${l}`).join('\n'));

  // 4. Review
  console.log('\n4️⃣ Case Study Review:\n');
  const reviewer = new CaseStudyReviewer();
  const review = reviewer.review(caseStudy);
  console.log(`   Score: ${review.score}/100`);
  console.log('   Strengths:', review.strengths.slice(0, 2).join(', '));
}

// Run example
exampleCaseStudies();

/**
 * EXERCISE:
 * 1. Write a case study for your best project
 * 2. Calculate ROI metrics
 * 3. Get feedback from peers
 * 4. Add to portfolio
 * 5. Practice presenting it
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What makes a compelling case study?
 * A1: Specific metrics, clear problem-solution-result
 *     structure, technical depth, and honest
 *     reflection on lessons learned.
 *
 * Q2: How do you quantify test automation ROI?
 * A2: Calculate time saved, bugs caught earlier,
 *     reduced production incidents, and faster
 *     release cycles. Compare costs vs benefits.
 */

/**
 * LEARNING:
 * - Case studies prove your impact
 * - Metrics make stories credible
 * - Structure helps clarity
 * - Lessons show growth mindset
 *
 * ONE LINER:
 * "Case studies turn projects into proof of value."
 */

export { CaseStudyGenerator, CaseStudyReviewer, CASE_STUDY_STRUCTURE, METRICS_TEMPLATES };
