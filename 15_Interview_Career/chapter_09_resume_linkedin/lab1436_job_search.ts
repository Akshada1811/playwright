/**
 * Lab 1436: Strategic Job Search for QA Engineers
 *
 * CONCEPT:
 * A strategic job search is more effective than applying randomly.
 * Understanding where to look, how to evaluate opportunities, and
 * how to stand out increases your success rate significantly.
 *
 * BULLET POINTS:
 * - Job search channels
 * - Evaluating opportunities
 * - Application strategy
 * - Tracking applications
 * - Red flags to avoid
 *
 * EXAMPLES:
 * - Job board strategies
 * - Company research
 * - Application tracking
 */

// ============================================
// 1. Job Search Channels
// ============================================

interface JobChannel {
  name: string;
  url: string;
  type: 'job-board' | 'company-direct' | 'networking' | 'recruiter';
  pros: string[];
  cons: string[];
  tips: string[];
}

const JOB_CHANNELS: JobChannel[] = [
  {
    name: 'LinkedIn Jobs',
    url: 'https://linkedin.com/jobs',
    type: 'job-board',
    pros: ['Large volume', 'Easy apply', 'Company insights'],
    cons: ['High competition', 'Many low-quality postings'],
    tips: ['Set up job alerts', 'Apply within 24 hours of posting', 'Use "Easy Apply" strategically'],
  },
  {
    name: 'Company Career Pages',
    url: 'Direct to company',
    type: 'company-direct',
    pros: ['Most current listings', 'Direct application', 'Shows initiative'],
    cons: ['Time-consuming to check many', 'May miss some'],
    tips: ['Target 10-20 dream companies', 'Check weekly', 'Set up alerts if available'],
  },
  {
    name: 'Referrals',
    url: 'Your network',
    type: 'networking',
    pros: ['Highest success rate', 'Skip ATS', 'Inside information'],
    cons: ['Requires strong network', 'Can feel awkward'],
    tips: ['Ask specifically', 'Make it easy for referrer', 'Follow up appropriately'],
  },
  {
    name: 'Tech-Specific Boards',
    url: 'Various',
    type: 'job-board',
    pros: ['Higher quality', 'Less competition', 'Targeted'],
    cons: ['Fewer listings', 'May miss some'],
    tips: ['Check: WeWorkRemotely, StackOverflow Jobs, AngelList'],
  },
  {
    name: 'Recruiters',
    url: 'LinkedIn/Direct',
    type: 'recruiter',
    pros: ['Access to hidden jobs', 'Salary negotiation help', 'Interview prep'],
    cons: ['May push wrong roles', 'Not always aligned with your interests'],
    tips: ['Build relationships with good recruiters', 'Be clear about what you want'],
  },
];

// ============================================
// 2. Job Evaluation Criteria
// ============================================

interface EvaluationCriteria {
  category: string;
  factors: Factor[];
}

interface Factor {
  name: string;
  questions: string[];
  redFlags: string[];
}

const EVALUATION_CRITERIA: EvaluationCriteria[] = [
  {
    category: 'Role & Responsibilities',
    factors: [
      {
        name: 'Job Fit',
        questions: ['Does it match my skills?', 'Will I learn new things?', 'Is it a step forward?'],
        redFlags: ['Vague responsibilities', 'Unrealistic expectations', 'Too many different roles'],
      },
      {
        name: 'Growth Potential',
        questions: ['Is there a career path?', 'Will I develop new skills?', 'Are there mentors?'],
        redFlags: ['No clear progression', 'Stagnant team', 'High turnover'],
      },
    ],
  },
  {
    category: 'Company & Culture',
    factors: [
      {
        name: 'Company Health',
        questions: ['Is the company growing?', 'What\'s the funding situation?', 'What do reviews say?'],
        redFlags: ['Recent layoffs', 'Bad Glassdoor reviews', 'Unclear business model'],
      },
      {
        name: 'Engineering Culture',
        questions: ['How is QA valued?', 'What\'s the tech stack?', 'How are decisions made?'],
        redFlags: ['QA as afterthought', 'Outdated technology', 'No testing culture'],
      },
    ],
  },
  {
    category: 'Compensation & Benefits',
    factors: [
      {
        name: 'Total Compensation',
        questions: ['Base salary?', 'Bonus/equity?', 'Benefits value?'],
        redFlags: ['Below market rate', 'Vague about compensation', 'No benefits'],
      },
      {
        name: 'Work-Life Balance',
        questions: ['Remote options?', 'Expected hours?', 'PTO policy?'],
        redFlags: ['Always on call', 'No remote flexibility', 'Unlimited PTO (often means less)'],
      },
    ],
  },
];

// ============================================
// 3. Application Tracker
// ============================================

interface Application {
  company: string;
  role: string;
  dateApplied: Date;
  status: 'applied' | 'screening' | 'interview' | 'offer' | 'rejected' | 'withdrawn';
  source: string;
  notes: string;
  nextStep?: string;
  nextStepDate?: Date;
}

class ApplicationTracker {
  private applications: Application[] = [];

  add(app: Application): void {
    this.applications.push(app);
  }

  updateStatus(company: string, status: Application['status']): void {
    const app = this.applications.find(a => a.company === company);
    if (app) {
      app.status = status;
    }
  }

  getStats(): {
    total: number;
    byStatus: Map<string, number>;
    responseRate: number;
    interviewRate: number;
  } {
    const byStatus = new Map<string, number>();
    this.applications.forEach(a => {
      byStatus.set(a.status, (byStatus.get(a.status) || 0) + 1);
    });

    const responded = this.applications.filter(a =>
      ['screening', 'interview', 'offer', 'rejected'].includes(a.status)
    ).length;

    const interviewed = this.applications.filter(a =>
      ['interview', 'offer'].includes(a.status)
    ).length;

    return {
      total: this.applications.length,
      byStatus,
      responseRate: this.applications.length > 0 ? (responded / this.applications.length) * 100 : 0,
      interviewRate: this.applications.length > 0 ? (interviewed / this.applications.length) * 100 : 0,
    };
  }

  getActiveApplications(): Application[] {
    return this.applications.filter(a =>
      !['rejected', 'withdrawn', 'offer'].includes(a.status)
    );
  }

  generateReport(): string {
    const stats = this.getStats();
    const lines: string[] = [];

    lines.push('# Job Search Report\n');
    lines.push(`**Total Applications:** ${stats.total}`);
    lines.push(`**Response Rate:** ${stats.responseRate.toFixed(1)}%`);
    lines.push(`**Interview Rate:** ${stats.interviewRate.toFixed(1)}%\n`);

    lines.push('## By Status\n');
    stats.byStatus.forEach((count, status) => {
      lines.push(`- ${status}: ${count}`);
    });

    return lines.join('\n');
  }
}

// ============================================
// 4. Company Research Checklist
// ============================================

interface ResearchItem {
  category: string;
  items: string[];
  sources: string[];
}

const RESEARCH_CHECKLIST: ResearchItem[] = [
  {
    category: 'Company Basics',
    items: ['What does the company do?', 'How do they make money?', 'How big are they?', 'Where are they located?'],
    sources: ['Company website', 'Crunchbase', 'LinkedIn'],
  },
  {
    category: 'Culture & Reviews',
    items: ['What do employees say?', 'What\'s the work environment?', 'How is management?'],
    sources: ['Glassdoor', 'Blind', 'LinkedIn posts'],
  },
  {
    category: 'Engineering & QA',
    items: ['What\'s the tech stack?', 'How is QA structured?', 'What testing tools do they use?'],
    sources: ['Job postings', 'Tech blog', 'GitHub'],
  },
  {
    category: 'Recent News',
    items: ['Any recent funding?', 'Product launches?', 'Leadership changes?'],
    sources: ['Google News', 'TechCrunch', 'Company blog'],
  },
];

// ============================================
// 5. Application Strategy
// ============================================

interface ApplicationStrategy {
  phase: string;
  duration: string;
  activities: string[];
  targets: string;
}

const APPLICATION_STRATEGY: ApplicationStrategy[] = [
  {
    phase: 'Preparation',
    duration: '1-2 weeks',
    activities: [
      'Update resume and LinkedIn',
      'Build/update portfolio',
      'Identify target companies',
      'Set up job alerts',
    ],
    targets: '0 applications',
  },
  {
    phase: 'Initial Applications',
    duration: '2-3 weeks',
    activities: [
      'Apply to 5-10 jobs per week',
      'Customize each application',
      'Track all applications',
      'Start networking outreach',
    ],
    targets: '15-30 applications',
  },
  {
    phase: 'Active Search',
    duration: 'Ongoing',
    activities: [
      'Apply to 10-15 jobs per week',
      'Follow up on applications',
      'Prepare for interviews',
      'Continue networking',
    ],
    targets: '10-15 per week',
  },
  {
    phase: 'Interview Phase',
    duration: 'As needed',
    activities: [
      'Reduce new applications',
      'Focus on interview prep',
      'Research companies deeply',
      'Practice coding/system design',
    ],
    targets: 'Quality over quantity',
  },
];

// ============================================
// 6. Example Usage
// ============================================

function exampleJobSearch(): void {
  console.log('='.repeat(60));
  console.log('🔍 STRATEGIC JOB SEARCH');
  console.log('='.repeat(60));

  // 1. Job channels
  console.log('\n1️⃣ Job Search Channels:\n');
  JOB_CHANNELS.slice(0, 4).forEach(c =>
    console.log(`   ${c.name} (${c.type})`)
  );

  // 2. Evaluation criteria
  console.log('\n2️⃣ Evaluation Criteria:\n');
  EVALUATION_CRITERIA.forEach(c =>
    console.log(`   ${c.category}`)
  );

  // 3. Application tracking
  console.log('\n3️⃣ Application Tracking:\n');
  const tracker = new ApplicationTracker();
  tracker.add({
    company: 'Tech Corp',
    role: 'Senior SDET',
    dateApplied: new Date(),
    status: 'interview',
    source: 'LinkedIn',
    notes: 'Referral from Jane',
  });
  tracker.add({
    company: 'StartupXYZ',
    role: 'QA Engineer',
    dateApplied: new Date(),
    status: 'applied',
    source: 'Company website',
    notes: 'Interesting product',
  });
  tracker.add({
    company: 'BigCo',
    role: 'SDET',
    dateApplied: new Date(),
    status: 'rejected',
    source: 'LinkedIn',
    notes: 'No response after 2 weeks',
  });

  const stats = tracker.getStats();
  console.log(`   Total: ${stats.total}`);
  console.log(`   Response Rate: ${stats.responseRate.toFixed(0)}%`);
  console.log(`   Interview Rate: ${stats.interviewRate.toFixed(0)}%`);

  // 4. Strategy phases
  console.log('\n4️⃣ Search Strategy:\n');
  APPLICATION_STRATEGY.forEach(s =>
    console.log(`   ${s.phase}: ${s.duration}`)
  );

  // 5. Research checklist
  console.log('\n5️⃣ Company Research:\n');
  RESEARCH_CHECKLIST.slice(0, 3).forEach(r =>
    console.log(`   ${r.category}`)
  );
}

// Run example
exampleJobSearch();

/**
 * EXERCISE:
 * 1. Set up job alerts on 3 platforms
 * 2. Create target company list
 * 3. Set up application tracker
 * 4. Research 5 companies thoroughly
 * 5. Apply to 10 jobs this week
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How many jobs should I apply to?
 * A1: Quality over quantity. 10-15 well-targeted
 *     applications per week is better than 50
 *     generic ones. Customize each application.
 *
 * Q2: How long should I wait before following up?
 * A2: 1-2 weeks for initial follow-up. If no
 *     response after 2 follow-ups, move on.
 *     Don't be pushy but do be persistent.
 */

/**
 * LEARNING:
 * - Strategic search beats random applying
 * - Track everything
 * - Research companies thoroughly
 * - Referrals have highest success rate
 *
 * ONE LINER:
 * "Job searching is a numbers game, but strategy improves your odds."
 */

export { ApplicationTracker, JOB_CHANNELS, EVALUATION_CRITERIA, APPLICATION_STRATEGY };
