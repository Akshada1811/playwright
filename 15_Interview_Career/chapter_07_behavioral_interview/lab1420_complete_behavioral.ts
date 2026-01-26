/**
 * Lab 1420: Complete Behavioral Review (Interview)
 *
 * CONCEPT:
 * Comprehensive review of behavioral interview preparation. Quick reference
 * for STAR method, common questions, and interview tips.
 *
 * BULLET POINTS:
 * - Topic summary
 * - Quick reference
 * - Story bank
 * - Interview tips
 *
 * EXAMPLES:
 * - Complete review checklist
 * - Must-prepare stories
 */

// ============================================
// 1. Behavioral Topics Summary
// ============================================

interface TopicSummary {
  topic: string;
  keyQuestions: string[];
  whatTheyAssess: string;
}

const BEHAVIORAL_TOPICS: TopicSummary[] = [
  {
    topic: 'Leadership',
    keyQuestions: [
      'Tell me about leading a project',
      'Describe influencing without authority',
      'Tell me about a difficult decision',
    ],
    whatTheyAssess: 'Initiative, influence, decision-making',
  },
  {
    topic: 'Conflict Resolution',
    keyQuestions: [
      'Tell me about a disagreement with a coworker',
      'Describe receiving critical feedback',
      'Tell me about pushing back on a request',
    ],
    whatTheyAssess: 'Professionalism, maturity, communication',
  },
  {
    topic: 'Teamwork',
    keyQuestions: [
      'Tell me about a successful team project',
      'Describe helping a struggling teammate',
      'Tell me about working with difficult people',
    ],
    whatTheyAssess: 'Collaboration, support, flexibility',
  },
  {
    topic: 'Problem Solving',
    keyQuestions: [
      'Tell me about a complex problem you solved',
      'Describe debugging a difficult issue',
      'Tell me about improving a process',
    ],
    whatTheyAssess: 'Analytical thinking, persistence, creativity',
  },
  {
    topic: 'Communication',
    keyQuestions: [
      'Tell me about explaining technical concepts',
      'Describe delivering bad news',
      'Tell me about a miscommunication',
    ],
    whatTheyAssess: 'Clarity, empathy, audience awareness',
  },
];

// ============================================
// 2. STAR Method Quick Reference
// ============================================

const STAR_QUICK_REF = {
  S: 'Situation: Set the context (brief)',
  T: 'Task: Your responsibility',
  A: 'Action: What YOU did (focus here)',
  R: 'Result: Outcome + learnings (quantify)',
};

// ============================================
// 3. Story Bank Template
// ============================================

interface StoryTemplate {
  category: string;
  storiesNeeded: number;
  examples: string[];
}

const STORY_BANK: StoryTemplate[] = [
  {
    category: 'Leadership/Initiative',
    storiesNeeded: 2,
    examples: ['Led a project', 'Proposed improvement', 'Mentored someone'],
  },
  {
    category: 'Conflict/Challenge',
    storiesNeeded: 2,
    examples: ['Disagreement resolved', 'Difficult feedback', 'Pushed back'],
  },
  {
    category: 'Teamwork/Collaboration',
    storiesNeeded: 2,
    examples: ['Team success', 'Helped teammate', 'Cross-functional work'],
  },
  {
    category: 'Problem Solving',
    storiesNeeded: 2,
    examples: ['Complex bug fixed', 'Process improved', 'Learned quickly'],
  },
  {
    category: 'Failure/Learning',
    storiesNeeded: 1,
    examples: ['Mistake made', 'Project failed', 'Lesson learned'],
  },
];

// ============================================
// 4. Interview Tips
// ============================================

const INTERVIEW_TIPS = {
  preparation: [
    'Prepare 8-10 stories covering all categories',
    'Practice STAR format out loud',
    'Research the company thoroughly',
    'Prepare questions to ask',
  ],
  during: [
    'Listen carefully to the question',
    'Take a moment to think before answering',
    'Keep answers 2-3 minutes',
    'Use "I" not "we" for your actions',
  ],
  content: [
    'Be specific with examples',
    'Quantify results when possible',
    'Show self-awareness and learning',
    'End with positive outcomes',
  ],
  avoid: [
    'Rambling or going off-topic',
    'Badmouthing previous employers',
    'Generic or vague answers',
    'Taking all the credit or none',
  ],
};

// ============================================
// 5. Must-Know Questions
// ============================================

const MUST_KNOW_QUESTIONS = [
  'Tell me about yourself',
  'Why do you want to work here?',
  'What are your strengths and weaknesses?',
  'Tell me about a challenging project',
  'Describe a conflict and how you resolved it',
  'Where do you see yourself in 5 years?',
  'Why are you leaving your current role?',
  'Do you have any questions for us?',
];

// ============================================
// 6. Example Usage
// ============================================

function reviewBehavioral(): void {
  console.log('='.repeat(50));
  console.log('📚 COMPLETE BEHAVIORAL - INTERVIEW REVIEW');
  console.log('='.repeat(50));

  // Topics
  console.log('\n1️⃣ Key Topics:\n');
  BEHAVIORAL_TOPICS.forEach(t => {
    console.log(`   📌 ${t.topic}: ${t.whatTheyAssess}`);
  });

  // STAR
  console.log('\n2️⃣ STAR Method:\n');
  Object.entries(STAR_QUICK_REF).forEach(([letter, desc]) => {
    console.log(`   ${letter} - ${desc}`);
  });

  // Story bank
  console.log('\n3️⃣ Story Bank (prepare these):\n');
  STORY_BANK.forEach(s => {
    console.log(`   ${s.category}: ${s.storiesNeeded} stories`);
  });

  // Tips
  console.log('\n4️⃣ Top Tips:\n');
  INTERVIEW_TIPS.preparation.slice(0, 3).forEach(tip => {
    console.log(`   ✅ ${tip}`);
  });
}

// Run review
reviewBehavioral();

/**
 * EXERCISE:
 * 1. Build your story bank
 * 2. Practice STAR format
 * 3. Research target companies
 * 4. Mock interview practice
 * 5. Prepare questions to ask
 */

/**
 * LEARNING:
 * - Prepare stories in advance
 * - Use STAR consistently
 * - Be specific and quantify
 * - Show growth and learning
 *
 * ONE LINER:
 * "Behavioral interviews: Prepared stories + STAR format = success."
 */

export { BEHAVIORAL_TOPICS, STAR_QUICK_REF, STORY_BANK, INTERVIEW_TIPS, MUST_KNOW_QUESTIONS };
