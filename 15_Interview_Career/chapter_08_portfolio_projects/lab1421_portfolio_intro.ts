/**
 * Lab 1421: Building a Test Automation Portfolio
 *
 * CONCEPT:
 * A strong portfolio demonstrates your skills better than any resume.
 * For test automation engineers, showcasing real projects with clean
 * code, good documentation, and CI/CD integration is essential.
 *
 * BULLET POINTS:
 * - Why portfolios matter
 * - What to include
 * - How to present projects
 * - Quality over quantity
 * - Continuous improvement
 *
 * EXAMPLES:
 * - E2E testing framework
 * - API testing suite
 * - CI/CD pipeline project
 */

// ============================================
// 1. Portfolio Strategy
// ============================================

interface PortfolioStrategy {
  targetRole: string;
  requiredSkills: string[];
  projectTypes: ProjectType[];
  timeline: string;
}

interface ProjectType {
  name: string;
  description: string;
  skills: string[];
  complexity: 'beginner' | 'intermediate' | 'advanced';
  timeEstimate: string;
}

const PORTFOLIO_PROJECT_TYPES: ProjectType[] = [
  {
    name: 'E2E Testing Framework',
    description: 'Complete Playwright/Cypress framework with POM',
    skills: ['Playwright', 'TypeScript', 'Page Object Model', 'CI/CD'],
    complexity: 'intermediate',
    timeEstimate: '2-3 weeks',
  },
  {
    name: 'API Testing Suite',
    description: 'REST/GraphQL API testing with data validation',
    skills: ['API Testing', 'JSON Schema', 'Authentication', 'Mocking'],
    complexity: 'intermediate',
    timeEstimate: '1-2 weeks',
  },
  {
    name: 'Visual Regression Tool',
    description: 'Screenshot comparison with baseline management',
    skills: ['Image Processing', 'Playwright', 'Reporting'],
    complexity: 'advanced',
    timeEstimate: '3-4 weeks',
  },
  {
    name: 'Test Data Generator',
    description: 'Dynamic test data creation with factories',
    skills: ['Data Generation', 'Faker.js', 'Database Seeding'],
    complexity: 'beginner',
    timeEstimate: '1 week',
  },
  {
    name: 'Performance Testing Dashboard',
    description: 'Load testing with metrics visualization',
    skills: ['k6/Artillery', 'Grafana', 'Metrics'],
    complexity: 'advanced',
    timeEstimate: '2-3 weeks',
  },
  {
    name: 'Accessibility Testing Suite',
    description: 'Automated a11y testing with axe-core',
    skills: ['Accessibility', 'WCAG', 'axe-core', 'Reporting'],
    complexity: 'intermediate',
    timeEstimate: '1-2 weeks',
  },
];

// ============================================
// 2. Portfolio Checklist
// ============================================

interface PortfolioItem {
  category: string;
  items: ChecklistItem[];
}

interface ChecklistItem {
  item: string;
  importance: 'essential' | 'recommended' | 'nice-to-have';
  tips: string;
}

const PORTFOLIO_CHECKLIST: PortfolioItem[] = [
  {
    category: 'Code Quality',
    items: [
      {
        item: 'Clean, readable code',
        importance: 'essential',
        tips: 'Follow style guides, use meaningful names',
      },
      {
        item: 'Consistent formatting',
        importance: 'essential',
        tips: 'Use Prettier/ESLint with config files',
      },
      {
        item: 'Type safety',
        importance: 'recommended',
        tips: 'Use TypeScript with strict mode',
      },
      {
        item: 'Error handling',
        importance: 'essential',
        tips: 'Handle edge cases gracefully',
      },
    ],
  },
  {
    category: 'Documentation',
    items: [
      {
        item: 'Clear README',
        importance: 'essential',
        tips: 'Include setup, usage, and examples',
      },
      {
        item: 'Code comments',
        importance: 'recommended',
        tips: 'Explain why, not what',
      },
      {
        item: 'Architecture diagram',
        importance: 'nice-to-have',
        tips: 'Visual overview of the system',
      },
      {
        item: 'API documentation',
        importance: 'recommended',
        tips: 'Document public interfaces',
      },
    ],
  },
  {
    category: 'CI/CD',
    items: [
      {
        item: 'GitHub Actions workflow',
        importance: 'essential',
        tips: 'Run tests on every PR',
      },
      {
        item: 'Test reports',
        importance: 'recommended',
        tips: 'Publish HTML reports as artifacts',
      },
      {
        item: 'Code coverage',
        importance: 'nice-to-have',
        tips: 'Show coverage badges',
      },
      {
        item: 'Automated releases',
        importance: 'nice-to-have',
        tips: 'Semantic versioning with changelog',
      },
    ],
  },
  {
    category: 'Testing',
    items: [
      {
        item: 'Unit tests',
        importance: 'essential',
        tips: 'Test utilities and helpers',
      },
      {
        item: 'Integration tests',
        importance: 'recommended',
        tips: 'Test component interactions',
      },
      {
        item: 'E2E tests',
        importance: 'essential',
        tips: 'Real browser testing',
      },
      {
        item: 'Test data management',
        importance: 'recommended',
        tips: 'Fixtures and factories',
      },
    ],
  },
];

// ============================================
// 3. Project Structure Template
// ============================================

interface ProjectStructure {
  name: string;
  type: 'file' | 'directory';
  description: string;
  children?: ProjectStructure[];
}

const RECOMMENDED_STRUCTURE: ProjectStructure = {
  name: 'playwright-test-framework',
  type: 'directory',
  description: 'Root directory',
  children: [
    {
      name: 'src',
      type: 'directory',
      description: 'Source code',
      children: [
        { name: 'pages', type: 'directory', description: 'Page objects' },
        { name: 'components', type: 'directory', description: 'Reusable components' },
        { name: 'utils', type: 'directory', description: 'Helper functions' },
        { name: 'fixtures', type: 'directory', description: 'Test fixtures' },
      ],
    },
    {
      name: 'tests',
      type: 'directory',
      description: 'Test files',
      children: [
        { name: 'e2e', type: 'directory', description: 'E2E tests' },
        { name: 'api', type: 'directory', description: 'API tests' },
        { name: 'visual', type: 'directory', description: 'Visual tests' },
      ],
    },
    {
      name: 'config',
      type: 'directory',
      description: 'Configuration files',
      children: [
        { name: 'environments', type: 'directory', description: 'Env configs' },
      ],
    },
    { name: '.github/workflows', type: 'directory', description: 'CI/CD' },
    { name: 'README.md', type: 'file', description: 'Project documentation' },
    { name: 'playwright.config.ts', type: 'file', description: 'Playwright config' },
    { name: 'package.json', type: 'file', description: 'Dependencies' },
    { name: 'tsconfig.json', type: 'file', description: 'TypeScript config' },
  ],
};

// ============================================
// 4. Portfolio Analyzer
// ============================================

interface PortfolioAnalysis {
  score: number;
  strengths: string[];
  improvements: string[];
  recommendations: string[];
}

class PortfolioAnalyzer {
  analyze(portfolio: PortfolioProject[]): PortfolioAnalysis {
    const strengths: string[] = [];
    const improvements: string[] = [];
    const recommendations: string[] = [];
    let score = 0;

    // Check project count
    if (portfolio.length >= 3) {
      strengths.push('Good number of projects');
      score += 20;
    } else {
      improvements.push('Add more projects (aim for 3-5)');
    }

    // Check variety
    const types = new Set(portfolio.map(p => p.type));
    if (types.size >= 3) {
      strengths.push('Good variety of project types');
      score += 15;
    } else {
      improvements.push('Add variety (E2E, API, performance)');
    }

    // Check documentation
    const documented = portfolio.filter(p => p.hasReadme && p.hasExamples);
    if (documented.length === portfolio.length) {
      strengths.push('All projects well documented');
      score += 20;
    } else {
      improvements.push('Improve documentation on some projects');
    }

    // Check CI/CD
    const withCI = portfolio.filter(p => p.hasCI);
    if (withCI.length >= portfolio.length * 0.8) {
      strengths.push('Good CI/CD coverage');
      score += 15;
    } else {
      improvements.push('Add CI/CD to more projects');
    }

    // Check recent activity
    const recentProjects = portfolio.filter(p => {
      const monthsAgo = (Date.now() - p.lastUpdated.getTime()) / (1000 * 60 * 60 * 24 * 30);
      return monthsAgo < 3;
    });
    if (recentProjects.length > 0) {
      strengths.push('Recent activity shows engagement');
      score += 15;
    } else {
      improvements.push('Update projects to show recent activity');
    }

    // Check tests
    const withTests = portfolio.filter(p => p.hasTests);
    if (withTests.length === portfolio.length) {
      strengths.push('All projects have tests');
      score += 15;
    } else {
      improvements.push('Add tests to all projects');
    }

    // Generate recommendations
    if (score < 50) {
      recommendations.push('Focus on quality over quantity');
      recommendations.push('Complete documentation for existing projects');
    } else if (score < 80) {
      recommendations.push('Add advanced projects to stand out');
      recommendations.push('Write blog posts about your projects');
    } else {
      recommendations.push('Consider contributing to open source');
      recommendations.push('Create video tutorials');
    }

    return { score, strengths, improvements, recommendations };
  }
}

interface PortfolioProject {
  name: string;
  type: string;
  hasReadme: boolean;
  hasExamples: boolean;
  hasCI: boolean;
  hasTests: boolean;
  lastUpdated: Date;
}

// ============================================
// 5. Example Usage
// ============================================

function examplePortfolioIntro(): void {
  console.log('='.repeat(60));
  console.log('📁 BUILDING YOUR TEST AUTOMATION PORTFOLIO');
  console.log('='.repeat(60));

  // 1. Project Types
  console.log('\n1️⃣ Recommended Project Types:\n');
  PORTFOLIO_PROJECT_TYPES.slice(0, 4).forEach(p =>
    console.log(`   ${p.complexity.toUpperCase().padEnd(12)} ${p.name}`)
  );

  // 2. Checklist
  console.log('\n2️⃣ Portfolio Checklist:\n');
  const essentials = PORTFOLIO_CHECKLIST.flatMap(c =>
    c.items.filter(i => i.importance === 'essential')
  );
  essentials.slice(0, 5).forEach(i =>
    console.log(`   ✓ ${i.item}`)
  );

  // 3. Analyze Sample Portfolio
  console.log('\n3️⃣ Portfolio Analysis:\n');

  const analyzer = new PortfolioAnalyzer();
  const samplePortfolio: PortfolioProject[] = [
    { name: 'playwright-framework', type: 'e2e', hasReadme: true, hasExamples: true, hasCI: true, hasTests: true, lastUpdated: new Date() },
    { name: 'api-test-suite', type: 'api', hasReadme: true, hasExamples: false, hasCI: true, hasTests: true, lastUpdated: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000) },
    { name: 'visual-regression', type: 'visual', hasReadme: false, hasExamples: false, hasCI: false, hasTests: false, lastUpdated: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000) },
  ];

  const analysis = analyzer.analyze(samplePortfolio);
  console.log(`   Score: ${analysis.score}/100`);
  console.log('\n   Strengths:');
  analysis.strengths.forEach(s => console.log(`   ✓ ${s}`));
  console.log('\n   Improvements:');
  analysis.improvements.forEach(i => console.log(`   ⚠ ${i}`));
}

// Run example
examplePortfolioIntro();

/**
 * EXERCISE:
 * 1. Create a portfolio strategy
 * 2. Build your first project
 * 3. Document thoroughly
 * 4. Add CI/CD pipeline
 * 5. Get feedback from peers
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What makes a portfolio project stand out?
 * A1: Clean code, comprehensive documentation,
 *     working CI/CD, real-world applicability,
 *     and evidence of problem-solving skills.
 *
 * Q2: How many projects should be in a portfolio?
 * A2: Quality over quantity. 3-5 well-documented,
 *     polished projects are better than 10
 *     incomplete ones.
 */

/**
 * LEARNING:
 * - Portfolio demonstrates real skills
 * - Documentation is as important as code
 * - CI/CD shows professional practices
 * - Regular updates show engagement
 *
 * ONE LINER:
 * "Your portfolio is your proof of work."
 */

export { PortfolioAnalyzer, PORTFOLIO_PROJECT_TYPES, PORTFOLIO_CHECKLIST };
