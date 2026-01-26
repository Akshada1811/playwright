/**
 * Lab 1416: Problem Solving Questions (Behavioral Interview)
 *
 * CONCEPT:
 * Problem-solving questions assess analytical thinking, creativity,
 * and ability to overcome challenges systematically.
 *
 * BULLET POINTS:
 * - Analytical approach
 * - Creative solutions
 * - Debugging stories
 * - Process improvement
 *
 * EXAMPLES:
 * - Common questions
 * - Problem-solving framework
 */

// ============================================
// 1. Problem Solving Questions
// ============================================

interface BehavioralQuestion {
  question: string;
  whatTheyWant: string;
  goodAnswer: string[];
  framework: string[];
}

const PROBLEM_SOLVING_QUESTIONS: BehavioralQuestion[] = [
  {
    question: 'Tell me about a complex problem you solved.',
    whatTheyWant: 'Analytical thinking, systematic approach',
    goodAnswer: [
      'Clearly defined the problem',
      'Broke it into smaller parts',
      'Researched and analyzed options',
      'Implemented and validated solution',
    ],
    framework: ['Define', 'Analyze', 'Solve', 'Validate'],
  },
  {
    question: 'Describe a time you debugged a difficult issue.',
    whatTheyWant: 'Technical problem-solving, persistence',
    goodAnswer: [
      'Reproduced the issue',
      'Gathered data and logs',
      'Formed and tested hypotheses',
      'Found root cause and fixed',
    ],
    framework: ['Reproduce', 'Investigate', 'Hypothesize', 'Fix'],
  },
  {
    question: 'Tell me about a time you improved a process.',
    whatTheyWant: 'Initiative, analytical thinking, impact',
    goodAnswer: [
      'Identified inefficiency',
      'Analyzed root cause',
      'Proposed and implemented solution',
      'Measured improvement',
    ],
    framework: ['Identify', 'Analyze', 'Improve', 'Measure'],
  },
  {
    question: 'Describe a time you had to learn something quickly.',
    whatTheyWant: 'Learning ability, resourcefulness',
    goodAnswer: [
      'Identified what to learn',
      'Found resources and experts',
      'Applied learning quickly',
      'Delivered results',
    ],
    framework: ['Identify', 'Learn', 'Apply', 'Deliver'],
  },
  {
    question: 'Tell me about a time you faced an ambiguous problem.',
    whatTheyWant: 'Comfort with ambiguity, clarification skills',
    goodAnswer: [
      'Asked clarifying questions',
      'Made reasonable assumptions',
      'Started with what you knew',
      'Iterated as you learned more',
    ],
    framework: ['Clarify', 'Assume', 'Start', 'Iterate'],
  },
];

// ============================================
// 2. Problem-Solving Framework
// ============================================

const PROBLEM_SOLVING_FRAMEWORK = {
  step1: {
    name: 'Understand',
    actions: [
      'Define the problem clearly',
      'Ask clarifying questions',
      'Identify constraints',
      'Understand impact',
    ],
  },
  step2: {
    name: 'Analyze',
    actions: [
      'Gather data and evidence',
      'Break into smaller parts',
      'Identify root cause',
      'Research similar problems',
    ],
  },
  step3: {
    name: 'Solve',
    actions: [
      'Brainstorm solutions',
      'Evaluate trade-offs',
      'Choose best approach',
      'Implement solution',
    ],
  },
  step4: {
    name: 'Validate',
    actions: [
      'Test the solution',
      'Measure results',
      'Get feedback',
      'Document learnings',
    ],
  },
};

// ============================================
// 3. Problem-Solving Skills
// ============================================

const PROBLEM_SOLVING_SKILLS = {
  analytical: 'Breaking down complex problems',
  creative: 'Finding innovative solutions',
  systematic: 'Following structured approach',
  persistent: 'Not giving up on hard problems',
  resourceful: 'Finding information and help',
  decisive: 'Making decisions with incomplete info',
  learning: 'Quickly acquiring new knowledge',
  communicating: 'Explaining problems and solutions',
};

// ============================================
// 4. Debugging Framework (Technical)
// ============================================

const DEBUGGING_FRAMEWORK = {
  reproduce: 'Can you consistently reproduce the issue?',
  isolate: 'What is the smallest case that shows the bug?',
  investigate: 'What do logs/data tell you?',
  hypothesize: 'What could cause this behavior?',
  test: 'How can you verify your hypothesis?',
  fix: 'What is the minimal fix?',
  prevent: 'How to prevent this in the future?',
};

// ============================================
// 5. Example Usage
// ============================================

function reviewProblemSolving(): void {
  console.log('='.repeat(50));
  console.log('🧩 PROBLEM SOLVING - BEHAVIORAL INTERVIEW');
  console.log('='.repeat(50));

  // Questions
  console.log('\n1️⃣ Common Questions:\n');
  PROBLEM_SOLVING_QUESTIONS.slice(0, 3).forEach((q, i) => {
    console.log(`   Q${i + 1}: ${q.question}`);
    console.log(`   They want: ${q.whatTheyWant}`);
    console.log(`   Framework: ${q.framework.join(' → ')}\n`);
  });

  // Framework
  console.log('2️⃣ Problem-Solving Framework:\n');
  Object.values(PROBLEM_SOLVING_FRAMEWORK).forEach(step => {
    console.log(`   📌 ${step.name}`);
    console.log(`      • ${step.actions[0]}`);
  });

  // Skills
  console.log('\n3️⃣ Skills to Demonstrate:\n');
  Object.entries(PROBLEM_SOLVING_SKILLS).slice(0, 4).forEach(([skill, desc]) => {
    console.log(`   • ${skill}: ${desc}`);
  });
}

// Run review
reviewProblemSolving();

/**
 * EXERCISE:
 * 1. Prepare 3-4 problem-solving stories
 * 2. Use structured framework
 * 3. Include technical debugging
 * 4. Show learning and growth
 * 5. Mock interview practice
 */

/**
 * LEARNING:
 * - Use structured approach
 * - Show your thought process
 * - Include data and evidence
 * - End with measurable results
 *
 * ONE LINER:
 * "Problem solving: Understand, Analyze, Solve, Validate."
 */

export { PROBLEM_SOLVING_QUESTIONS, PROBLEM_SOLVING_FRAMEWORK, DEBUGGING_FRAMEWORK };
