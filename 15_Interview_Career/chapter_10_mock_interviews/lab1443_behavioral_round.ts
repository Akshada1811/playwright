/**
 * Lab 1443: Behavioral Interview Round Practice
 *
 * CONCEPT:
 * Behavioral interviews assess how you've handled situations in the past.
 * Companies believe past behavior predicts future behavior. Use the STAR
 * method to structure compelling, specific stories.
 *
 * BULLET POINTS:
 * - STAR method mastery
 * - Common behavioral questions
 * - Story preparation
 * - QA-specific scenarios
 * - Red flags to avoid
 *
 * EXAMPLES:
 * - STAR story templates
 * - Question categories
 * - Sample answers
 */

// ============================================
// 1. STAR Method
// ============================================

interface STARComponent {
  letter: string;
  name: string;
  description: string;
  duration: string;
  tips: string[];
}

const STAR_METHOD: STARComponent[] = [
  {
    letter: 'S',
    name: 'Situation',
    description: 'Set the context for your story',
    duration: '15-20%',
    tips: [
      'Be specific about when/where',
      'Keep it brief',
      'Relevant to the question',
    ],
  },
  {
    letter: 'T',
    name: 'Task',
    description: 'Describe your responsibility',
    duration: '10-15%',
    tips: [
      'What was YOUR role?',
      'What was the goal?',
      'What were the stakes?',
    ],
  },
  {
    letter: 'A',
    name: 'Action',
    description: 'Explain what YOU did',
    duration: '50-60%',
    tips: [
      'Focus on YOUR actions',
      'Be specific and detailed',
      'Show your thought process',
    ],
  },
  {
    letter: 'R',
    name: 'Result',
    description: 'Share the outcome',
    duration: '15-20%',
    tips: [
      'Quantify when possible',
      'Include learnings',
      'Connect to the role',
    ],
  },
];

// ============================================
// 2. Common Behavioral Questions
// ============================================

interface BehavioralQuestion {
  question: string;
  category: string;
  whatTheyAssess: string[];
  tips: string[];
}

const BEHAVIORAL_QUESTIONS: BehavioralQuestion[] = [
  {
    question: 'Tell me about a time you found a critical bug',
    category: 'Technical Achievement',
    whatTheyAssess: ['Technical skills', 'Attention to detail', 'Impact'],
    tips: ['Describe the bug clearly', 'Explain how you found it', 'Quantify the impact'],
  },
  {
    question: 'Describe a conflict with a developer about a bug',
    category: 'Conflict Resolution',
    whatTheyAssess: ['Communication', 'Professionalism', 'Problem-solving'],
    tips: ['Stay professional', 'Focus on resolution', 'Show empathy'],
  },
  {
    question: 'Tell me about a time you had to meet a tight deadline',
    category: 'Time Management',
    whatTheyAssess: ['Prioritization', 'Stress handling', 'Delivery'],
    tips: ['Explain your approach', 'Show prioritization', 'Highlight the outcome'],
  },
  {
    question: 'Describe a time you improved a process',
    category: 'Initiative',
    whatTheyAssess: ['Proactivity', 'Problem-solving', 'Impact'],
    tips: ['Identify the problem', 'Explain your solution', 'Quantify improvement'],
  },
  {
    question: 'Tell me about a time you failed',
    category: 'Self-Awareness',
    whatTheyAssess: ['Honesty', 'Learning ability', 'Resilience'],
    tips: ['Be genuine', 'Focus on learnings', 'Show growth'],
  },
  {
    question: 'Describe working with a difficult team member',
    category: 'Teamwork',
    whatTheyAssess: ['Interpersonal skills', 'Patience', 'Adaptability'],
    tips: ['Stay positive', 'Focus on your actions', 'Show resolution'],
  },
];

// ============================================
// 3. Story Bank Template
// ============================================

interface StoryTemplate {
  title: string;
  situation: string;
  task: string;
  action: string;
  result: string;
  applicableQuestions: string[];
}

const SAMPLE_STORIES: StoryTemplate[] = [
  {
    title: 'Critical Bug Discovery',
    situation: 'During regression testing before a major release, I noticed inconsistent behavior in the checkout flow.',
    task: 'I needed to investigate, document, and communicate the issue before the release deadline.',
    action: 'I reproduced the bug consistently, identified it was a race condition in payment processing, wrote detailed steps to reproduce, and immediately escalated to the dev lead with a severity assessment.',
    result: 'The bug was fixed within 4 hours, preventing potential $50K+ in failed transactions. I was recognized for thorough testing.',
    applicableQuestions: ['Critical bug', 'Attention to detail', 'Communication'],
  },
  {
    title: 'Automation Framework Improvement',
    situation: 'Our test suite took 4 hours to run, causing delays in the CI/CD pipeline.',
    task: 'I proposed and led an initiative to reduce execution time without sacrificing coverage.',
    action: 'I analyzed test execution data, identified bottlenecks, implemented parallel execution, optimized test data setup, and removed redundant tests.',
    result: 'Reduced execution time from 4 hours to 45 minutes (80% improvement), enabling faster deployments and happier developers.',
    applicableQuestions: ['Process improvement', 'Initiative', 'Technical achievement'],
  },
  {
    title: 'Developer Disagreement',
    situation: 'A developer closed my bug report as "not a bug" because it matched the spec, but I believed it was a poor user experience.',
    task: 'I needed to advocate for the user while maintaining a good relationship with the developer.',
    action: 'I gathered user feedback data, created a demo showing the confusing flow, and scheduled a meeting to discuss. I focused on user impact rather than being "right."',
    result: 'The developer agreed to improve the UX. We implemented a better solution together, and our collaboration improved.',
    applicableQuestions: ['Conflict', 'Communication', 'User advocacy'],
  },
];

// ============================================
// 4. Story Evaluator
// ============================================

interface StoryEvaluation {
  score: number;
  feedback: string[];
  improvements: string[];
}

class BehavioralStoryEvaluator {
  evaluate(story: {
    situation: string;
    task: string;
    action: string;
    result: string;
  }): StoryEvaluation {
    const feedback: string[] = [];
    const improvements: string[] = [];
    let score = 0;

    // Check situation
    if (story.situation.length > 50) {
      score += 15;
      feedback.push('✓ Good situation context');
    } else {
      improvements.push('Add more context to situation');
    }

    // Check task
    if (story.task.includes('I') || story.task.includes('my')) {
      score += 15;
      feedback.push('✓ Clear personal responsibility');
    } else {
      improvements.push('Clarify YOUR specific task');
    }

    // Check action (should be longest)
    if (story.action.length > story.situation.length * 2) {
      score += 30;
      feedback.push('✓ Detailed actions');
    } else {
      improvements.push('Expand on your specific actions');
    }

    // Check for "I" vs "we" in action
    const iCount = (story.action.match(/\bI\b/g) || []).length;
    const weCount = (story.action.match(/\bwe\b/g) || []).length;
    if (iCount > weCount) {
      score += 10;
      feedback.push('✓ Good focus on personal contribution');
    } else {
      improvements.push('Focus more on YOUR actions, not "we"');
    }

    // Check result
    if (/\d+/.test(story.result)) {
      score += 20;
      feedback.push('✓ Quantified result');
    } else {
      improvements.push('Add metrics to your result');
    }

    // Check for learnings
    if (story.result.toLowerCase().includes('learn') ||
        story.result.toLowerCase().includes('improve')) {
      score += 10;
      feedback.push('✓ Includes learnings');
    }

    return { score, feedback, improvements };
  }
}

// ============================================
// 5. Red Flags to Avoid
// ============================================

interface RedFlag {
  flag: string;
  example: string;
  instead: string;
}

const RED_FLAGS: RedFlag[] = [
  {
    flag: 'Blaming others',
    example: '"The developer wrote bad code"',
    instead: 'Focus on what YOU did to address the situation',
  },
  {
    flag: 'Being vague',
    example: '"I helped improve testing"',
    instead: 'Be specific: "I implemented X which resulted in Y"',
  },
  {
    flag: 'No personal contribution',
    example: '"We as a team decided..."',
    instead: 'Clarify YOUR specific role and actions',
  },
  {
    flag: 'No result or learning',
    example: 'Ending with "and that\'s what happened"',
    instead: 'Always include outcome and what you learned',
  },
  {
    flag: 'Negative about past employers',
    example: '"My last company was terrible"',
    instead: 'Stay professional, focus on growth opportunities',
  },
];

// ============================================
// 6. Example Usage
// ============================================

function exampleBehavioralRound(): void {
  console.log('='.repeat(60));
  console.log('🗣️ BEHAVIORAL INTERVIEW ROUND');
  console.log('='.repeat(60));

  // 1. STAR method
  console.log('\n1️⃣ STAR Method:\n');
  STAR_METHOD.forEach(s =>
    console.log(`   ${s.letter} - ${s.name} (${s.duration}): ${s.description}`)
  );

  // 2. Common questions
  console.log('\n2️⃣ Common Questions:\n');
  BEHAVIORAL_QUESTIONS.slice(0, 4).forEach(q =>
    console.log(`   • ${q.question}`)
  );

  // 3. Sample story
  console.log('\n3️⃣ Sample Story Structure:\n');
  const story = SAMPLE_STORIES[0];
  console.log(`   Title: ${story.title}`);
  console.log(`   S: ${story.situation.substring(0, 50)}...`);
  console.log(`   T: ${story.task.substring(0, 50)}...`);
  console.log(`   A: ${story.action.substring(0, 50)}...`);
  console.log(`   R: ${story.result.substring(0, 50)}...`);

  // 4. Evaluate story
  console.log('\n4️⃣ Story Evaluation:\n');
  const evaluator = new BehavioralStoryEvaluator();
  const evaluation = evaluator.evaluate(story);
  console.log(`   Score: ${evaluation.score}/100`);
  console.log(`   Feedback: ${evaluation.feedback.slice(0, 2).join(', ')}`);

  // 5. Red flags
  console.log('\n5️⃣ Red Flags to Avoid:\n');
  RED_FLAGS.slice(0, 3).forEach(f =>
    console.log(`   ✗ ${f.flag}`)
  );
}

// Run example
exampleBehavioralRound();

/**
 * EXERCISE:
 * 1. Prepare 5-7 STAR stories
 * 2. Practice telling them aloud
 * 3. Time yourself (2-3 min per story)
 * 4. Get feedback from others
 * 5. Adapt stories to different questions
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How many stories should I prepare?
 * A1: Prepare 5-7 versatile stories that can
 *     be adapted to different questions. Each
 *     story should demonstrate multiple qualities.
 *
 * Q2: What if I don't have a relevant story?
 * A2: Use stories from projects, volunteering,
 *     or school. The skills transfer. Be honest
 *     if you haven't faced that exact situation.
 */

/**
 * LEARNING:
 * - Use STAR method consistently
 * - Focus on YOUR actions
 * - Quantify results
 * - Prepare versatile stories
 *
 * ONE LINER:
 * "Your stories are your proof - make them specific and impactful."
 */

export { BehavioralStoryEvaluator, STAR_METHOD, BEHAVIORAL_QUESTIONS, SAMPLE_STORIES };
