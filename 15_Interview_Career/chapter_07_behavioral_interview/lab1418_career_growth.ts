/**
 * Lab 1418: Career Growth Questions (Behavioral Interview)
 *
 * CONCEPT:
 * Career growth questions assess your ambition, self-awareness, and
 * alignment with the company's opportunities.
 *
 * BULLET POINTS:
 * - Career goals
 * - Learning and development
 * - Motivation
 * - Self-awareness
 *
 * EXAMPLES:
 * - Common questions
 * - Answer strategies
 */

// ============================================
// 1. Career Growth Questions
// ============================================

interface BehavioralQuestion {
  question: string;
  whatTheyWant: string;
  goodAnswer: string[];
  avoid: string[];
}

const CAREER_QUESTIONS: BehavioralQuestion[] = [
  {
    question: 'Where do you see yourself in 5 years?',
    whatTheyWant: 'Ambition, alignment with role, realistic goals',
    goodAnswer: [
      'Growth in technical or leadership track',
      'Aligned with company opportunities',
      'Specific but flexible',
      'Shows commitment to the field',
    ],
    avoid: ['Vague answers', 'Unrealistic goals', 'Wanting their job'],
  },
  {
    question: 'Why are you looking for a new role?',
    whatTheyWant: 'Motivation, professionalism, fit',
    goodAnswer: [
      'Seeking growth opportunities',
      'Excited about this company/role',
      'Looking for new challenges',
      'Positive about current role',
    ],
    avoid: ['Badmouthing current employer', 'Only about money', 'Desperation'],
  },
  {
    question: 'What are your strengths and weaknesses?',
    whatTheyWant: 'Self-awareness, honesty, growth mindset',
    goodAnswer: [
      'Specific, relevant strengths with examples',
      'Real weakness (not humble brag)',
      'What you\'re doing to improve',
      'Shows self-reflection',
    ],
    avoid: ['Fake weaknesses', 'No examples', 'Critical weaknesses for role'],
  },
  {
    question: 'How do you stay current with technology?',
    whatTheyWant: 'Learning mindset, initiative, passion',
    goodAnswer: [
      'Specific resources (blogs, courses, conferences)',
      'Side projects or experiments',
      'Community involvement',
      'Recent things you\'ve learned',
    ],
    avoid: ['Vague answers', 'Nothing recent', 'Only work-required learning'],
  },
  {
    question: 'What motivates you?',
    whatTheyWant: 'Intrinsic motivation, cultural fit',
    goodAnswer: [
      'Solving challenging problems',
      'Learning and growing',
      'Making an impact',
      'Working with great people',
    ],
    avoid: ['Only money', 'Generic answers', 'Misaligned with role'],
  },
];

// ============================================
// 2. Career Paths in QA/SDET
// ============================================

const CAREER_PATHS = {
  technical: {
    path: 'Individual Contributor',
    levels: ['Junior SDET', 'SDET', 'Senior SDET', 'Staff SDET', 'Principal'],
    focus: ['Deep technical expertise', 'Architecture', 'Mentoring'],
  },
  management: {
    path: 'Engineering Management',
    levels: ['Team Lead', 'QA Manager', 'Director', 'VP of Quality'],
    focus: ['People management', 'Strategy', 'Cross-team coordination'],
  },
  specialist: {
    path: 'Specialist',
    levels: ['Performance Engineer', 'Security Tester', 'AI/ML Testing'],
    focus: ['Deep domain expertise', 'Consulting', 'Thought leadership'],
  },
};

// ============================================
// 3. Growth Mindset Indicators
// ============================================

const GROWTH_MINDSET = {
  learning: 'Continuously acquiring new skills',
  feedback: 'Seeking and acting on feedback',
  challenges: 'Embracing difficult problems',
  failure: 'Learning from mistakes',
  effort: 'Believing in improvement through work',
  others: 'Learning from others\' success',
};

// ============================================
// 4. Questions to Ask Interviewer
// ============================================

const QUESTIONS_TO_ASK = {
  growth: [
    'What does career growth look like for this role?',
    'How do you support professional development?',
    'What have successful people in this role gone on to do?',
  ],
  team: [
    'What is the team structure?',
    'How does the team collaborate with developers?',
    'What are the biggest challenges the team faces?',
  ],
  company: [
    'What are the company\'s priorities for the next year?',
    'How does quality fit into the engineering culture?',
    'What makes someone successful here?',
  ],
};

// ============================================
// 5. Example Usage
// ============================================

function reviewCareerGrowth(): void {
  console.log('='.repeat(50));
  console.log('📈 CAREER GROWTH - BEHAVIORAL INTERVIEW');
  console.log('='.repeat(50));

  // Questions
  console.log('\n1️⃣ Common Questions:\n');
  CAREER_QUESTIONS.slice(0, 3).forEach((q, i) => {
    console.log(`   Q${i + 1}: ${q.question}`);
    console.log(`   They want: ${q.whatTheyWant}`);
    console.log(`   Avoid: ${q.avoid[0]}\n`);
  });

  // Career paths
  console.log('2️⃣ Career Paths:\n');
  Object.values(CAREER_PATHS).forEach(path => {
    console.log(`   📌 ${path.path}: ${path.levels.join(' → ')}`);
  });

  // Questions to ask
  console.log('\n3️⃣ Questions to Ask:\n');
  QUESTIONS_TO_ASK.growth.forEach(q => {
    console.log(`   • ${q}`);
  });
}

// Run review
reviewCareerGrowth();

/**
 * EXERCISE:
 * 1. Define your career goals
 * 2. Prepare growth stories
 * 3. Know your strengths/weaknesses
 * 4. Research company opportunities
 * 5. Prepare questions to ask
 */

/**
 * LEARNING:
 * - Be specific about goals
 * - Show growth mindset
 * - Align with company opportunities
 * - Ask thoughtful questions
 *
 * ONE LINER:
 * "Career growth: Know where you're going and how to get there."
 */

export { CAREER_QUESTIONS, CAREER_PATHS, GROWTH_MINDSET, QUESTIONS_TO_ASK };
