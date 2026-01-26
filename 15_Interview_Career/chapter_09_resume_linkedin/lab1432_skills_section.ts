/**
 * Lab 1432: Crafting the Perfect Skills Section
 *
 * CONCEPT:
 * The skills section is often the first thing recruiters scan. It needs
 * to quickly communicate your technical capabilities while being
 * optimized for both ATS and human readers.
 *
 * BULLET POINTS:
 * - Skill categorization
 * - Proficiency levels
 * - Keyword optimization
 * - Format options
 * - Common mistakes
 *
 * EXAMPLES:
 * - Categorized skills
 * - Proficiency indicators
 * - ATS-friendly formats
 */

// ============================================
// 1. Skill Categories for QA/SDET
// ============================================

interface SkillCategory {
  name: string;
  description: string;
  skills: Skill[];
}

interface Skill {
  name: string;
  aliases: string[];
  importance: 'essential' | 'important' | 'nice-to-have';
}

const QA_SKILL_CATEGORIES: SkillCategory[] = [
  {
    name: 'Test Automation Frameworks',
    description: 'Tools for automated testing',
    skills: [
      { name: 'Playwright', aliases: ['Microsoft Playwright'], importance: 'essential' },
      { name: 'Cypress', aliases: ['Cypress.io'], importance: 'essential' },
      { name: 'Selenium', aliases: ['Selenium WebDriver'], importance: 'important' },
      { name: 'Jest', aliases: ['Jest Testing'], importance: 'important' },
      { name: 'TestNG', aliases: [], importance: 'nice-to-have' },
    ],
  },
  {
    name: 'Programming Languages',
    description: 'Languages for test development',
    skills: [
      { name: 'TypeScript', aliases: ['TS'], importance: 'essential' },
      { name: 'JavaScript', aliases: ['JS', 'ES6'], importance: 'essential' },
      { name: 'Python', aliases: ['Python 3'], importance: 'important' },
      { name: 'Java', aliases: [], importance: 'important' },
      { name: 'C#', aliases: ['.NET'], importance: 'nice-to-have' },
    ],
  },
  {
    name: 'API Testing',
    description: 'Tools and protocols for API testing',
    skills: [
      { name: 'REST API', aliases: ['RESTful APIs'], importance: 'essential' },
      { name: 'Postman', aliases: [], importance: 'important' },
      { name: 'GraphQL', aliases: [], importance: 'important' },
      { name: 'Pact', aliases: ['Contract Testing'], importance: 'nice-to-have' },
      { name: 'OpenAPI', aliases: ['Swagger'], importance: 'nice-to-have' },
    ],
  },
  {
    name: 'CI/CD & DevOps',
    description: 'Continuous integration and deployment',
    skills: [
      { name: 'GitHub Actions', aliases: ['GHA'], importance: 'essential' },
      { name: 'Jenkins', aliases: [], importance: 'important' },
      { name: 'Docker', aliases: ['Containerization'], importance: 'important' },
      { name: 'Kubernetes', aliases: ['K8s'], importance: 'nice-to-have' },
      { name: 'AWS', aliases: ['Amazon Web Services'], importance: 'nice-to-have' },
    ],
  },
  {
    name: 'Testing Types',
    description: 'Types of testing expertise',
    skills: [
      { name: 'E2E Testing', aliases: ['End-to-End Testing'], importance: 'essential' },
      { name: 'Integration Testing', aliases: [], importance: 'essential' },
      { name: 'Performance Testing', aliases: ['Load Testing'], importance: 'important' },
      { name: 'Security Testing', aliases: ['OWASP'], importance: 'important' },
      { name: 'Accessibility Testing', aliases: ['a11y', 'WCAG'], importance: 'nice-to-have' },
    ],
  },
  {
    name: 'Methodologies',
    description: 'Development and testing methodologies',
    skills: [
      { name: 'Agile', aliases: ['Agile Methodology'], importance: 'essential' },
      { name: 'Scrum', aliases: [], importance: 'essential' },
      { name: 'BDD', aliases: ['Behavior-Driven Development', 'Cucumber'], importance: 'important' },
      { name: 'TDD', aliases: ['Test-Driven Development'], importance: 'important' },
      { name: 'Shift-Left Testing', aliases: [], importance: 'nice-to-have' },
    ],
  },
];

// ============================================
// 2. Proficiency Levels
// ============================================

interface ProficiencyLevel {
  level: string;
  description: string;
  criteria: string[];
  yearsTypical: string;
}

const PROFICIENCY_LEVELS: ProficiencyLevel[] = [
  {
    level: 'Expert',
    description: 'Deep expertise, can teach others',
    criteria: [
      'Can architect solutions',
      'Troubleshoot complex issues',
      'Mentor others',
      'Contribute to community',
    ],
    yearsTypical: '4+ years',
  },
  {
    level: 'Advanced',
    description: 'Strong proficiency, works independently',
    criteria: [
      'Handles complex tasks',
      'Makes design decisions',
      'Optimizes performance',
      'Reviews others\' code',
    ],
    yearsTypical: '2-4 years',
  },
  {
    level: 'Intermediate',
    description: 'Solid understanding, needs occasional guidance',
    criteria: [
      'Completes tasks independently',
      'Understands best practices',
      'Debugs common issues',
      'Writes clean code',
    ],
    yearsTypical: '1-2 years',
  },
  {
    level: 'Beginner',
    description: 'Basic knowledge, learning',
    criteria: [
      'Understands fundamentals',
      'Completes simple tasks',
      'Follows documentation',
      'Asks good questions',
    ],
    yearsTypical: '< 1 year',
  },
];

// ============================================
// 3. Skills Section Formats
// ============================================

interface SkillsFormat {
  name: string;
  description: string;
  pros: string[];
  cons: string[];
  example: string;
  bestFor: string;
}

const SKILLS_FORMATS: SkillsFormat[] = [
  {
    name: 'Categorized List',
    description: 'Skills grouped by category',
    pros: ['Easy to scan', 'Shows breadth', 'ATS-friendly'],
    cons: ['Takes more space', 'No proficiency shown'],
    example: `Testing: Playwright, Cypress, Jest, Selenium
Languages: TypeScript, JavaScript, Python
CI/CD: GitHub Actions, Jenkins, Docker`,
    bestFor: 'Most resumes, ATS optimization',
  },
  {
    name: 'Single Line',
    description: 'All skills in one line',
    pros: ['Compact', 'Simple'],
    cons: ['Hard to scan', 'No organization'],
    example: 'Playwright, TypeScript, Cypress, Jest, GitHub Actions, Docker, Agile',
    bestFor: 'Space-constrained resumes',
  },
  {
    name: 'With Proficiency',
    description: 'Skills with proficiency indicators',
    pros: ['Shows depth', 'Honest representation'],
    cons: ['Subjective', 'May undersell'],
    example: `Expert: Playwright, TypeScript, CI/CD
Advanced: Cypress, API Testing, Docker
Intermediate: Python, Kubernetes`,
    bestFor: 'Senior roles, honest self-assessment',
  },
  {
    name: 'With Years',
    description: 'Skills with years of experience',
    pros: ['Objective', 'Clear timeline'],
    cons: ['Years ≠ proficiency', 'Can date you'],
    example: `Playwright (3 years), TypeScript (5 years), Selenium (4 years)`,
    bestFor: 'When years matter for the role',
  },
];

// ============================================
// 4. Skills Section Generator
// ============================================

class SkillsSectionGenerator {
  generate(
    skills: Map<string, string[]>,
    format: 'categorized' | 'single' | 'proficiency'
  ): string {
    switch (format) {
      case 'categorized':
        return this.generateCategorized(skills);
      case 'single':
        return this.generateSingleLine(skills);
      case 'proficiency':
        return this.generateWithProficiency(skills);
      default:
        return this.generateCategorized(skills);
    }
  }

  private generateCategorized(skills: Map<string, string[]>): string {
    const lines: string[] = [];
    skills.forEach((skillList, category) => {
      lines.push(`${category}: ${skillList.join(', ')}`);
    });
    return lines.join('\n');
  }

  private generateSingleLine(skills: Map<string, string[]>): string {
    const allSkills: string[] = [];
    skills.forEach(skillList => allSkills.push(...skillList));
    return allSkills.join(', ');
  }

  private generateWithProficiency(skills: Map<string, string[]>): string {
    const lines: string[] = [];
    skills.forEach((skillList, level) => {
      lines.push(`${level}: ${skillList.join(', ')}`);
    });
    return lines.join('\n');
  }
}

// ============================================
// 5. Skills Matcher
// ============================================

interface MatchResult {
  matched: string[];
  missing: string[];
  extra: string[];
  matchPercentage: number;
}

class SkillsMatcher {
  match(resumeSkills: string[], jobSkills: string[]): MatchResult {
    const normalizedResume = resumeSkills.map(s => s.toLowerCase());
    const normalizedJob = jobSkills.map(s => s.toLowerCase());

    const matched = normalizedJob.filter(s => normalizedResume.includes(s));
    const missing = normalizedJob.filter(s => !normalizedResume.includes(s));
    const extra = normalizedResume.filter(s => !normalizedJob.includes(s));

    const matchPercentage = jobSkills.length > 0
      ? Math.round((matched.length / jobSkills.length) * 100)
      : 0;

    return { matched, missing, extra, matchPercentage };
  }

  suggestAdditions(missing: string[], yourSkills: string[]): string[] {
    // Suggest skills you have that are similar to missing ones
    const suggestions: string[] = [];

    const skillAliases: Map<string, string[]> = new Map([
      ['selenium', ['playwright', 'cypress', 'webdriver']],
      ['java', ['typescript', 'javascript', 'python']],
      ['jenkins', ['github actions', 'gitlab ci', 'circleci']],
    ]);

    missing.forEach(skill => {
      const aliases = skillAliases.get(skill.toLowerCase()) || [];
      aliases.forEach(alias => {
        if (yourSkills.map(s => s.toLowerCase()).includes(alias)) {
          suggestions.push(`Consider adding ${skill} (you know ${alias})`);
        }
      });
    });

    return suggestions;
  }
}

// ============================================
// 6. Common Mistakes
// ============================================

interface SkillsMistake {
  mistake: string;
  why: string;
  fix: string;
}

const COMMON_MISTAKES: SkillsMistake[] = [
  {
    mistake: 'Listing every skill you\'ve ever used',
    why: 'Dilutes your expertise, looks unfocused',
    fix: 'Focus on relevant skills for target role',
  },
  {
    mistake: 'Using vague terms like "various tools"',
    why: 'ATS can\'t match, humans can\'t assess',
    fix: 'Be specific: name exact tools and versions',
  },
  {
    mistake: 'Claiming expertise in everything',
    why: 'Not credible, sets wrong expectations',
    fix: 'Be honest about proficiency levels',
  },
  {
    mistake: 'Forgetting soft skills entirely',
    why: 'Technical skills alone don\'t get jobs',
    fix: 'Include relevant soft skills with context',
  },
  {
    mistake: 'Not updating for each application',
    why: 'Missing keywords for specific job',
    fix: 'Tailor skills section to job description',
  },
];

// ============================================
// 7. Example Usage
// ============================================

function exampleSkillsSection(): void {
  console.log('='.repeat(60));
  console.log('🛠️ CRAFTING YOUR SKILLS SECTION');
  console.log('='.repeat(60));

  // 1. Skill categories
  console.log('\n1️⃣ Key Skill Categories:\n');
  QA_SKILL_CATEGORIES.slice(0, 4).forEach(c =>
    console.log(`   ${c.name}`)
  );

  // 2. Proficiency levels
  console.log('\n2️⃣ Proficiency Levels:\n');
  PROFICIENCY_LEVELS.forEach(l =>
    console.log(`   ${l.level}: ${l.yearsTypical}`)
  );

  // 3. Generate skills section
  console.log('\n3️⃣ Generated Skills Section:\n');
  const generator = new SkillsSectionGenerator();
  const skills = new Map<string, string[]>();
  skills.set('Testing', ['Playwright', 'Cypress', 'Jest']);
  skills.set('Languages', ['TypeScript', 'JavaScript', 'Python']);
  skills.set('CI/CD', ['GitHub Actions', 'Docker']);

  const section = generator.generate(skills, 'categorized');
  console.log(section.split('\n').map(l => `   ${l}`).join('\n'));

  // 4. Match skills
  console.log('\n4️⃣ Skills Matching:\n');
  const matcher = new SkillsMatcher();
  const result = matcher.match(
    ['Playwright', 'TypeScript', 'Jest', 'Docker'],
    ['Playwright', 'TypeScript', 'Selenium', 'Python', 'Docker']
  );

  console.log(`   Match: ${result.matchPercentage}%`);
  console.log(`   Missing: ${result.missing.join(', ')}`);
}

// Run example
exampleSkillsSection();

/**
 * EXERCISE:
 * 1. List all your technical skills
 * 2. Categorize them appropriately
 * 3. Assess your proficiency honestly
 * 4. Match against target job descriptions
 * 5. Optimize for ATS keywords
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: Should I include skills I'm learning?
 * A1: Yes, but be honest. Use "Learning" or
 *     "Familiar with" to indicate level.
 *     Don't claim expertise you don't have.
 *
 * Q2: How many skills should I list?
 * A2: 15-25 skills is typical. Focus on
 *     relevant skills for the role. Quality
 *     over quantity.
 */

/**
 * LEARNING:
 * - Categorize skills for easy scanning
 * - Be honest about proficiency
 * - Tailor to each job application
 * - Include both technical and soft skills
 *
 * ONE LINER:
 * "Your skills section is your technical elevator pitch."
 */

export { SkillsSectionGenerator, SkillsMatcher, QA_SKILL_CATEGORIES, PROFICIENCY_LEVELS };
