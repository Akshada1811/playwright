/**
 * Lab 1438: Complete Resume Building Workshop
 *
 * CONCEPT:
 * This lab brings together all resume concepts into a complete,
 * ATS-optimized, compelling resume. We'll build a resume from
 * scratch using best practices and templates.
 *
 * BULLET POINTS:
 * - Resume structure
 * - Section templates
 * - Complete examples
 * - Final checklist
 * - Common formats
 *
 * EXAMPLES:
 * - Full resume template
 * - Section-by-section guide
 * - Before/after examples
 */

// ============================================
// 1. Resume Structure
// ============================================

interface ResumeSection {
  name: string;
  required: boolean;
  order: number;
  tips: string[];
}

const RESUME_STRUCTURE: ResumeSection[] = [
  {
    name: 'Header/Contact',
    required: true,
    order: 1,
    tips: ['Name, email, phone, LinkedIn, GitHub', 'Location (city, state)', 'No photo in US'],
  },
  {
    name: 'Summary',
    required: false,
    order: 2,
    tips: ['2-3 sentences', 'Highlight key skills', 'Tailor to role', 'Optional for junior roles'],
  },
  {
    name: 'Skills',
    required: true,
    order: 3,
    tips: ['Categorize by type', 'Include ATS keywords', 'Be honest about proficiency'],
  },
  {
    name: 'Experience',
    required: true,
    order: 4,
    tips: ['Reverse chronological', '3-5 bullets per role', 'Quantify achievements'],
  },
  {
    name: 'Projects',
    required: false,
    order: 5,
    tips: ['Include if limited experience', 'Link to GitHub/demos', 'Describe impact'],
  },
  {
    name: 'Education',
    required: true,
    order: 6,
    tips: ['Degree, school, year', 'Relevant coursework if recent grad', 'Certifications'],
  },
  {
    name: 'Certifications',
    required: false,
    order: 7,
    tips: ['Relevant to role', 'Include date obtained', 'ISTQB, AWS, etc.'],
  },
];

// ============================================
// 2. Resume Template
// ============================================

interface ResumeData {
  name: string;
  email: string;
  phone: string;
  linkedin: string;
  github: string;
  location: string;
  summary?: string;
  skills: { category: string; items: string[] }[];
  experience: {
    title: string;
    company: string;
    location: string;
    dates: string;
    bullets: string[];
  }[];
  education: {
    degree: string;
    school: string;
    year: string;
    gpa?: string;
  }[];
  certifications?: string[];
  projects?: {
    name: string;
    description: string;
    technologies: string[];
    link?: string;
  }[];
}

class ResumeGenerator {
  generate(data: ResumeData): string {
    const lines: string[] = [];

    // Header
    lines.push(data.name.toUpperCase());
    lines.push(`${data.email} | ${data.phone} | ${data.location}`);
    lines.push(`LinkedIn: ${data.linkedin} | GitHub: ${data.github}`);
    lines.push('');

    // Summary
    if (data.summary) {
      lines.push('SUMMARY');
      lines.push('-'.repeat(50));
      lines.push(data.summary);
      lines.push('');
    }

    // Skills
    lines.push('TECHNICAL SKILLS');
    lines.push('-'.repeat(50));
    data.skills.forEach(s => {
      lines.push(`${s.category}: ${s.items.join(', ')}`);
    });
    lines.push('');

    // Experience
    lines.push('PROFESSIONAL EXPERIENCE');
    lines.push('-'.repeat(50));
    data.experience.forEach(exp => {
      lines.push(`${exp.title} | ${exp.company} | ${exp.location}`);
      lines.push(exp.dates);
      exp.bullets.forEach(b => lines.push(`• ${b}`));
      lines.push('');
    });

    // Education
    lines.push('EDUCATION');
    lines.push('-'.repeat(50));
    data.education.forEach(edu => {
      lines.push(`${edu.degree} | ${edu.school} | ${edu.year}`);
      if (edu.gpa) lines.push(`GPA: ${edu.gpa}`);
    });
    lines.push('');

    // Certifications
    if (data.certifications && data.certifications.length > 0) {
      lines.push('CERTIFICATIONS');
      lines.push('-'.repeat(50));
      data.certifications.forEach(c => lines.push(`• ${c}`));
      lines.push('');
    }

    // Projects
    if (data.projects && data.projects.length > 0) {
      lines.push('PROJECTS');
      lines.push('-'.repeat(50));
      data.projects.forEach(p => {
        lines.push(`${p.name}${p.link ? ` (${p.link})` : ''}`);
        lines.push(p.description);
        lines.push(`Technologies: ${p.technologies.join(', ')}`);
        lines.push('');
      });
    }

    return lines.join('\n');
  }
}

// ============================================
// 3. Sample SDET Resume
// ============================================

const SAMPLE_RESUME: ResumeData = {
  name: 'Alex Johnson',
  email: 'alex.johnson@email.com',
  phone: '(555) 123-4567',
  linkedin: 'linkedin.com/in/alexjohnson',
  github: 'github.com/alexjohnson',
  location: 'San Francisco, CA',
  summary: 'Senior SDET with 5+ years of experience building scalable test automation frameworks. Expertise in Playwright, TypeScript, and CI/CD. Reduced testing time by 80% and improved release quality at multiple companies.',
  skills: [
    { category: 'Languages', items: ['TypeScript', 'JavaScript', 'Python', 'Java'] },
    { category: 'Testing Tools', items: ['Playwright', 'Cypress', 'Jest', 'Postman', 'k6'] },
    { category: 'CI/CD', items: ['GitHub Actions', 'Jenkins', 'Docker', 'AWS'] },
    { category: 'Practices', items: ['Test Automation', 'API Testing', 'Performance Testing', 'Agile/Scrum'] },
  ],
  experience: [
    {
      title: 'Senior SDET',
      company: 'Tech Corp',
      location: 'San Francisco, CA',
      dates: 'Jan 2022 - Present',
      bullets: [
        'Built Playwright-based E2E framework reducing test execution time by 80% (4 hours to 45 minutes)',
        'Implemented API testing suite covering 200+ endpoints with 95% code coverage',
        'Led migration from Selenium to Playwright, improving test reliability from 85% to 99%',
        'Mentored 5 junior engineers on test automation best practices',
        'Integrated testing into CI/CD pipeline, enabling 10+ daily deployments',
      ],
    },
    {
      title: 'QA Engineer',
      company: 'StartupXYZ',
      location: 'Remote',
      dates: 'Jun 2019 - Dec 2021',
      bullets: [
        'Developed test automation framework from scratch using Cypress and TypeScript',
        'Reduced manual testing effort by 60% through strategic automation',
        'Created performance testing suite identifying 15+ critical bottlenecks',
        'Established QA processes for team of 20 engineers',
      ],
    },
  ],
  education: [
    {
      degree: 'B.S. Computer Science',
      school: 'University of California, Berkeley',
      year: '2019',
      gpa: '3.7',
    },
  ],
  certifications: [
    'ISTQB Certified Tester - Foundation Level (2020)',
    'AWS Certified Cloud Practitioner (2022)',
    'Playwright Certified (2023)',
  ],
  projects: [
    {
      name: 'Open Source Test Framework',
      description: 'Contributed to popular testing framework with 5K+ GitHub stars',
      technologies: ['TypeScript', 'Playwright', 'GitHub Actions'],
      link: 'github.com/project',
    },
  ],
};

// ============================================
// 4. Resume Checklist
// ============================================

interface ChecklistItem {
  category: string;
  items: { check: string; importance: 'critical' | 'important' | 'nice' }[];
}

const RESUME_CHECKLIST: ChecklistItem[] = [
  {
    category: 'Format',
    items: [
      { check: 'One page (unless 10+ years experience)', importance: 'critical' },
      { check: 'Clean, readable font (10-12pt)', importance: 'critical' },
      { check: 'Consistent formatting throughout', importance: 'critical' },
      { check: 'PDF format for submission', importance: 'important' },
      { check: 'No graphics/tables (ATS compatibility)', importance: 'important' },
    ],
  },
  {
    category: 'Content',
    items: [
      { check: 'Quantified achievements (numbers, percentages)', importance: 'critical' },
      { check: 'Action verbs starting each bullet', importance: 'critical' },
      { check: 'Keywords from job description', importance: 'critical' },
      { check: 'No spelling/grammar errors', importance: 'critical' },
      { check: 'Tailored to specific role', importance: 'important' },
    ],
  },
  {
    category: 'Contact',
    items: [
      { check: 'Professional email address', importance: 'critical' },
      { check: 'LinkedIn URL included', importance: 'important' },
      { check: 'GitHub/portfolio link', importance: 'important' },
      { check: 'Phone number', importance: 'important' },
    ],
  },
];

// ============================================
// 5. Resume Scorer
// ============================================

class ResumeScorer {
  score(resume: ResumeData): {
    score: number;
    feedback: string[];
    strengths: string[];
  } {
    let score = 0;
    const feedback: string[] = [];
    const strengths: string[] = [];

    // Check summary
    if (resume.summary && resume.summary.length > 100) {
      score += 10;
      strengths.push('Has compelling summary');
    } else {
      feedback.push('Add or expand summary section');
    }

    // Check skills
    if (resume.skills.length >= 3) {
      score += 15;
      strengths.push('Well-organized skills section');
    } else {
      feedback.push('Add more skill categories');
    }

    // Check experience bullets
    const totalBullets = resume.experience.reduce((sum, exp) => sum + exp.bullets.length, 0);
    if (totalBullets >= 10) {
      score += 20;
      strengths.push('Detailed experience section');
    } else {
      feedback.push('Add more experience bullets');
    }

    // Check for quantified achievements
    const quantifiedBullets = resume.experience.flatMap(e => e.bullets)
      .filter(b => /\d+/.test(b)).length;
    if (quantifiedBullets >= 5) {
      score += 20;
      strengths.push('Good use of metrics');
    } else {
      feedback.push('Add more quantified achievements');
    }

    // Check certifications
    if (resume.certifications && resume.certifications.length > 0) {
      score += 10;
      strengths.push('Has relevant certifications');
    } else {
      feedback.push('Consider adding certifications');
    }

    // Check projects
    if (resume.projects && resume.projects.length > 0) {
      score += 10;
      strengths.push('Includes projects');
    }

    // Check contact info
    if (resume.linkedin && resume.github) {
      score += 15;
      strengths.push('Complete contact information');
    } else {
      feedback.push('Add LinkedIn and GitHub links');
    }

    return { score, feedback, strengths };
  }
}

// ============================================
// 6. Example Usage
// ============================================

function exampleCompleteResume(): void {
  console.log('='.repeat(60));
  console.log('📄 COMPLETE RESUME WORKSHOP');
  console.log('='.repeat(60));

  // 1. Resume structure
  console.log('\n1️⃣ Resume Structure:\n');
  RESUME_STRUCTURE.filter(s => s.required).forEach(s =>
    console.log(`   ${s.order}. ${s.name}`)
  );

  // 2. Generate sample resume
  console.log('\n2️⃣ Sample Resume Header:\n');
  const generator = new ResumeGenerator();
  const resume = generator.generate(SAMPLE_RESUME);
  console.log(resume.split('\n').slice(0, 10).map(l => `   ${l}`).join('\n'));

  // 3. Score resume
  console.log('\n3️⃣ Resume Score:\n');
  const scorer = new ResumeScorer();
  const result = scorer.score(SAMPLE_RESUME);
  console.log(`   Score: ${result.score}/100`);
  console.log('   Strengths:', result.strengths.slice(0, 3).join(', '));

  // 4. Checklist
  console.log('\n4️⃣ Critical Checklist Items:\n');
  RESUME_CHECKLIST.forEach(c => {
    const critical = c.items.filter(i => i.importance === 'critical');
    console.log(`   ${c.category}: ${critical.length} critical items`);
  });

  // 5. Key metrics
  console.log('\n5️⃣ Sample Metrics:\n');
  SAMPLE_RESUME.experience[0].bullets.slice(0, 3).forEach(b =>
    console.log(`   • ${b.substring(0, 60)}...`)
  );
}

// Run example
exampleCompleteResume();

/**
 * EXERCISE:
 * 1. Create your resume using the template
 * 2. Score your resume
 * 3. Add quantified achievements
 * 4. Run through ATS checker
 * 5. Get feedback from peers
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How long should my resume be?
 * A1: One page for <10 years experience.
 *     Two pages only if you have extensive
 *     relevant experience to fill it.
 *
 * Q2: Should I include all my jobs?
 * A2: Focus on relevant experience. Include
 *     last 10-15 years. Older or irrelevant
 *     jobs can be summarized or omitted.
 */

/**
 * LEARNING:
 * - Structure matters for ATS and humans
 * - Quantify everything possible
 * - Tailor to each application
 * - Keep it concise and impactful
 *
 * ONE LINER:
 * "Your resume is your marketing document - make every word count."
 */

export { ResumeGenerator, ResumeScorer, RESUME_STRUCTURE, SAMPLE_RESUME };
