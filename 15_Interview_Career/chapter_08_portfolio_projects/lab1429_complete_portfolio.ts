/**
 * Lab 1429: Complete Portfolio Integration
 *
 * CONCEPT:
 * This capstone lab brings together all portfolio elements into a
 * cohesive, professional presentation. A complete portfolio includes
 * GitHub, projects, documentation, demos, and online presence.
 *
 * BULLET POINTS:
 * - Portfolio audit
 * - Integration checklist
 * - Presentation strategy
 * - Maintenance plan
 * - Interview preparation
 *
 * EXAMPLES:
 * - Complete portfolio review
 * - Integration workflow
 * - Maintenance schedule
 */

// ============================================
// 1. Portfolio Components
// ============================================

interface PortfolioComponent {
  name: string;
  description: string;
  required: boolean;
  weight: number;
  checkItems: string[];
}

const PORTFOLIO_COMPONENTS: PortfolioComponent[] = [
  {
    name: 'GitHub Profile',
    description: 'Your technical home base',
    required: true,
    weight: 25,
    checkItems: [
      'Profile README with introduction',
      'Professional photo or avatar',
      'Bio with role and skills',
      'Pinned repositories (4-6)',
      'Consistent activity',
    ],
  },
  {
    name: 'Featured Projects',
    description: 'Showcase of your best work',
    required: true,
    weight: 30,
    checkItems: [
      'At least 3 quality projects',
      'Comprehensive READMEs',
      'Working code with tests',
      'Clear documentation',
      'Variety of skills shown',
    ],
  },
  {
    name: 'Live Demos',
    description: 'Interactive demonstrations',
    required: false,
    weight: 15,
    checkItems: [
      'At least 1 live demo',
      'Video walkthrough',
      'Screenshots in README',
      'Easy to run locally',
    ],
  },
  {
    name: 'Case Studies',
    description: 'Detailed project stories',
    required: false,
    weight: 15,
    checkItems: [
      'At least 2 case studies',
      'Quantifiable results',
      'Problem-solution format',
      'Lessons learned',
    ],
  },
  {
    name: 'Online Presence',
    description: 'Blog, LinkedIn, community',
    required: false,
    weight: 15,
    checkItems: [
      'LinkedIn profile optimized',
      'Blog with technical posts',
      'Community engagement',
      'Consistent branding',
    ],
  },
];

// ============================================
// 2. Portfolio Auditor
// ============================================

interface AuditResult {
  component: string;
  score: number;
  maxScore: number;
  passed: string[];
  failed: string[];
}

interface FullAuditResult {
  totalScore: number;
  maxScore: number;
  grade: string;
  components: AuditResult[];
  recommendations: string[];
}

class PortfolioAuditor {
  audit(portfolio: Map<string, boolean[]>): FullAuditResult {
    const components: AuditResult[] = [];
    let totalScore = 0;
    let maxScore = 0;

    PORTFOLIO_COMPONENTS.forEach(comp => {
      const checks = portfolio.get(comp.name) || [];
      const passed: string[] = [];
      const failed: string[] = [];

      comp.checkItems.forEach((item, i) => {
        if (checks[i]) {
          passed.push(item);
        } else {
          failed.push(item);
        }
      });

      const componentScore = (passed.length / comp.checkItems.length) * comp.weight;
      totalScore += componentScore;
      maxScore += comp.weight;

      components.push({
        component: comp.name,
        score: Math.round(componentScore),
        maxScore: comp.weight,
        passed,
        failed,
      });
    });

    const percentage = (totalScore / maxScore) * 100;
    let grade: string;
    if (percentage >= 90) grade = 'A';
    else if (percentage >= 80) grade = 'B';
    else if (percentage >= 70) grade = 'C';
    else if (percentage >= 60) grade = 'D';
    else grade = 'F';

    const recommendations = this.generateRecommendations(components);

    return {
      totalScore: Math.round(totalScore),
      maxScore,
      grade,
      components,
      recommendations,
    };
  }

  private generateRecommendations(components: AuditResult[]): string[] {
    const recommendations: string[] = [];

    components.forEach(comp => {
      if (comp.failed.length > 0) {
        const priority = comp.failed[0];
        recommendations.push(`${comp.component}: ${priority}`);
      }
    });

    return recommendations.slice(0, 5);
  }
}

// ============================================
// 3. Integration Checklist
// ============================================

interface IntegrationStep {
  step: number;
  name: string;
  description: string;
  tasks: string[];
  timeEstimate: string;
}

const INTEGRATION_STEPS: IntegrationStep[] = [
  {
    step: 1,
    name: 'Audit Current State',
    description: 'Assess what you have',
    tasks: [
      'List all existing projects',
      'Review GitHub profile',
      'Check LinkedIn profile',
      'Identify gaps',
    ],
    timeEstimate: '1-2 hours',
  },
  {
    step: 2,
    name: 'Prioritize Projects',
    description: 'Select best work to showcase',
    tasks: [
      'Choose 3-5 best projects',
      'Ensure variety of skills',
      'Check code quality',
      'Verify tests pass',
    ],
    timeEstimate: '2-3 hours',
  },
  {
    step: 3,
    name: 'Enhance Documentation',
    description: 'Improve all READMEs',
    tasks: [
      'Update project READMEs',
      'Add screenshots/GIFs',
      'Write setup instructions',
      'Add contribution guidelines',
    ],
    timeEstimate: '4-6 hours',
  },
  {
    step: 4,
    name: 'Create Demos',
    description: 'Make projects accessible',
    tasks: [
      'Deploy live demos',
      'Record video walkthroughs',
      'Create sandbox examples',
      'Test all demos work',
    ],
    timeEstimate: '4-8 hours',
  },
  {
    step: 5,
    name: 'Write Case Studies',
    description: 'Tell your project stories',
    tasks: [
      'Select 2-3 projects',
      'Gather metrics',
      'Write case studies',
      'Get feedback',
    ],
    timeEstimate: '4-6 hours',
  },
  {
    step: 6,
    name: 'Optimize Profile',
    description: 'Polish your GitHub presence',
    tasks: [
      'Create profile README',
      'Pin best repositories',
      'Add topics to repos',
      'Update bio and links',
    ],
    timeEstimate: '2-3 hours',
  },
  {
    step: 7,
    name: 'Cross-Link Everything',
    description: 'Connect all pieces',
    tasks: [
      'Link GitHub from LinkedIn',
      'Link projects from profile',
      'Add portfolio to resume',
      'Share on social media',
    ],
    timeEstimate: '1-2 hours',
  },
];

// ============================================
// 4. Maintenance Schedule
// ============================================

interface MaintenanceTask {
  frequency: string;
  tasks: string[];
}

const MAINTENANCE_SCHEDULE: MaintenanceTask[] = [
  {
    frequency: 'Weekly',
    tasks: [
      'Make at least 3-5 commits',
      'Respond to any issues/PRs',
      'Engage on social media',
    ],
  },
  {
    frequency: 'Monthly',
    tasks: [
      'Review and update pinned repos',
      'Check all demos still work',
      'Write or update a blog post',
      'Review GitHub stats',
    ],
  },
  {
    frequency: 'Quarterly',
    tasks: [
      'Full portfolio audit',
      'Update case studies with new metrics',
      'Refresh screenshots',
      'Add new projects if available',
      'Update skills and technologies',
    ],
  },
  {
    frequency: 'Before Job Search',
    tasks: [
      'Complete portfolio audit',
      'Fix all broken links/demos',
      'Update all documentation',
      'Practice presenting projects',
      'Prepare talking points',
    ],
  },
];

// ============================================
// 5. Interview Preparation
// ============================================

interface ProjectTalkingPoints {
  question: string;
  structure: string[];
  example: string;
}

const PROJECT_TALKING_POINTS: ProjectTalkingPoints[] = [
  {
    question: 'Tell me about this project',
    structure: ['Context', 'Problem', 'Solution', 'Result'],
    example: 'At [company], we had [problem]. I built [solution] using [tech]. This resulted in [metrics].',
  },
  {
    question: 'What was the biggest challenge?',
    structure: ['Challenge', 'Approach', 'Solution', 'Learning'],
    example: 'The biggest challenge was [X]. I approached it by [Y]. The solution was [Z]. I learned [lesson].',
  },
  {
    question: 'Why did you choose this technology?',
    structure: ['Requirements', 'Options', 'Decision', 'Outcome'],
    example: 'We needed [requirements]. I evaluated [options]. I chose [tech] because [reasons]. It worked well because [outcome].',
  },
  {
    question: 'What would you do differently?',
    structure: ['Reflection', 'Improvement', 'Why'],
    example: 'Looking back, I would [change]. This would improve [aspect] because [reason].',
  },
];

// ============================================
// 6. Portfolio Score Calculator
// ============================================

class PortfolioScoreCalculator {
  calculate(metrics: {
    projects: number;
    stars: number;
    contributions: number;
    followers: number;
    blogPosts: number;
    caseStudies: number;
  }): { score: number; level: string; nextSteps: string[] } {
    let score = 0;

    // Projects (max 30)
    score += Math.min(metrics.projects * 6, 30);

    // Stars (max 20)
    score += Math.min(metrics.stars * 2, 20);

    // Contributions (max 20)
    score += Math.min(metrics.contributions / 25, 20);

    // Followers (max 10)
    score += Math.min(metrics.followers / 5, 10);

    // Blog posts (max 10)
    score += Math.min(metrics.blogPosts * 2, 10);

    // Case studies (max 10)
    score += Math.min(metrics.caseStudies * 5, 10);

    let level: string;
    if (score >= 80) level = 'Expert';
    else if (score >= 60) level = 'Advanced';
    else if (score >= 40) level = 'Intermediate';
    else if (score >= 20) level = 'Beginner';
    else level = 'Getting Started';

    const nextSteps: string[] = [];
    if (metrics.projects < 5) nextSteps.push('Add more projects');
    if (metrics.caseStudies < 2) nextSteps.push('Write case studies');
    if (metrics.blogPosts < 3) nextSteps.push('Start blogging');
    if (metrics.contributions < 200) nextSteps.push('Increase contributions');

    return { score: Math.round(score), level, nextSteps };
  }
}

// ============================================
// 7. Example Usage
// ============================================

function exampleCompletePortfolio(): void {
  console.log('='.repeat(60));
  console.log('🎯 COMPLETE PORTFOLIO INTEGRATION');
  console.log('='.repeat(60));

  // 1. Components
  console.log('\n1️⃣ Portfolio Components:\n');
  PORTFOLIO_COMPONENTS.forEach(c =>
    console.log(`   ${c.name} (${c.weight}%): ${c.required ? 'Required' : 'Optional'}`)
  );

  // 2. Audit
  console.log('\n2️⃣ Portfolio Audit:\n');
  const auditor = new PortfolioAuditor();
  const portfolio = new Map<string, boolean[]>();
  portfolio.set('GitHub Profile', [true, true, true, true, false]);
  portfolio.set('Featured Projects', [true, true, true, false, true]);
  portfolio.set('Live Demos', [true, false, true, true]);
  portfolio.set('Case Studies', [true, true, false, false]);
  portfolio.set('Online Presence', [true, false, false, true]);

  const audit = auditor.audit(portfolio);
  console.log(`   Score: ${audit.totalScore}/${audit.maxScore} (Grade: ${audit.grade})`);
  console.log('\n   Top Recommendations:');
  audit.recommendations.slice(0, 3).forEach(r => console.log(`   → ${r}`));

  // 3. Integration steps
  console.log('\n3️⃣ Integration Steps:\n');
  INTEGRATION_STEPS.slice(0, 4).forEach(s =>
    console.log(`   ${s.step}. ${s.name} (${s.timeEstimate})`)
  );

  // 4. Score calculation
  console.log('\n4️⃣ Portfolio Score:\n');
  const calculator = new PortfolioScoreCalculator();
  const result = calculator.calculate({
    projects: 4,
    stars: 15,
    contributions: 250,
    followers: 30,
    blogPosts: 3,
    caseStudies: 2,
  });

  console.log(`   Score: ${result.score}/100`);
  console.log(`   Level: ${result.level}`);
  console.log('   Next Steps:', result.nextSteps.slice(0, 2).join(', '));
}

// Run example
exampleCompletePortfolio();

/**
 * EXERCISE:
 * 1. Complete the portfolio audit
 * 2. Follow integration steps
 * 3. Set up maintenance schedule
 * 4. Prepare interview talking points
 * 5. Practice presenting your portfolio
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How long does it take to build a portfolio?
 * A1: A solid portfolio takes 20-40 hours to build
 *     initially. Plan for 2-4 weeks of part-time
 *     work. Maintenance is ongoing.
 *
 * Q2: What's the most important component?
 * A2: Featured projects with good documentation.
 *     Quality projects with clear READMEs make
 *     the strongest impression.
 */

/**
 * LEARNING:
 * - A complete portfolio has multiple components
 * - Regular maintenance keeps it fresh
 * - Prepare to discuss every project
 * - Quality beats quantity
 *
 * ONE LINER:
 * "Your portfolio is your professional story - make it compelling."
 */

export { PortfolioAuditor, PortfolioScoreCalculator, PORTFOLIO_COMPONENTS, INTEGRATION_STEPS };
