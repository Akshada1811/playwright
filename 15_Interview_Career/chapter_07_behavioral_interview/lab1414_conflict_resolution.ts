/**
 * Lab 1414: Conflict Resolution (Behavioral Interview)
 *
 * CONCEPT:
 * Conflict resolution questions assess how you handle disagreements
 * professionally. Show maturity, empathy, and problem-solving.
 *
 * BULLET POINTS:
 * - Handling disagreements
 * - Professional communication
 * - Finding common ground
 * - Learning from conflict
 *
 * EXAMPLES:
 * - Common questions
 * - Resolution strategies
 */

// ============================================
// 1. Conflict Resolution Questions
// ============================================

interface BehavioralQuestion {
  question: string;
  whatTheyWant: string;
  goodAnswer: string[];
  redFlags: string[];
}

const CONFLICT_QUESTIONS: BehavioralQuestion[] = [
  {
    question: 'Tell me about a time you disagreed with a coworker.',
    whatTheyWant: 'Professional disagreement handling, respect',
    goodAnswer: [
      'Focused on the issue, not the person',
      'Listened to understand their perspective',
      'Found common ground or compromise',
      'Maintained professional relationship',
    ],
    redFlags: [
      'Blaming the other person',
      'Escalating unnecessarily',
      'Holding grudges',
      'Avoiding the conflict entirely',
    ],
  },
  {
    question: 'Describe a time you received critical feedback.',
    whatTheyWant: 'Receptiveness, growth mindset, self-improvement',
    goodAnswer: [
      'Listened without being defensive',
      'Asked clarifying questions',
      'Took action to improve',
      'Followed up on progress',
    ],
    redFlags: [
      'Dismissing the feedback',
      'Making excuses',
      'Blaming others',
      'No action taken',
    ],
  },
  {
    question: 'Tell me about a time you had to push back on a request.',
    whatTheyWant: 'Assertiveness, communication, judgment',
    goodAnswer: [
      'Explained reasoning clearly',
      'Offered alternatives',
      'Backed up with data',
      'Remained respectful',
    ],
    redFlags: [
      'Simply refusing',
      'Being confrontational',
      'Not offering solutions',
      'Complaining to others',
    ],
  },
  {
    question: 'Describe a conflict between team members you helped resolve.',
    whatTheyWant: 'Mediation skills, empathy, leadership',
    goodAnswer: [
      'Listened to both sides',
      'Identified root cause',
      'Facilitated discussion',
      'Found win-win solution',
    ],
    redFlags: [
      'Taking sides',
      'Ignoring the conflict',
      'Escalating to management immediately',
      'Making it about yourself',
    ],
  },
];

// ============================================
// 2. Conflict Resolution Framework
// ============================================

const RESOLUTION_FRAMEWORK = {
  step1: {
    name: 'Listen First',
    actions: [
      'Hear their perspective fully',
      'Ask clarifying questions',
      'Show you understand',
    ],
  },
  step2: {
    name: 'Find Common Ground',
    actions: [
      'Identify shared goals',
      'Acknowledge valid points',
      'Focus on the problem, not person',
    ],
  },
  step3: {
    name: 'Collaborate on Solution',
    actions: [
      'Brainstorm options together',
      'Evaluate trade-offs',
      'Agree on next steps',
    ],
  },
  step4: {
    name: 'Follow Up',
    actions: [
      'Check if solution is working',
      'Adjust if needed',
      'Maintain relationship',
    ],
  },
};

// ============================================
// 3. Key Phrases to Use
// ============================================

const HELPFUL_PHRASES = {
  listening: [
    '"Help me understand your perspective..."',
    '"What I hear you saying is..."',
    '"Can you tell me more about..."',
  ],
  acknowledging: [
    '"I can see why you feel that way..."',
    '"That\'s a valid concern..."',
    '"I appreciate you sharing that..."',
  ],
  collaborating: [
    '"How can we find a solution that works for both of us?"',
    '"What if we tried..."',
    '"Let\'s focus on our shared goal of..."',
  ],
  resolving: [
    '"I think we can agree that..."',
    '"Moving forward, let\'s..."',
    '"I\'m committed to making this work..."',
  ],
};

// ============================================
// 4. Example Usage
// ============================================

function reviewConflictResolution(): void {
  console.log('='.repeat(50));
  console.log('🤝 CONFLICT RESOLUTION - BEHAVIORAL INTERVIEW');
  console.log('='.repeat(50));

  // Questions
  console.log('\n1️⃣ Common Questions:\n');
  CONFLICT_QUESTIONS.slice(0, 3).forEach((q, i) => {
    console.log(`   Q${i + 1}: ${q.question}`);
    console.log(`   They want: ${q.whatTheyWant}`);
    console.log(`   Good: ${q.goodAnswer[0]}\n`);
  });

  // Framework
  console.log('2️⃣ Resolution Framework:\n');
  Object.values(RESOLUTION_FRAMEWORK).forEach(step => {
    console.log(`   📌 ${step.name}`);
    console.log(`      • ${step.actions[0]}`);
  });

  // Phrases
  console.log('\n3️⃣ Helpful Phrases:\n');
  console.log(`   Listening: ${HELPFUL_PHRASES.listening[0]}`);
  console.log(`   Acknowledging: ${HELPFUL_PHRASES.acknowledging[0]}`);
  console.log(`   Collaborating: ${HELPFUL_PHRASES.collaborating[0]}`);
}

// Run review
reviewConflictResolution();

/**
 * EXERCISE:
 * 1. Prepare 2-3 conflict stories
 * 2. Practice resolution framework
 * 3. Focus on positive outcomes
 * 4. Show growth and learning
 * 5. Mock interview practice
 */

/**
 * LEARNING:
 * - Listen before responding
 * - Focus on issues, not people
 * - Find common ground
 * - Show professional maturity
 *
 * ONE LINER:
 * "Conflict resolution: Listen, understand, collaborate, resolve."
 */

export { CONFLICT_QUESTIONS, RESOLUTION_FRAMEWORK, HELPFUL_PHRASES };
