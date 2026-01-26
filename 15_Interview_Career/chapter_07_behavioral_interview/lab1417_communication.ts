/**
 * Lab 1417: Communication Questions (Behavioral Interview)
 *
 * CONCEPT:
 * Communication questions assess your ability to convey information
 * clearly, listen effectively, and adapt to different audiences.
 *
 * BULLET POINTS:
 * - Clear communication
 * - Technical to non-technical
 * - Written communication
 * - Active listening
 *
 * EXAMPLES:
 * - Common questions
 * - Communication strategies
 */

// ============================================
// 1. Communication Questions
// ============================================

interface BehavioralQuestion {
  question: string;
  whatTheyWant: string;
  goodAnswer: string[];
  tips: string[];
}

const COMMUNICATION_QUESTIONS: BehavioralQuestion[] = [
  {
    question: 'Tell me about explaining a technical concept to a non-technical person.',
    whatTheyWant: 'Ability to simplify, audience awareness',
    goodAnswer: [
      'Understood their background',
      'Used analogies and examples',
      'Avoided jargon',
      'Confirmed understanding',
    ],
    tips: ['Use relatable analogies', 'Check for understanding', 'Be patient'],
  },
  {
    question: 'Describe a time you had to deliver bad news.',
    whatTheyWant: 'Honesty, empathy, professionalism',
    goodAnswer: [
      'Was direct but empathetic',
      'Explained the situation clearly',
      'Offered solutions or next steps',
      'Followed up appropriately',
    ],
    tips: ['Be direct', 'Show empathy', 'Offer solutions'],
  },
  {
    question: 'Tell me about a miscommunication and how you resolved it.',
    whatTheyWant: 'Self-awareness, resolution skills',
    goodAnswer: [
      'Recognized the miscommunication',
      'Took responsibility for your part',
      'Clarified and realigned',
      'Prevented future issues',
    ],
    tips: ['Own your part', 'Focus on resolution', 'Learn from it'],
  },
  {
    question: 'Describe how you keep stakeholders informed.',
    whatTheyWant: 'Proactive communication, organization',
    goodAnswer: [
      'Regular status updates',
      'Appropriate level of detail',
      'Proactive about risks/issues',
      'Multiple channels as needed',
    ],
    tips: ['Be proactive', 'Right detail level', 'Consistent cadence'],
  },
  {
    question: 'Tell me about presenting to a group.',
    whatTheyWant: 'Presentation skills, confidence',
    goodAnswer: [
      'Prepared thoroughly',
      'Structured content clearly',
      'Engaged the audience',
      'Handled questions well',
    ],
    tips: ['Prepare well', 'Know your audience', 'Practice'],
  },
];

// ============================================
// 2. Communication Skills
// ============================================

const COMMUNICATION_SKILLS = {
  clarity: {
    description: 'Expressing ideas clearly',
    examples: ['Simple language', 'Structured messages', 'Key points first'],
  },
  listening: {
    description: 'Understanding others fully',
    examples: ['Active listening', 'Asking questions', 'Paraphrasing'],
  },
  adaptation: {
    description: 'Adjusting to audience',
    examples: ['Technical vs non-technical', 'Written vs verbal', 'Formal vs casual'],
  },
  empathy: {
    description: 'Understanding perspectives',
    examples: ['Acknowledging feelings', 'Considering context', 'Being patient'],
  },
  feedback: {
    description: 'Giving and receiving feedback',
    examples: ['Constructive criticism', 'Specific examples', 'Actionable suggestions'],
  },
};

// ============================================
// 3. Communication Frameworks
// ============================================

const COMMUNICATION_FRAMEWORKS = {
  bluf: {
    name: 'BLUF (Bottom Line Up Front)',
    description: 'Lead with the main point',
    structure: ['Main point/ask', 'Supporting details', 'Next steps'],
  },
  situation: {
    name: 'Situation-Complication-Resolution',
    description: 'For explaining problems',
    structure: ['Current situation', 'What went wrong', 'How you fixed it'],
  },
  pyramid: {
    name: 'Pyramid Principle',
    description: 'Start with conclusion',
    structure: ['Conclusion', 'Key arguments', 'Supporting data'],
  },
};

// ============================================
// 4. Tips for Different Audiences
// ============================================

const AUDIENCE_TIPS = {
  executives: [
    'Lead with business impact',
    'Keep it high-level',
    'Focus on outcomes',
    'Be concise',
  ],
  technical: [
    'Include technical details',
    'Use precise terminology',
    'Show your work',
    'Discuss trade-offs',
  ],
  nonTechnical: [
    'Use analogies',
    'Avoid jargon',
    'Focus on benefits',
    'Use visuals',
  ],
  crossFunctional: [
    'Find common ground',
    'Explain context',
    'Be patient with questions',
    'Summarize key points',
  ],
};

// ============================================
// 5. Example Usage
// ============================================

function reviewCommunication(): void {
  console.log('='.repeat(50));
  console.log('💬 COMMUNICATION - BEHAVIORAL INTERVIEW');
  console.log('='.repeat(50));

  // Questions
  console.log('\n1️⃣ Common Questions:\n');
  COMMUNICATION_QUESTIONS.slice(0, 3).forEach((q, i) => {
    console.log(`   Q${i + 1}: ${q.question}`);
    console.log(`   They want: ${q.whatTheyWant}`);
    console.log(`   Tips: ${q.tips.join(', ')}\n`);
  });

  // Skills
  console.log('2️⃣ Communication Skills:\n');
  Object.entries(COMMUNICATION_SKILLS).slice(0, 4).forEach(([skill, info]) => {
    console.log(`   📌 ${skill}: ${info.description}`);
  });

  // Frameworks
  console.log('\n3️⃣ Communication Frameworks:\n');
  Object.values(COMMUNICATION_FRAMEWORKS).forEach(f => {
    console.log(`   ${f.name}: ${f.description}`);
  });
}

// Run review
reviewCommunication();

/**
 * EXERCISE:
 * 1. Prepare communication stories
 * 2. Practice explaining technical concepts
 * 3. Use BLUF in answers
 * 4. Adapt to different audiences
 * 5. Mock interview practice
 */

/**
 * LEARNING:
 * - Lead with the main point
 * - Adapt to your audience
 * - Listen actively
 * - Confirm understanding
 *
 * ONE LINER:
 * "Communication: Clear, concise, audience-appropriate."
 */

export { COMMUNICATION_QUESTIONS, COMMUNICATION_SKILLS, COMMUNICATION_FRAMEWORKS, AUDIENCE_TIPS };
