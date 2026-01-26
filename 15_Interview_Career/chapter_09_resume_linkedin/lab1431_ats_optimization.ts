/**
 * Lab 1431: ATS (Applicant Tracking System) Optimization
 *
 * CONCEPT:
 * Most companies use ATS software to filter resumes before humans see them.
 * Understanding how ATS works and optimizing your resume for it is crucial
 * for getting past the initial screening.
 *
 * BULLET POINTS:
 * - How ATS works
 * - Keyword optimization
 * - Format requirements
 * - Common mistakes
 * - Testing your resume
 *
 * EXAMPLES:
 * - Keyword matching
 * - Format optimization
 * - ATS-friendly templates
 */

// ============================================
// 1. ATS Fundamentals
// ============================================

interface ATSFact {
  fact: string;
  implication: string;
  action: string;
}

const ATS_FACTS: ATSFact[] = [
  {
    fact: '75% of resumes are rejected by ATS before human review',
    implication: 'Most resumes never reach a recruiter',
    action: 'Optimize for ATS parsing first',
  },
  {
    fact: 'ATS scans for keywords from job descriptions',
    implication: 'Missing keywords = automatic rejection',
    action: 'Match keywords from job posting',
  },
  {
    fact: 'ATS cannot read images, graphics, or complex formatting',
    implication: 'Fancy designs hurt your chances',
    action: 'Use simple, clean formatting',
  },
  {
    fact: 'ATS ranks candidates by keyword match percentage',
    implication: 'Higher match = higher ranking',
    action: 'Aim for 70%+ keyword match',
  },
  {
    fact: 'Different ATS systems have different parsing capabilities',
    implication: 'What works for one may not work for another',
    action: 'Use universally compatible formats',
  },
];

// ============================================
// 2. Keyword Categories
// ============================================

interface KeywordCategory {
  category: string;
  description: string;
  examples: string[];
  tips: string[];
}

const KEYWORD_CATEGORIES: KeywordCategory[] = [
  {
    category: 'Technical Skills',
    description: 'Tools, languages, frameworks',
    examples: ['Playwright', 'TypeScript', 'Selenium', 'Jest', 'Cypress', 'API Testing'],
    tips: [
      'Use exact names from job posting',
      'Include both full names and acronyms',
      'List specific versions if relevant',
    ],
  },
  {
    category: 'Methodologies',
    description: 'Processes and approaches',
    examples: ['Agile', 'Scrum', 'CI/CD', 'TDD', 'BDD', 'Shift-Left Testing'],
    tips: [
      'Match terminology from job description',
      'Include certifications if applicable',
      'Show practical application',
    ],
  },
  {
    category: 'Job Titles',
    description: 'Role-specific terms',
    examples: ['SDET', 'QA Engineer', 'Test Automation Engineer', 'Quality Engineer'],
    tips: [
      'Use variations of your title',
      'Include target role keywords',
      'Match seniority level terms',
    ],
  },
  {
    category: 'Soft Skills',
    description: 'Non-technical abilities',
    examples: ['Problem-solving', 'Communication', 'Collaboration', 'Leadership'],
    tips: [
      'Use action verbs',
      'Provide context with examples',
      'Quantify when possible',
    ],
  },
  {
    category: 'Industry Terms',
    description: 'Domain-specific vocabulary',
    examples: ['E-commerce', 'FinTech', 'Healthcare', 'SaaS', 'B2B'],
    tips: [
      'Match industry from job posting',
      'Include relevant compliance terms',
      'Show domain expertise',
    ],
  },
];

// ============================================
// 3. ATS-Friendly Format Rules
// ============================================

interface FormatRule {
  rule: string;
  reason: string;
  doThis: string;
  notThis: string;
}

const FORMAT_RULES: FormatRule[] = [
  {
    rule: 'Use standard section headings',
    reason: 'ATS looks for specific section names',
    doThis: 'Experience, Education, Skills',
    notThis: 'Where I\'ve Worked, My Journey',
  },
  {
    rule: 'Use simple formatting',
    reason: 'Complex formatting breaks parsing',
    doThis: 'Bold, italics, bullet points',
    notThis: 'Tables, columns, text boxes',
  },
  {
    rule: 'Use standard fonts',
    reason: 'Unusual fonts may not render',
    doThis: 'Arial, Calibri, Times New Roman',
    notThis: 'Custom or decorative fonts',
  },
  {
    rule: 'Save as .docx or .pdf',
    reason: 'Most compatible formats',
    doThis: '.docx for ATS, .pdf for humans',
    notThis: '.pages, .odt, image files',
  },
  {
    rule: 'Use text, not images',
    reason: 'ATS cannot read images',
    doThis: 'Type out all text',
    notThis: 'Logos, icons, infographics',
  },
  {
    rule: 'Standard date formats',
    reason: 'ATS parses dates for experience',
    doThis: 'Jan 2020 - Present, 2018-2022',
    notThis: '1/20 - now, 2018 to 2022',
  },
];

// ============================================
// 4. Keyword Extractor
// ============================================

class KeywordExtractor {
  extract(jobDescription: string): {
    technical: string[];
    methodologies: string[];
    softSkills: string[];
    other: string[];
  } {
    const technical: string[] = [];
    const methodologies: string[] = [];
    const softSkills: string[] = [];
    const other: string[] = [];

    const techKeywords = [
      'playwright', 'cypress', 'selenium', 'typescript', 'javascript',
      'python', 'java', 'api', 'rest', 'graphql', 'sql', 'git',
      'jenkins', 'github actions', 'docker', 'kubernetes', 'aws',
    ];

    const methodKeywords = [
      'agile', 'scrum', 'ci/cd', 'tdd', 'bdd', 'devops',
      'shift-left', 'continuous', 'automation',
    ];

    const softKeywords = [
      'communication', 'collaboration', 'leadership', 'problem-solving',
      'analytical', 'detail-oriented', 'team player',
    ];

    const lowerDesc = jobDescription.toLowerCase();

    techKeywords.forEach(kw => {
      if (lowerDesc.includes(kw)) technical.push(kw);
    });

    methodKeywords.forEach(kw => {
      if (lowerDesc.includes(kw)) methodologies.push(kw);
    });

    softKeywords.forEach(kw => {
      if (lowerDesc.includes(kw)) softSkills.push(kw);
    });

    return { technical, methodologies, softSkills, other };
  }
}

// ============================================
// 5. ATS Score Calculator
// ============================================

interface ATSScore {
  score: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  formatIssues: string[];
  recommendations: string[];
}

class ATSScoreCalculator {
  calculate(resume: string, jobKeywords: string[]): ATSScore {
    const lowerResume = resume.toLowerCase();
    const matchedKeywords: string[] = [];
    const missingKeywords: string[] = [];

    jobKeywords.forEach(kw => {
      if (lowerResume.includes(kw.toLowerCase())) {
        matchedKeywords.push(kw);
      } else {
        missingKeywords.push(kw);
      }
    });

    const formatIssues = this.checkFormat(resume);
    const score = this.calculateScore(matchedKeywords.length, jobKeywords.length, formatIssues.length);
    const recommendations = this.generateRecommendations(missingKeywords, formatIssues);

    return { score, matchedKeywords, missingKeywords, formatIssues, recommendations };
  }

  private checkFormat(resume: string): string[] {
    const issues: string[] = [];

    // Check for common issues
    if (resume.includes('|') || resume.includes('│')) {
      issues.push('Contains table-like formatting');
    }

    if (!/experience|work history/i.test(resume)) {
      issues.push('Missing standard "Experience" section');
    }

    if (!/education/i.test(resume)) {
      issues.push('Missing "Education" section');
    }

    if (!/skills/i.test(resume)) {
      issues.push('Missing "Skills" section');
    }

    return issues;
  }

  private calculateScore(matched: number, total: number, issues: number): number {
    if (total === 0) return 0;
    const keywordScore = (matched / total) * 80;
    const formatPenalty = issues * 5;
    return Math.max(0, Math.round(keywordScore - formatPenalty));
  }

  private generateRecommendations(missing: string[], issues: string[]): string[] {
    const recommendations: string[] = [];

    if (missing.length > 0) {
      recommendations.push(`Add missing keywords: ${missing.slice(0, 3).join(', ')}`);
    }

    issues.forEach(issue => {
      recommendations.push(`Fix: ${issue}`);
    });

    return recommendations.slice(0, 5);
  }
}

// ============================================
// 6. Resume Section Templates
// ============================================

interface SectionTemplate {
  section: string;
  format: string;
  example: string;
}

const SECTION_TEMPLATES: SectionTemplate[] = [
  {
    section: 'Contact',
    format: 'Name | Email | Phone | LinkedIn | GitHub',
    example: 'John Doe | john@email.com | (555) 123-4567 | linkedin.com/in/johndoe | github.com/johndoe',
  },
  {
    section: 'Summary',
    format: '2-3 sentences with key skills and experience',
    example: 'Test Automation Engineer with 5+ years of experience in Playwright, TypeScript, and CI/CD. Proven track record of reducing regression testing time by 80% and improving test coverage to 90%.',
  },
  {
    section: 'Experience',
    format: 'Title | Company | Location | Dates\n• Achievement with metrics',
    example: 'Senior SDET | Tech Company | San Francisco, CA | Jan 2020 - Present\n• Built Playwright framework reducing test time from 4 hours to 30 minutes',
  },
  {
    section: 'Skills',
    format: 'Category: Skill1, Skill2, Skill3',
    example: 'Testing: Playwright, Cypress, Jest, API Testing\nLanguages: TypeScript, JavaScript, Python\nCI/CD: GitHub Actions, Jenkins, Docker',
  },
];

// ============================================
// 7. Example Usage
// ============================================

function exampleATSOptimization(): void {
  console.log('='.repeat(60));
  console.log('🤖 ATS OPTIMIZATION');
  console.log('='.repeat(60));

  // 1. ATS facts
  console.log('\n1️⃣ ATS Facts:\n');
  ATS_FACTS.slice(0, 3).forEach(f =>
    console.log(`   • ${f.fact}`)
  );

  // 2. Format rules
  console.log('\n2️⃣ Format Rules:\n');
  FORMAT_RULES.slice(0, 3).forEach(r =>
    console.log(`   ✓ ${r.rule}`)
  );

  // 3. Extract keywords
  console.log('\n3️⃣ Keyword Extraction:\n');
  const extractor = new KeywordExtractor();
  const jobDesc = 'Looking for SDET with Playwright, TypeScript, CI/CD experience. Agile environment, strong communication skills.';
  const keywords = extractor.extract(jobDesc);
  console.log(`   Technical: ${keywords.technical.join(', ')}`);
  console.log(`   Methods: ${keywords.methodologies.join(', ')}`);

  // 4. Calculate ATS score
  console.log('\n4️⃣ ATS Score:\n');
  const calculator = new ATSScoreCalculator();
  const resume = `
    Experience
    Senior SDET with Playwright and TypeScript expertise.
    Built CI/CD pipelines using GitHub Actions.
    Education
    BS Computer Science
    Skills
    Playwright, TypeScript, Agile, Communication
  `;
  const jobKeywords = ['playwright', 'typescript', 'ci/cd', 'agile', 'selenium', 'python'];
  const score = calculator.calculate(resume, jobKeywords);

  console.log(`   Score: ${score.score}/100`);
  console.log(`   Matched: ${score.matchedKeywords.join(', ')}`);
  console.log(`   Missing: ${score.missingKeywords.join(', ')}`);
}

// Run example
exampleATSOptimization();

/**
 * EXERCISE:
 * 1. Extract keywords from a job posting
 * 2. Check your resume against those keywords
 * 3. Fix any format issues
 * 4. Calculate your ATS score
 * 5. Iterate until score > 70%
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: Should I use a fancy resume template?
 * A1: No. Simple, clean formatting works best.
 *     Save creativity for your portfolio.
 *     ATS can't read fancy designs.
 *
 * Q2: How do I know if my resume passes ATS?
 * A2: Use online ATS checkers, or copy-paste
 *     into plain text to see what ATS sees.
 *     Aim for 70%+ keyword match.
 */

/**
 * LEARNING:
 * - ATS filters most resumes before humans see them
 * - Keywords from job description are critical
 * - Simple formatting is best
 * - Test your resume before applying
 *
 * ONE LINER:
 * "Beat the bots first, impress humans second."
 */

export { KeywordExtractor, ATSScoreCalculator, ATS_FACTS, FORMAT_RULES };
