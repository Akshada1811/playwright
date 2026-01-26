/**
 * Lab 1430: Resume Basics for QA/SDET Engineers
 *
 * CONCEPT:
 * A strong resume is your first impression. For QA/SDET roles, your resume
 * must highlight technical skills, testing expertise, and measurable impact.
 * ATS (Applicant Tracking Systems) filter resumes before humans see them.
 *
 * BULLET POINTS:
 * - ATS-friendly format: Simple layout, standard fonts, no tables
 * - Quantify achievements: "Reduced bugs by 40%", "Automated 500 tests"
 * - Keywords: Match job description terms (Playwright, CI/CD, API testing)
 * - One page for <10 years experience, two pages max
 * - Reverse chronological order (most recent first)
 *
 * EXAMPLES:
 * - SDET resume with automation metrics
 * - QA Lead resume with team leadership
 * - Entry-level QA with projects
 */

// ============================================
// 1. Resume Structure for QA/SDET
// ============================================

/*
Optimal Resume Structure:
┌─────────────────────────────────────────────────────────┐
│ HEADER                                                  │
│ Name | Email | Phone | LinkedIn | GitHub | Location     │
├─────────────────────────────────────────────────────────┤
│ PROFESSIONAL SUMMARY (3-4 lines)                        │
│ Years of experience + Key skills + Notable achievement  │
├─────────────────────────────────────────────────────────┤
│ TECHNICAL SKILLS                                        │
│ Languages | Frameworks | Tools | Methodologies          │
├─────────────────────────────────────────────────────────┤
│ PROFESSIONAL EXPERIENCE                                 │
│ Company | Title | Dates                                 │
│ • Achievement with metrics                              │
│ • Achievement with metrics                              │
├─────────────────────────────────────────────────────────┤
│ PROJECTS (if relevant)                                  │
├─────────────────────────────────────────────────────────┤
│ EDUCATION & CERTIFICATIONS                              │
└─────────────────────────────────────────────────────────┘
*/

interface ResumeSection {
  title: string;
  content: string[];
  priority: number; // 1 = highest
}

interface ResumeData {
  name: string;
  email: string;
  phone: string;
  linkedin: string;
  github?: string;
  location: string;
  summary: string;
  skills: {
    languages: string[];
    frameworks: string[];
    tools: string[];
    methodologies: string[];
  };
  experience: Array<{
    company: string;
    title: string;
    dates: string;
    achievements: string[];
  }>;
  education: Array<{
    degree: string;
    school: string;
    year: string;
  }>;
  certifications?: string[];
}

// ============================================
// 2. Resume Builder
// ============================================

class QAResumeBuilder {
  private data: Partial<ResumeData> = {};

  setHeader(
    name: string,
    email: string,
    phone: string,
    linkedin: string,
    location: string,
    github?: string
  ): this {
    this.data.name = name;
    this.data.email = email;
    this.data.phone = phone;
    this.data.linkedin = linkedin;
    this.data.location = location;
    this.data.github = github;
    return this;
  }

  setSummary(summary: string): this {
    this.data.summary = summary;
    return this;
  }

  setSkills(skills: ResumeData['skills']): this {
    this.data.skills = skills;
    return this;
  }

  addExperience(experience: ResumeData['experience'][0]): this {
    if (!this.data.experience) this.data.experience = [];
    this.data.experience.push(experience);
    return this;
  }

  addEducation(education: ResumeData['education'][0]): this {
    if (!this.data.education) this.data.education = [];
    this.data.education.push(education);
    return this;
  }

  addCertification(cert: string): this {
    if (!this.data.certifications) this.data.certifications = [];
    this.data.certifications.push(cert);
    return this;
  }

  // Generate plain text resume (ATS-friendly)
  generatePlainText(): string {
    const lines: string[] = [];

    // Header
    lines.push(this.data.name?.toUpperCase() || '');
    lines.push(`${this.data.email} | ${this.data.phone} | ${this.data.location}`);
    lines.push(`LinkedIn: ${this.data.linkedin}`);
    if (this.data.github) lines.push(`GitHub: ${this.data.github}`);
    lines.push('');

    // Summary
    lines.push('PROFESSIONAL SUMMARY');
    lines.push('-'.repeat(50));
    lines.push(this.data.summary || '');
    lines.push('');

    // Skills
    lines.push('TECHNICAL SKILLS');
    lines.push('-'.repeat(50));
    if (this.data.skills) {
      lines.push(`Languages: ${this.data.skills.languages.join(', ')}`);
      lines.push(`Frameworks: ${this.data.skills.frameworks.join(', ')}`);
      lines.push(`Tools: ${this.data.skills.tools.join(', ')}`);
      lines.push(`Methodologies: ${this.data.skills.methodologies.join(', ')}`);
    }
    lines.push('');

    // Experience
    lines.push('PROFESSIONAL EXPERIENCE');
    lines.push('-'.repeat(50));
    for (const exp of this.data.experience || []) {
      lines.push(`${exp.title} | ${exp.company} | ${exp.dates}`);
      for (const achievement of exp.achievements) {
        lines.push(`• ${achievement}`);
      }
      lines.push('');
    }

    // Education
    lines.push('EDUCATION');
    lines.push('-'.repeat(50));
    for (const edu of this.data.education || []) {
      lines.push(`${edu.degree} - ${edu.school} (${edu.year})`);
    }

    // Certifications
    if (this.data.certifications?.length) {
      lines.push('');
      lines.push('CERTIFICATIONS');
      lines.push('-'.repeat(50));
      for (const cert of this.data.certifications) {
        lines.push(`• ${cert}`);
      }
    }

    return lines.join('\n');
  }

  // Validate resume completeness
  validate(): { valid: boolean; issues: string[] } {
    const issues: string[] = [];

    if (!this.data.name) issues.push('Missing name');
    if (!this.data.email) issues.push('Missing email');
    if (!this.data.summary) issues.push('Missing professional summary');
    if (!this.data.skills) issues.push('Missing technical skills');
    if (!this.data.experience?.length) issues.push('Missing work experience');

    // Check summary length
    if (this.data.summary && this.data.summary.length > 500) {
      issues.push('Summary too long (max 500 chars)');
    }

    // Check achievements have metrics
    for (const exp of this.data.experience || []) {
      const hasMetrics = exp.achievements.some(a =>
        /\d+%|\d+ (tests|bugs|hours|team|projects)/i.test(a)
      );
      if (!hasMetrics) {
        issues.push(`${exp.company}: Add quantifiable metrics to achievements`);
      }
    }

    return { valid: issues.length === 0, issues };
  }
}

// ============================================
// 3. Example SDET Resume
// ============================================

const sdetResume = new QAResumeBuilder()
  .setHeader(
    'Alex Johnson',
    'alex.johnson@email.com',
    '(555) 123-4567',
    'linkedin.com/in/alexjohnson',
    'San Francisco, CA',
    'github.com/alexjohnson'
  )
  .setSummary(
    'Senior SDET with 6+ years of experience building scalable test automation frameworks. ' +
    'Expert in Playwright, TypeScript, and CI/CD pipelines. Reduced regression testing time by 70% ' +
    'and achieved 95% automation coverage. Passionate about quality engineering and mentoring teams.'
  )
  .setSkills({
    languages: ['TypeScript', 'JavaScript', 'Python', 'SQL'],
    frameworks: ['Playwright', 'Cypress', 'Jest', 'Pytest', 'Cucumber'],
    tools: ['GitHub Actions', 'Jenkins', 'Docker', 'AWS', 'Jira', 'Postman'],
    methodologies: ['Agile/Scrum', 'TDD', 'BDD', 'CI/CD', 'Shift-Left Testing'],
  })
  .addExperience({
    company: 'TechCorp Inc.',
    title: 'Senior SDET',
    dates: 'Jan 2021 - Present',
    achievements: [
      'Built Playwright test framework from scratch, achieving 95% automation coverage across 3 products',
      'Reduced regression testing time from 8 hours to 2.5 hours (70% improvement) through parallel execution',
      'Mentored team of 4 junior SDETs, improving team velocity by 40%',
      'Implemented API contract testing with Pact, catching 15+ breaking changes before production',
      'Designed CI/CD pipeline running 2,000+ tests on every PR with 99.5% reliability',
    ],
  })
  .addExperience({
    company: 'StartupXYZ',
    title: 'QA Engineer',
    dates: 'Jun 2018 - Dec 2020',
    achievements: [
      'Automated 500+ test cases using Selenium and Python, reducing manual testing by 60%',
      'Established QA processes for a team of 20 developers, improving release quality by 35%',
      'Created performance testing suite with k6, identifying 10+ bottlenecks before launch',
      'Led migration from manual to automated testing, saving 100+ hours per sprint',
    ],
  })
  .addEducation({
    degree: 'B.S. Computer Science',
    school: 'University of California',
    year: '2018',
  })
  .addCertification('ISTQB Certified Tester - Foundation Level')
  .addCertification('AWS Certified Cloud Practitioner');

// ============================================
// 4. ATS Keyword Checker
// ============================================

class ATSKeywordChecker {
  private jobKeywords: string[] = [];

  setJobDescription(description: string): this {
    // Extract keywords from job description
    const commonKeywords = [
      'playwright', 'cypress', 'selenium', 'typescript', 'javascript',
      'python', 'api testing', 'automation', 'ci/cd', 'jenkins',
      'github actions', 'docker', 'kubernetes', 'aws', 'azure',
      'agile', 'scrum', 'jira', 'test cases', 'regression',
      'performance testing', 'security testing', 'bdd', 'tdd',
    ];

    const lowerDesc = description.toLowerCase();
    this.jobKeywords = commonKeywords.filter(kw => lowerDesc.includes(kw));
    return this;
  }

  checkResume(resumeText: string): {
    score: number;
    matched: string[];
    missing: string[];
  } {
    const lowerResume = resumeText.toLowerCase();
    const matched = this.jobKeywords.filter(kw => lowerResume.includes(kw));
    const missing = this.jobKeywords.filter(kw => !lowerResume.includes(kw));

    return {
      score: Math.round((matched.length / this.jobKeywords.length) * 100),
      matched,
      missing,
    };
  }
}

// ============================================
// 5. Achievement Bullet Point Generator
// ============================================

class AchievementGenerator {
  // Convert weak bullet to strong bullet with metrics
  static strengthen(weakBullet: string): string[] {
    const suggestions: string[] = [];

    // Pattern: "Wrote tests" → Add metrics
    if (/wrote|created|developed/i.test(weakBullet) && !/\d+/.test(weakBullet)) {
      suggestions.push(
        'Add specific numbers: "Developed 200+ automated test cases..."',
        'Add impact: "...reducing manual testing effort by 50%"'
      );
    }

    // Pattern: "Improved quality" → Quantify
    if (/improved|enhanced|increased/i.test(weakBullet) && !/\d+%/.test(weakBullet)) {
      suggestions.push(
        'Quantify improvement: "Improved test coverage from 60% to 95%"',
        'Add business impact: "...resulting in 30% fewer production bugs"'
      );
    }

    return suggestions;
  }

  // Generate achievement from action + context + result
  static generate(action: string, context: string, result: string): string {
    return `${action} ${context}, ${result}`;
  }
}

// Example usage
const achievement = AchievementGenerator.generate(
  'Implemented end-to-end test automation framework using Playwright',
  'covering 3 web applications and 2 mobile apps',
  'reducing regression testing time by 65% and catching 25+ bugs before release'
);

/**
 * EXERCISE:
 * 1. Create your own QA/SDET resume using the builder
 * 2. Run ATS keyword check against a job description
 * 3. Strengthen weak bullet points with metrics
 * 4. Get feedback from peers or mentors
 * 5. Tailor resume for specific job applications
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What makes a QA resume stand out?
 * A1: Quantifiable achievements (metrics), relevant keywords,
 *     clear technical skills section, and demonstrated impact
 *     on quality and efficiency.
 *
 * Q2: How do you optimize for ATS?
 * A2: Use standard section headings, include keywords from job
 *     description, avoid tables/graphics, use simple formatting,
 *     and save as .docx or .pdf.
 */

/**
 * LEARNING:
 * - Quantify achievements with numbers and percentages
 * - Match keywords from job descriptions
 * - Keep format simple for ATS compatibility
 * - Highlight automation and technical skills prominently
 *
 * ONE LINER:
 * "Your resume is your first test case - make sure it passes."
 */

export { QAResumeBuilder, ATSKeywordChecker, AchievementGenerator, sdetResume };
