/**
 * Lab 1415: Teamwork Questions (Behavioral Interview)
 *
 * CONCEPT:
 * Teamwork questions assess collaboration, contribution to team success,
 * and ability to work with diverse personalities.
 *
 * BULLET POINTS:
 * - Collaboration examples
 * - Supporting teammates
 * - Cross-functional work
 * - Team success stories
 *
 * EXAMPLES:
 * - Common questions
 * - Answer strategies
 */

// ============================================
// 1. Teamwork Questions
// ============================================

interface BehavioralQuestion {
  question: string;
  whatTheyWant: string;
  goodAnswer: string[];
  keyPoints: string[];
}

const TEAMWORK_QUESTIONS: BehavioralQuestion[] = [
  {
    question: 'Tell me about a successful team project you worked on.',
    whatTheyWant: 'Collaboration, contribution, team dynamics',
    goodAnswer: [
      'Describe your specific role',
      'How you collaborated with others',
      'Challenges overcome together',
      'Shared success and credit',
    ],
    keyPoints: ['Your contribution', 'Team dynamics', 'Outcome'],
  },
  {
    question: 'Describe a time you helped a struggling teammate.',
    whatTheyWant: 'Empathy, support, team-first mentality',
    goodAnswer: [
      'Noticed they needed help',
      'Offered assistance respectfully',
      'Shared knowledge/skills',
      'Outcome for them and team',
    ],
    keyPoints: ['Awareness', 'Approach', 'Impact'],
  },
  {
    question: 'Tell me about working with a difficult team member.',
    whatTheyWant: 'Patience, professionalism, adaptability',
    goodAnswer: [
      'Tried to understand their perspective',
      'Focused on work, not personality',
      'Found ways to collaborate effectively',
      'Maintained professionalism',
    ],
    keyPoints: ['Understanding', 'Adaptation', 'Professionalism'],
  },
  {
    question: 'Describe a time you had to work with a cross-functional team.',
    whatTheyWant: 'Communication, flexibility, diverse collaboration',
    goodAnswer: [
      'Different perspectives and skills',
      'How you bridged gaps',
      'Communication strategies',
      'Successful outcome',
    ],
    keyPoints: ['Diversity', 'Communication', 'Results'],
  },
  {
    question: 'Tell me about a time you put team needs above your own.',
    whatTheyWant: 'Selflessness, team-first attitude',
    goodAnswer: [
      'Situation requiring sacrifice',
      'Why team needed it',
      'What you gave up',
      'Positive team outcome',
    ],
    keyPoints: ['Sacrifice', 'Reasoning', 'Impact'],
  },
];

// ============================================
// 2. Teamwork Qualities to Demonstrate
// ============================================

const TEAMWORK_QUALITIES = {
  collaboration: 'Working effectively with others',
  communication: 'Sharing information clearly',
  reliability: 'Following through on commitments',
  flexibility: 'Adapting to team needs',
  support: 'Helping teammates succeed',
  respect: 'Valuing diverse perspectives',
  accountability: 'Taking responsibility for your part',
  positivity: 'Contributing to team morale',
};

// ============================================
// 3. Team Roles to Highlight
// ============================================

const TEAM_ROLES = {
  contributor: {
    description: 'Delivers quality work consistently',
    examples: ['Met deadlines', 'High-quality output', 'Reliable'],
  },
  collaborator: {
    description: 'Works well with others',
    examples: ['Pair programming', 'Code reviews', 'Knowledge sharing'],
  },
  communicator: {
    description: 'Keeps team informed',
    examples: ['Status updates', 'Documentation', 'Meetings'],
  },
  supporter: {
    description: 'Helps teammates succeed',
    examples: ['Mentoring', 'Unblocking others', 'Covering gaps'],
  },
  innovator: {
    description: 'Brings new ideas',
    examples: ['Process improvements', 'New tools', 'Creative solutions'],
  },
};

// ============================================
// 4. Tips for Teamwork Answers
// ============================================

const ANSWER_TIPS = [
  'Balance "I" and "we" - show your contribution AND team success',
  'Give credit to teammates',
  'Show you value diverse perspectives',
  'Demonstrate flexibility and adaptability',
  'Highlight communication skills',
  'Show you can both lead and follow',
  'Mention specific collaboration tools/methods',
  'End with positive team outcomes',
];

// ============================================
// 5. Example Usage
// ============================================

function reviewTeamworkQuestions(): void {
  console.log('='.repeat(50));
  console.log('👥 TEAMWORK QUESTIONS - BEHAVIORAL INTERVIEW');
  console.log('='.repeat(50));

  // Questions
  console.log('\n1️⃣ Common Questions:\n');
  TEAMWORK_QUESTIONS.slice(0, 3).forEach((q, i) => {
    console.log(`   Q${i + 1}: ${q.question}`);
    console.log(`   They want: ${q.whatTheyWant}`);
    console.log(`   Key: ${q.keyPoints.join(', ')}\n`);
  });

  // Qualities
  console.log('2️⃣ Qualities to Demonstrate:\n');
  Object.entries(TEAMWORK_QUALITIES).slice(0, 4).forEach(([q, desc]) => {
    console.log(`   • ${q}: ${desc}`);
  });

  // Tips
  console.log('\n3️⃣ Answer Tips:\n');
  ANSWER_TIPS.slice(0, 4).forEach(tip => {
    console.log(`   ✅ ${tip}`);
  });
}

// Run review
reviewTeamworkQuestions();

/**
 * EXERCISE:
 * 1. Prepare 3-4 teamwork stories
 * 2. Balance individual and team credit
 * 3. Show diverse collaboration
 * 4. Highlight communication
 * 5. Mock interview practice
 */

/**
 * LEARNING:
 * - Show both contribution and collaboration
 * - Give credit to teammates
 * - Demonstrate flexibility
 * - End with team success
 *
 * ONE LINER:
 * "Teamwork: Your contribution + team success = great answer."
 */

export { TEAMWORK_QUESTIONS, TEAMWORK_QUALITIES, TEAM_ROLES, ANSWER_TIPS };
