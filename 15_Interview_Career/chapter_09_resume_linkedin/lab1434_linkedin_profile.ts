/**
 * Lab 1434: Optimizing Your LinkedIn Profile
 *
 * CONCEPT:
 * LinkedIn is where recruiters find you. An optimized profile increases
 * visibility, attracts opportunities, and establishes your professional
 * brand. It's your 24/7 networking tool.
 *
 * BULLET POINTS:
 * - Profile completeness
 * - Headline optimization
 * - About section
 * - Experience alignment
 * - Skills and endorsements
 *
 * EXAMPLES:
 * - Headline formulas
 * - About section templates
 * - Keyword optimization
 */

// ============================================
// 1. Profile Sections
// ============================================

interface ProfileSection {
  name: string;
  importance: 'critical' | 'important' | 'nice-to-have';
  tips: string[];
  characterLimit?: number;
}

const LINKEDIN_SECTIONS: ProfileSection[] = [
  {
    name: 'Profile Photo',
    importance: 'critical',
    tips: [
      'Professional headshot',
      'Face takes up 60% of frame',
      'Neutral background',
      'Friendly expression',
      'Recent photo (within 2 years)',
    ],
  },
  {
    name: 'Headline',
    importance: 'critical',
    characterLimit: 220,
    tips: [
      'More than just job title',
      'Include key skills/specialties',
      'Use keywords recruiters search',
      'Show value proposition',
    ],
  },
  {
    name: 'About',
    importance: 'critical',
    characterLimit: 2600,
    tips: [
      'First 3 lines are crucial (visible before "see more")',
      'Tell your story',
      'Include keywords naturally',
      'End with call to action',
    ],
  },
  {
    name: 'Experience',
    importance: 'critical',
    tips: [
      'Mirror resume but can be more detailed',
      'Include media (presentations, articles)',
      'Use bullet points for readability',
      'Quantify achievements',
    ],
  },
  {
    name: 'Skills',
    importance: 'important',
    tips: [
      'Add up to 50 skills',
      'Pin top 3 most relevant',
      'Get endorsements from colleagues',
      'Match skills to target roles',
    ],
  },
  {
    name: 'Featured',
    importance: 'important',
    tips: [
      'Showcase best work',
      'Add portfolio links',
      'Include articles/posts',
      'Show certifications',
    ],
  },
  {
    name: 'Recommendations',
    importance: 'nice-to-have',
    tips: [
      'Request from managers/colleagues',
      'Give to receive',
      'Aim for 3-5 quality recommendations',
      'Diverse perspectives (manager, peer, report)',
    ],
  },
];

// ============================================
// 2. Headline Formulas
// ============================================

interface HeadlineFormula {
  name: string;
  formula: string;
  example: string;
  bestFor: string;
}

const HEADLINE_FORMULAS: HeadlineFormula[] = [
  {
    name: 'Title + Specialty',
    formula: '[Title] | [Specialty] | [Key Skill]',
    example: 'Senior SDET | Test Automation | Playwright & TypeScript',
    bestFor: 'Clear positioning',
  },
  {
    name: 'Value Proposition',
    formula: '[Title] helping [audience] achieve [outcome]',
    example: 'Test Automation Engineer helping teams ship quality software faster',
    bestFor: 'Showing impact',
  },
  {
    name: 'Keyword Rich',
    formula: '[Title] • [Skill] • [Skill] • [Skill]',
    example: 'SDET • Playwright • TypeScript • CI/CD • API Testing',
    bestFor: 'Search optimization',
  },
  {
    name: 'Achievement Based',
    formula: '[Title] | [Notable Achievement]',
    example: 'QA Lead | Built automation saving 1000+ hours annually',
    bestFor: 'Standing out',
  },
  {
    name: 'Company + Title',
    formula: '[Title] at [Company] | [Specialty]',
    example: 'Senior SDET at Google | E2E Testing & Quality Engineering',
    bestFor: 'Leveraging brand',
  },
];

// ============================================
// 3. About Section Template
// ============================================

interface AboutTemplate {
  section: string;
  purpose: string;
  example: string;
  wordCount: string;
}

const ABOUT_TEMPLATE: AboutTemplate[] = [
  {
    section: 'Hook',
    purpose: 'Grab attention in first 3 lines',
    example: 'I help engineering teams ship quality software faster through intelligent test automation.',
    wordCount: '1-2 sentences',
  },
  {
    section: 'Story',
    purpose: 'Your professional journey',
    example: 'With 5+ years in test automation, I\'ve built frameworks that reduced testing time by 80% and caught bugs before they reached production.',
    wordCount: '2-3 sentences',
  },
  {
    section: 'Expertise',
    purpose: 'Key skills and specialties',
    example: 'My expertise includes: Playwright, TypeScript, CI/CD pipelines, API testing, and building scalable test architectures.',
    wordCount: '1-2 sentences',
  },
  {
    section: 'Achievements',
    purpose: 'Notable accomplishments',
    example: 'Key achievements: Built automation framework saving 1000+ hours/year, reduced production bugs by 60%, mentored 10+ engineers.',
    wordCount: '2-3 sentences',
  },
  {
    section: 'Call to Action',
    purpose: 'What you want readers to do',
    example: 'Let\'s connect if you\'re interested in test automation, quality engineering, or building reliable software.',
    wordCount: '1 sentence',
  },
];

// ============================================
// 4. Profile Analyzer
// ============================================

interface ProfileAnalysis {
  score: number;
  strengths: string[];
  improvements: string[];
  keywords: string[];
}

class LinkedInProfileAnalyzer {
  analyze(profile: {
    hasPhoto: boolean;
    headlineLength: number;
    aboutLength: number;
    experienceCount: number;
    skillsCount: number;
    recommendationsCount: number;
    connectionsCount: number;
  }): ProfileAnalysis {
    const strengths: string[] = [];
    const improvements: string[] = [];
    let score = 0;

    // Photo
    if (profile.hasPhoto) {
      strengths.push('Has profile photo');
      score += 15;
    } else {
      improvements.push('Add a professional photo');
    }

    // Headline
    if (profile.headlineLength > 50) {
      strengths.push('Optimized headline');
      score += 15;
    } else {
      improvements.push('Expand headline beyond job title');
    }

    // About
    if (profile.aboutLength > 500) {
      strengths.push('Detailed About section');
      score += 20;
    } else if (profile.aboutLength > 200) {
      score += 10;
      improvements.push('Expand About section');
    } else {
      improvements.push('Write a compelling About section');
    }

    // Experience
    if (profile.experienceCount >= 3) {
      strengths.push('Good experience history');
      score += 15;
    } else {
      improvements.push('Add more experience details');
    }

    // Skills
    if (profile.skillsCount >= 20) {
      strengths.push('Comprehensive skills list');
      score += 15;
    } else {
      improvements.push('Add more relevant skills');
    }

    // Recommendations
    if (profile.recommendationsCount >= 3) {
      strengths.push('Has recommendations');
      score += 10;
    } else {
      improvements.push('Request recommendations');
    }

    // Connections
    if (profile.connectionsCount >= 500) {
      strengths.push('Strong network');
      score += 10;
    } else {
      improvements.push('Grow your network');
    }

    return {
      score,
      strengths,
      improvements,
      keywords: ['SDET', 'Test Automation', 'Playwright', 'TypeScript'],
    };
  }
}

// ============================================
// 5. Keywords for QA/SDET
// ============================================

interface KeywordCategory {
  category: string;
  keywords: string[];
}

const LINKEDIN_KEYWORDS: KeywordCategory[] = [
  {
    category: 'Job Titles',
    keywords: ['SDET', 'QA Engineer', 'Test Automation Engineer', 'Quality Engineer', 'QA Lead'],
  },
  {
    category: 'Tools',
    keywords: ['Playwright', 'Cypress', 'Selenium', 'Jest', 'TestNG', 'Postman'],
  },
  {
    category: 'Languages',
    keywords: ['TypeScript', 'JavaScript', 'Python', 'Java', 'C#'],
  },
  {
    category: 'Practices',
    keywords: ['Test Automation', 'CI/CD', 'Agile', 'DevOps', 'Shift-Left Testing'],
  },
  {
    category: 'Testing Types',
    keywords: ['E2E Testing', 'API Testing', 'Performance Testing', 'Security Testing'],
  },
];

// ============================================
// 6. Profile Generator
// ============================================

class LinkedInProfileGenerator {
  generateHeadline(info: {
    title: string;
    skills: string[];
    specialty: string;
  }): string {
    return `${info.title} | ${info.specialty} | ${info.skills.slice(0, 3).join(' • ')}`;
  }

  generateAbout(info: {
    hook: string;
    yearsExperience: number;
    skills: string[];
    achievements: string[];
    cta: string;
  }): string {
    const lines: string[] = [];

    lines.push(info.hook);
    lines.push('');
    lines.push(`With ${info.yearsExperience}+ years in test automation, I specialize in building reliable, scalable testing solutions.`);
    lines.push('');
    lines.push(`🛠️ Expertise: ${info.skills.join(', ')}`);
    lines.push('');
    lines.push('🏆 Key Achievements:');
    info.achievements.forEach(a => lines.push(`• ${a}`));
    lines.push('');
    lines.push(info.cta);

    return lines.join('\n');
  }
}

// ============================================
// 7. Example Usage
// ============================================

function exampleLinkedInProfile(): void {
  console.log('='.repeat(60));
  console.log('💼 OPTIMIZING YOUR LINKEDIN PROFILE');
  console.log('='.repeat(60));

  // 1. Profile sections
  console.log('\n1️⃣ Critical Sections:\n');
  LINKEDIN_SECTIONS.filter(s => s.importance === 'critical').forEach(s =>
    console.log(`   ${s.name}`)
  );

  // 2. Headline formulas
  console.log('\n2️⃣ Headline Formulas:\n');
  HEADLINE_FORMULAS.slice(0, 3).forEach(h =>
    console.log(`   ${h.name}: ${h.example}`)
  );

  // 3. Generate headline
  console.log('\n3️⃣ Generated Headline:\n');
  const generator = new LinkedInProfileGenerator();
  const headline = generator.generateHeadline({
    title: 'Senior SDET',
    skills: ['Playwright', 'TypeScript', 'CI/CD'],
    specialty: 'Test Automation',
  });
  console.log(`   ${headline}`);

  // 4. Analyze profile
  console.log('\n4️⃣ Profile Analysis:\n');
  const analyzer = new LinkedInProfileAnalyzer();
  const analysis = analyzer.analyze({
    hasPhoto: true,
    headlineLength: 80,
    aboutLength: 600,
    experienceCount: 4,
    skillsCount: 25,
    recommendationsCount: 2,
    connectionsCount: 350,
  });

  console.log(`   Score: ${analysis.score}/100`);
  console.log('   Strengths:', analysis.strengths.slice(0, 2).join(', '));
  console.log('   Improve:', analysis.improvements.slice(0, 2).join(', '));

  // 5. Keywords
  console.log('\n5️⃣ Keywords to Include:\n');
  LINKEDIN_KEYWORDS.slice(0, 3).forEach(k =>
    console.log(`   ${k.category}: ${k.keywords.slice(0, 3).join(', ')}`)
  );
}

// Run example
exampleLinkedInProfile();

/**
 * EXERCISE:
 * 1. Audit your current LinkedIn profile
 * 2. Rewrite your headline using a formula
 * 3. Expand your About section
 * 4. Add missing skills
 * 5. Request 3 recommendations
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How often should I update LinkedIn?
 * A1: Update whenever you have new achievements,
 *     skills, or roles. Engage weekly with posts
 *     or comments to stay visible.
 *
 * Q2: Should LinkedIn match my resume exactly?
 * A2: Core info should match, but LinkedIn can
 *     be more detailed and personal. Add media,
 *     longer descriptions, and personality.
 */

/**
 * LEARNING:
 * - LinkedIn is your 24/7 networking tool
 * - Optimize headline for search
 * - Tell your story in About section
 * - Keywords matter for visibility
 *
 * ONE LINER:
 * "Your LinkedIn profile works while you sleep."
 */

export { LinkedInProfileAnalyzer, LinkedInProfileGenerator, HEADLINE_FORMULAS, LINKEDIN_SECTIONS };
