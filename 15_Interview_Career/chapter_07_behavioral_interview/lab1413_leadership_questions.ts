/**
 * Lab 1413: Leadership Questions (Behavioral Interview)
 *
 * CONCEPT:
 * Leadership questions assess your ability to guide, influence, and
 * drive results. Use STAR method to structure your answers.
 *
 * BULLET POINTS:
 * - STAR method
 * - Leadership examples
 * - Initiative stories
 * - Influence without authority
 *
 * EXAMPLES:
 * - Common questions
 * - Answer frameworks
 */

// ============================================
// 1. STAR Method
// ============================================

const STAR_METHOD = {
  S: {
    name: 'Situation',
    description: 'Set the context and background',
    tips: ['Be specific', 'Keep it brief', 'Relevant to question'],
  },
  T: {
    name: 'Task',
    description: 'Describe your responsibility',
    tips: ['Your specific role', 'What was expected', 'Challenges faced'],
  },
  A: {
    name: 'Action',
    description: 'Explain what you did',
    tips: ['Focus on YOUR actions', 'Be specific', 'Show thought process'],
  },
  R: {
    name: 'Result',
    description: 'Share the outcome',
    tips: ['Quantify if possible', 'What you learned', 'Impact on team/company'],
  },
};

// ============================================
// 2. Leadership Questions
// ============================================

interface BehavioralQuestion {
  question: string;
  whatTheyWant: string;
  starTips: {
    situation: string;
    task: string;
    action: string;
    result: string;
  };
}

const LEADERSHIP_QUESTIONS: BehavioralQuestion[] = [
  {
    question: 'Tell me about a time you led a project or initiative.',
    whatTheyWant: 'Leadership ability, planning, execution',
    starTips: {
      situation: 'Project context, team size, timeline',
      task: 'Your leadership role and goals',
      action: 'How you organized, delegated, motivated',
      result: 'Project outcome, team growth, lessons',
    },
  },
  {
    question: 'Describe a time you influenced others without authority.',
    whatTheyWant: 'Persuasion, collaboration, soft skills',
    starTips: {
      situation: 'Cross-team or stakeholder scenario',
      task: 'What you needed to achieve',
      action: 'How you built consensus, presented data',
      result: 'Buy-in achieved, relationship built',
    },
  },
  {
    question: 'Tell me about a time you took initiative.',
    whatTheyWant: 'Proactivity, ownership, impact',
    starTips: {
      situation: 'Problem or opportunity you identified',
      task: 'What needed to be done',
      action: 'Steps you took without being asked',
      result: 'Improvement, recognition, adoption',
    },
  },
  {
    question: 'Describe a time you mentored someone.',
    whatTheyWant: 'Teaching ability, patience, investment in others',
    starTips: {
      situation: 'Who you mentored and why',
      task: 'Skills or knowledge to transfer',
      action: 'Your mentoring approach',
      result: 'Mentee growth, your learning',
    },
  },
  {
    question: 'Tell me about a difficult decision you made.',
    whatTheyWant: 'Decision-making, judgment, accountability',
    starTips: {
      situation: 'Context and constraints',
      task: 'Decision you needed to make',
      action: 'How you gathered info, weighed options',
      result: 'Outcome and what you learned',
    },
  },
];

// ============================================
// 3. Leadership Qualities to Demonstrate
// ============================================

const LEADERSHIP_QUALITIES = {
  vision: 'Setting direction and goals',
  communication: 'Clear, inspiring messaging',
  delegation: 'Empowering others effectively',
  accountability: 'Taking ownership of outcomes',
  adaptability: 'Adjusting to changing situations',
  empathy: 'Understanding team needs',
  decisiveness: 'Making timely decisions',
  integrity: 'Acting ethically and consistently',
};

// ============================================
// 4. Tips for Leadership Answers
// ============================================

const ANSWER_TIPS = [
  'Use "I" not "we" - show YOUR contribution',
  'Quantify results when possible',
  'Show self-awareness and learning',
  'Be honest about challenges',
  'Keep answers 2-3 minutes',
  'Practice but don\'t memorize',
  'Have 3-5 leadership stories ready',
  'Tailor stories to the role',
];

// ============================================
// 5. Example Usage
// ============================================

function reviewLeadershipQuestions(): void {
  console.log('='.repeat(50));
  console.log('👔 LEADERSHIP QUESTIONS - BEHAVIORAL INTERVIEW');
  console.log('='.repeat(50));

  // STAR
  console.log('\n1️⃣ STAR Method:\n');
  Object.entries(STAR_METHOD).forEach(([letter, info]) => {
    console.log(`   ${letter} - ${info.name}: ${info.description}`);
  });

  // Questions
  console.log('\n2️⃣ Common Questions:\n');
  LEADERSHIP_QUESTIONS.slice(0, 3).forEach((q, i) => {
    console.log(`   Q${i + 1}: ${q.question}`);
    console.log(`   They want: ${q.whatTheyWant}\n`);
  });

  // Qualities
  console.log('3️⃣ Qualities to Demonstrate:\n');
  Object.entries(LEADERSHIP_QUALITIES).slice(0, 4).forEach(([q, desc]) => {
    console.log(`   • ${q}: ${desc}`);
  });
}

// Run review
reviewLeadershipQuestions();

/**
 * EXERCISE:
 * 1. Prepare 3-5 leadership stories
 * 2. Practice STAR format
 * 3. Quantify your results
 * 4. Mock interview practice
 * 5. Get feedback on delivery
 */

/**
 * LEARNING:
 * - STAR keeps answers structured
 * - Focus on YOUR actions
 * - Quantify results
 * - Show learning and growth
 *
 * ONE LINER:
 * "Leadership stories: Situation, Task, Action, Result."
 */

export { STAR_METHOD, LEADERSHIP_QUESTIONS, LEADERSHIP_QUALITIES, ANSWER_TIPS };
