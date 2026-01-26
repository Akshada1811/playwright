/**
 * Lab 1419: Company Research (Behavioral Interview)
 *
 * CONCEPT:
 * Researching the company before an interview shows genuine interest
 * and helps you ask informed questions and tailor your answers.
 *
 * BULLET POINTS:
 * - What to research
 * - Where to find information
 * - How to use research
 * - Questions to prepare
 *
 * EXAMPLES:
 * - Research checklist
 * - Using research in answers
 */

// ============================================
// 1. Company Research Checklist
// ============================================

interface ResearchArea {
  area: string;
  whatToFind: string[];
  whereTo: string[];
  howToUse: string;
}

const RESEARCH_CHECKLIST: ResearchArea[] = [
  {
    area: 'Company Overview',
    whatToFind: [
      'Mission and values',
      'Products/services',
      'Company size and locations',
      'Recent news and announcements',
    ],
    whereTo: ['Company website', 'Wikipedia', 'Crunchbase', 'News articles'],
    howToUse: 'Show alignment with mission, reference products',
  },
  {
    area: 'Engineering Culture',
    whatToFind: [
      'Tech stack',
      'Engineering blog posts',
      'Open source contributions',
      'Testing practices',
    ],
    whereTo: ['Engineering blog', 'GitHub', 'Tech talks', 'Job descriptions'],
    howToUse: 'Discuss relevant experience, show technical fit',
  },
  {
    area: 'Team and Role',
    whatToFind: [
      'Team structure',
      'Role responsibilities',
      'Required skills',
      'Growth opportunities',
    ],
    whereTo: ['Job description', 'LinkedIn', 'Glassdoor', 'Recruiter'],
    howToUse: 'Tailor answers to role, ask informed questions',
  },
  {
    area: 'People',
    whatToFind: [
      'Interviewers\' backgrounds',
      'Leadership team',
      'Team members on LinkedIn',
      'Common career paths',
    ],
    whereTo: ['LinkedIn', 'Company website', 'Conference talks'],
    howToUse: 'Find common ground, understand perspectives',
  },
  {
    area: 'Culture and Reviews',
    whatToFind: [
      'Employee reviews',
      'Work-life balance',
      'Interview experiences',
      'Pros and cons',
    ],
    whereTo: ['Glassdoor', 'Blind', 'LinkedIn', 'Reddit'],
    howToUse: 'Prepare for culture fit questions, know concerns',
  },
];

// ============================================
// 2. Research Sources
// ============================================

const RESEARCH_SOURCES = {
  official: {
    sources: ['Company website', 'Engineering blog', 'Press releases'],
    pros: 'Accurate, official information',
    cons: 'May be marketing-focused',
  },
  professional: {
    sources: ['LinkedIn', 'GitHub', 'Conference talks'],
    pros: 'Real employee perspectives, technical depth',
    cons: 'May be outdated',
  },
  reviews: {
    sources: ['Glassdoor', 'Blind', 'Indeed'],
    pros: 'Honest employee feedback',
    cons: 'May be biased (negative or positive)',
  },
  news: {
    sources: ['TechCrunch', 'Industry news', 'Google News'],
    pros: 'Recent developments, funding, launches',
    cons: 'May miss internal context',
  },
};

// ============================================
// 3. Using Research in Interviews
// ============================================

const USING_RESEARCH = {
  whyThisCompany: {
    question: 'Why do you want to work here?',
    useResearch: [
      'Reference specific products or mission',
      'Mention engineering culture/practices',
      'Connect to your career goals',
      'Show genuine enthusiasm',
    ],
  },
  tailorAnswers: {
    how: 'Align your experience with their needs',
    examples: [
      'If they use Playwright, emphasize your Playwright experience',
      'If they value quality, share quality improvement stories',
      'If they\'re growing fast, discuss scaling experience',
    ],
  },
  askQuestions: {
    informed: [
      'I read about [X initiative]. How does QA fit into that?',
      'I saw you use [technology]. How has that worked for testing?',
      'I noticed [recent news]. How does that affect the team?',
    ],
  },
};

// ============================================
// 4. Red Flags to Watch For
// ============================================

const RED_FLAGS = {
  reviews: [
    'Consistent complaints about work-life balance',
    'High turnover mentioned repeatedly',
    'Poor management feedback',
    'Lack of growth opportunities',
  ],
  interview: [
    'Vague answers about role or team',
    'Negative comments about current employees',
    'Unrealistic expectations',
    'Rushed or disorganized process',
  ],
  research: [
    'No engineering blog or tech presence',
    'Recent layoffs or financial issues',
    'Frequent leadership changes',
    'Outdated technology stack',
  ],
};

// ============================================
// 5. Example Usage
// ============================================

function reviewCompanyResearch(): void {
  console.log('='.repeat(50));
  console.log('🔍 COMPANY RESEARCH - INTERVIEW PREP');
  console.log('='.repeat(50));

  // Checklist
  console.log('\n1️⃣ Research Checklist:\n');
  RESEARCH_CHECKLIST.slice(0, 4).forEach(area => {
    console.log(`   📌 ${area.area}`);
    console.log(`      Find: ${area.whatToFind[0]}`);
    console.log(`      Use: ${area.howToUse}\n`);
  });

  // Sources
  console.log('2️⃣ Research Sources:\n');
  Object.entries(RESEARCH_SOURCES).forEach(([type, info]) => {
    console.log(`   ${type}: ${info.sources.join(', ')}`);
  });

  // Using research
  console.log('\n3️⃣ Using Research:\n');
  console.log('   "Why this company?" - Reference:');
  USING_RESEARCH.whyThisCompany.useResearch.slice(0, 3).forEach(tip => {
    console.log(`     • ${tip}`);
  });
}

// Run review
reviewCompanyResearch();

/**
 * EXERCISE:
 * 1. Research target company
 * 2. Find engineering blog/GitHub
 * 3. Read recent news
 * 4. Check Glassdoor reviews
 * 5. Prepare informed questions
 */

/**
 * LEARNING:
 * - Research shows genuine interest
 * - Tailor answers to company
 * - Ask informed questions
 * - Watch for red flags
 *
 * ONE LINER:
 * "Company research: Know them before they know you."
 */

export { RESEARCH_CHECKLIST, RESEARCH_SOURCES, USING_RESEARCH, RED_FLAGS };
