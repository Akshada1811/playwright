/**
 * Lab 1422: Selecting Portfolio Projects
 *
 * CONCEPT:
 * Choosing the right projects for your portfolio is strategic.
 * Projects should demonstrate relevant skills, solve real problems,
 * and align with your target roles.
 *
 * BULLET POINTS:
 * - Align with target roles
 * - Demonstrate key skills
 * - Show problem-solving ability
 * - Balance complexity levels
 * - Consider market demand
 *
 * EXAMPLES:
 * - SDET role: E2E + API testing
 * - DevOps: CI/CD + Infrastructure
 * - Performance: Load testing + Monitoring
 */

// ============================================
// 1. Role-Based Project Selection
// ============================================

interface RoleRequirements {
  role: string;
  mustHaveSkills: string[];
  niceToHaveSkills: string[];
  recommendedProjects: ProjectIdea[];
}

interface ProjectIdea {
  name: string;
  description: string;
  skills: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  impact: 'high' | 'medium' | 'low';
  uniqueness: 'common' | 'uncommon' | 'rare';
}

const ROLE_REQUIREMENTS: RoleRequirements[] = [
  {
    role: 'SDET / Test Automation Engineer',
    mustHaveSkills: ['Playwright/Selenium', 'TypeScript/JavaScript', 'CI/CD', 'API Testing'],
    niceToHaveSkills: ['Performance Testing', 'Mobile Testing', 'Security Testing'],
    recommendedProjects: [
      {
        name: 'E2E Testing Framework',
        description: 'Complete Playwright framework with POM, fixtures, and reporting',
        skills: ['Playwright', 'TypeScript', 'Page Object Model'],
        difficulty: 'intermediate',
        impact: 'high',
        uniqueness: 'common',
      },
      {
        name: 'API Contract Testing',
        description: 'Consumer-driven contract testing with Pact',
        skills: ['Pact', 'API Testing', 'Microservices'],
        difficulty: 'intermediate',
        impact: 'high',
        uniqueness: 'uncommon',
      },
      {
        name: 'Test Data Factory',
        description: 'Dynamic test data generation with factories',
        skills: ['Faker.js', 'TypeScript', 'Database'],
        difficulty: 'beginner',
        impact: 'medium',
        uniqueness: 'uncommon',
      },
    ],
  },
  {
    role: 'QA Lead / Manager',
    mustHaveSkills: ['Test Strategy', 'Team Leadership', 'Metrics', 'Process Improvement'],
    niceToHaveSkills: ['Automation', 'DevOps', 'Agile'],
    recommendedProjects: [
      {
        name: 'Test Metrics Dashboard',
        description: 'Quality metrics visualization and reporting',
        skills: ['Data Visualization', 'Metrics', 'Reporting'],
        difficulty: 'intermediate',
        impact: 'high',
        uniqueness: 'uncommon',
      },
      {
        name: 'Test Strategy Template',
        description: 'Comprehensive test strategy documentation',
        skills: ['Documentation', 'Strategy', 'Risk Analysis'],
        difficulty: 'beginner',
        impact: 'high',
        uniqueness: 'common',
      },
    ],
  },
  {
    role: 'Performance Engineer',
    mustHaveSkills: ['Load Testing', 'Performance Analysis', 'Monitoring', 'Profiling'],
    niceToHaveSkills: ['Cloud', 'Distributed Systems', 'Database Tuning'],
    recommendedProjects: [
      {
        name: 'Load Testing Framework',
        description: 'k6/Artillery framework with custom metrics',
        skills: ['k6', 'JavaScript', 'Metrics'],
        difficulty: 'intermediate',
        impact: 'high',
        uniqueness: 'uncommon',
      },
      {
        name: 'Performance Dashboard',
        description: 'Real-time performance monitoring with Grafana',
        skills: ['Grafana', 'Prometheus', 'Visualization'],
        difficulty: 'advanced',
        impact: 'high',
        uniqueness: 'uncommon',
      },
    ],
  },
];

// ============================================
// 2. Project Evaluation Matrix
// ============================================

interface EvaluationCriteria {
  name: string;
  weight: number;
  description: string;
}

const EVALUATION_CRITERIA: EvaluationCriteria[] = [
  { name: 'Relevance', weight: 25, description: 'How relevant to target role' },
  { name: 'Complexity', weight: 20, description: 'Technical depth demonstrated' },
  { name: 'Uniqueness', weight: 15, description: 'Stands out from common projects' },
  { name: 'Completeness', weight: 20, description: 'Fully functional with docs' },
  { name: 'Maintainability', weight: 10, description: 'Clean code, good structure' },
  { name: 'Impact', weight: 10, description: 'Solves real problems' },
];

class ProjectEvaluator {
  evaluate(project: ProjectIdea, targetRole: string): ProjectScore {
    const scores: { criteria: string; score: number; weighted: number }[] = [];

    // Relevance
    const roleReq = ROLE_REQUIREMENTS.find(r => r.role === targetRole);
    const relevanceScore = roleReq
      ? this.calculateRelevance(project.skills, roleReq.mustHaveSkills)
      : 50;
    scores.push({
      criteria: 'Relevance',
      score: relevanceScore,
      weighted: relevanceScore * 0.25,
    });

    // Complexity
    const complexityScore = project.difficulty === 'advanced' ? 90
      : project.difficulty === 'intermediate' ? 70 : 50;
    scores.push({
      criteria: 'Complexity',
      score: complexityScore,
      weighted: complexityScore * 0.20,
    });

    // Uniqueness
    const uniquenessScore = project.uniqueness === 'rare' ? 90
      : project.uniqueness === 'uncommon' ? 70 : 50;
    scores.push({
      criteria: 'Uniqueness',
      score: uniquenessScore,
      weighted: uniquenessScore * 0.15,
    });

    // Impact
    const impactScore = project.impact === 'high' ? 90
      : project.impact === 'medium' ? 70 : 50;
    scores.push({
      criteria: 'Impact',
      score: impactScore,
      weighted: impactScore * 0.10,
    });

    const totalScore = scores.reduce((sum, s) => sum + s.weighted, 0);

    return {
      project: project.name,
      totalScore: Math.round(totalScore),
      breakdown: scores,
      recommendation: this.getRecommendation(totalScore),
    };
  }

  private calculateRelevance(projectSkills: string[], requiredSkills: string[]): number {
    const matches = projectSkills.filter(s =>
      requiredSkills.some(r => r.toLowerCase().includes(s.toLowerCase()))
    );
    return Math.min(100, (matches.length / requiredSkills.length) * 100 + 30);
  }

  private getRecommendation(score: number): string {
    if (score >= 80) return 'Highly recommended - prioritize this project';
    if (score >= 60) return 'Good choice - include in portfolio';
    if (score >= 40) return 'Consider - may need enhancement';
    return 'Low priority - focus on other projects first';
  }
}

interface ProjectScore {
  project: string;
  totalScore: number;
  breakdown: { criteria: string; score: number; weighted: number }[];
  recommendation: string;
}

// ============================================
// 3. Project Ideas by Skill Level
// ============================================

interface SkillLevelProjects {
  level: string;
  experience: string;
  projects: ProjectIdea[];
}

const PROJECTS_BY_LEVEL: SkillLevelProjects[] = [
  {
    level: 'Beginner',
    experience: '0-1 years',
    projects: [
      {
        name: 'Todo App E2E Tests',
        description: 'Basic Playwright tests for a todo application',
        skills: ['Playwright', 'JavaScript', 'Assertions'],
        difficulty: 'beginner',
        impact: 'low',
        uniqueness: 'common',
      },
      {
        name: 'API Test Collection',
        description: 'Postman/REST API tests for public APIs',
        skills: ['API Testing', 'JSON', 'HTTP'],
        difficulty: 'beginner',
        impact: 'medium',
        uniqueness: 'common',
      },
      {
        name: 'Test Utilities Library',
        description: 'Reusable helper functions for testing',
        skills: ['JavaScript', 'Utilities', 'npm'],
        difficulty: 'beginner',
        impact: 'medium',
        uniqueness: 'common',
      },
    ],
  },
  {
    level: 'Intermediate',
    experience: '1-3 years',
    projects: [
      {
        name: 'Full E2E Framework',
        description: 'Complete framework with POM, fixtures, reporting',
        skills: ['Playwright', 'TypeScript', 'CI/CD', 'Reporting'],
        difficulty: 'intermediate',
        impact: 'high',
        uniqueness: 'common',
      },
      {
        name: 'Visual Regression Suite',
        description: 'Screenshot comparison with baseline management',
        skills: ['Visual Testing', 'Image Comparison', 'Playwright'],
        difficulty: 'intermediate',
        impact: 'high',
        uniqueness: 'uncommon',
      },
      {
        name: 'BDD Test Framework',
        description: 'Cucumber/Gherkin with Playwright integration',
        skills: ['BDD', 'Cucumber', 'Gherkin', 'Playwright'],
        difficulty: 'intermediate',
        impact: 'medium',
        uniqueness: 'common',
      },
    ],
  },
  {
    level: 'Advanced',
    experience: '3+ years',
    projects: [
      {
        name: 'AI Test Generator',
        description: 'LLM-powered test case generation',
        skills: ['AI/ML', 'LLM APIs', 'Code Generation'],
        difficulty: 'advanced',
        impact: 'high',
        uniqueness: 'rare',
      },
      {
        name: 'Self-Healing Framework',
        description: 'Auto-fix broken locators using ML',
        skills: ['Machine Learning', 'Playwright', 'Locator Strategies'],
        difficulty: 'advanced',
        impact: 'high',
        uniqueness: 'rare',
      },
      {
        name: 'Distributed Test Runner',
        description: 'Parallel test execution across machines',
        skills: ['Distributed Systems', 'Docker', 'Orchestration'],
        difficulty: 'advanced',
        impact: 'high',
        uniqueness: 'uncommon',
      },
    ],
  },
];

// ============================================
// 4. Portfolio Balancer
// ============================================

class PortfolioBalancer {
  balance(projects: ProjectIdea[]): PortfolioBalance {
    const difficulties = this.countBy(projects, 'difficulty');
    const impacts = this.countBy(projects, 'impact');
    const uniqueness = this.countBy(projects, 'uniqueness');

    const issues: string[] = [];
    const suggestions: string[] = [];

    // Check difficulty balance
    if (!difficulties['advanced'] || difficulties['advanced'] < 1) {
      issues.push('No advanced projects');
      suggestions.push('Add at least one advanced project to stand out');
    }

    if (!difficulties['beginner'] && projects.length < 3) {
      suggestions.push('Start with a beginner project to build momentum');
    }

    // Check impact
    if (!impacts['high'] || impacts['high'] < 2) {
      issues.push('Few high-impact projects');
      suggestions.push('Focus on projects that solve real problems');
    }

    // Check uniqueness
    if (!uniqueness['uncommon'] && !uniqueness['rare']) {
      issues.push('All projects are common');
      suggestions.push('Add unique projects to differentiate yourself');
    }

    // Check variety
    const allSkills = projects.flatMap(p => p.skills);
    const uniqueSkills = new Set(allSkills);
    if (uniqueSkills.size < 5) {
      issues.push('Limited skill variety');
      suggestions.push('Add projects showcasing different skills');
    }

    return {
      totalProjects: projects.length,
      difficultyDistribution: difficulties,
      impactDistribution: impacts,
      uniquenessDistribution: uniqueness,
      skillsCovered: Array.from(uniqueSkills),
      issues,
      suggestions,
      isBalanced: issues.length === 0,
    };
  }

  private countBy(projects: ProjectIdea[], key: keyof ProjectIdea): Record<string, number> {
    return projects.reduce((acc, p) => {
      const value = p[key] as string;
      acc[value] = (acc[value] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  }
}

interface PortfolioBalance {
  totalProjects: number;
  difficultyDistribution: Record<string, number>;
  impactDistribution: Record<string, number>;
  uniquenessDistribution: Record<string, number>;
  skillsCovered: string[];
  issues: string[];
  suggestions: string[];
  isBalanced: boolean;
}

// ============================================
// 5. Example Usage
// ============================================

function exampleProjectSelection(): void {
  console.log('='.repeat(60));
  console.log('🎯 SELECTING PORTFOLIO PROJECTS');
  console.log('='.repeat(60));

  // 1. Role-based recommendations
  console.log('\n1️⃣ Projects for SDET Role:\n');
  const sdetRole = ROLE_REQUIREMENTS.find(r => r.role.includes('SDET'));
  sdetRole?.recommendedProjects.forEach(p =>
    console.log(`   ${p.difficulty.toUpperCase().padEnd(12)} ${p.name}`)
  );

  // 2. Evaluate a project
  console.log('\n2️⃣ Project Evaluation:\n');
  const evaluator = new ProjectEvaluator();
  const project: ProjectIdea = {
    name: 'E2E Testing Framework',
    description: 'Complete Playwright framework',
    skills: ['Playwright', 'TypeScript', 'CI/CD'],
    difficulty: 'intermediate',
    impact: 'high',
    uniqueness: 'common',
  };

  const score = evaluator.evaluate(project, 'SDET / Test Automation Engineer');
  console.log(`   Project: ${score.project}`);
  console.log(`   Score: ${score.totalScore}/100`);
  console.log(`   ${score.recommendation}`);

  // 3. Balance check
  console.log('\n3️⃣ Portfolio Balance:\n');
  const balancer = new PortfolioBalancer();
  const myProjects = PROJECTS_BY_LEVEL[1].projects; // Intermediate
  const balance = balancer.balance(myProjects);

  console.log(`   Projects: ${balance.totalProjects}`);
  console.log(`   Skills: ${balance.skillsCovered.length}`);
  console.log(`   Balanced: ${balance.isBalanced ? 'Yes' : 'No'}`);

  if (balance.suggestions.length > 0) {
    console.log('\n   Suggestions:');
    balance.suggestions.forEach(s => console.log(`   → ${s}`));
  }
}

// Run example
exampleProjectSelection();

/**
 * EXERCISE:
 * 1. Identify your target role
 * 2. Evaluate your current projects
 * 3. Identify skill gaps
 * 4. Plan new projects
 * 5. Create a timeline
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you choose between similar projects?
 * A1: Consider uniqueness, your existing skills,
 *     time investment, and potential impact.
 *     Choose projects that fill gaps in your portfolio.
 *
 * Q2: Should you include incomplete projects?
 * A2: No. Only include polished, working projects.
 *     An incomplete project reflects poorly.
 *     Better to have fewer complete projects.
 */

/**
 * LEARNING:
 * - Align projects with target roles
 * - Balance difficulty and impact
 * - Unique projects stand out
 * - Quality over quantity
 *
 * ONE LINER:
 * "Choose projects that tell your professional story."
 */

export { ProjectEvaluator, PortfolioBalancer, ROLE_REQUIREMENTS, PROJECTS_BY_LEVEL };
