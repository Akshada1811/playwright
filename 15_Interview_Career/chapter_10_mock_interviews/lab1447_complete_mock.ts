/**
 * Lab 1447: Complete Mock Interview Workshop
 *
 * CONCEPT:
 * This lab brings together all mock interview concepts into a complete
 * simulation. Practice a full interview loop with all round types,
 * feedback collection, and improvement planning.
 *
 * BULLET POINTS:
 * - Full interview simulation
 * - All round types
 * - Comprehensive feedback
 * - Action planning
 * - Final preparation
 *
 * EXAMPLES:
 * - Complete interview script
 * - Evaluation rubrics
 * - Final checklist
 */

// ============================================
// 1. Full Interview Loop Structure
// ============================================

interface InterviewRound {
  order: number;
  name: string;
  duration: string;
  focus: string[];
  evaluationCriteria: string[];
}

const FULL_INTERVIEW_LOOP: InterviewRound[] = [
  {
    order: 1,
    name: 'Phone Screen',
    duration: '30 min',
    focus: ['Background', 'Motivation', 'Basic technical'],
    evaluationCriteria: ['Communication', 'Relevant experience', 'Interest in role'],
  },
  {
    order: 2,
    name: 'Technical Screen',
    duration: '60 min',
    focus: ['Coding', 'Testing concepts', 'Problem solving'],
    evaluationCriteria: ['Code quality', 'Testing mindset', 'Communication'],
  },
  {
    order: 3,
    name: 'System Design',
    duration: '45 min',
    focus: ['Architecture', 'Scalability', 'Trade-offs'],
    evaluationCriteria: ['Design skills', 'Communication', 'Depth of knowledge'],
  },
  {
    order: 4,
    name: 'Behavioral',
    duration: '45 min',
    focus: ['Past experiences', 'Soft skills', 'Culture fit'],
    evaluationCriteria: ['STAR format', 'Self-awareness', 'Values alignment'],
  },
  {
    order: 5,
    name: 'QA Deep Dive',
    duration: '45 min',
    focus: ['Testing strategy', 'Test case design', 'Quality mindset'],
    evaluationCriteria: ['Testing expertise', 'Systematic thinking', 'Practical knowledge'],
  },
  {
    order: 6,
    name: 'Hiring Manager',
    duration: '30 min',
    focus: ['Team fit', 'Career goals', 'Questions'],
    evaluationCriteria: ['Leadership potential', 'Growth mindset', 'Curiosity'],
  },
];

// ============================================
// 2. Evaluation Rubric
// ============================================

interface EvaluationRubric {
  criterion: string;
  levels: { score: number; description: string }[];
}

const EVALUATION_RUBRIC: EvaluationRubric[] = [
  {
    criterion: 'Technical Skills',
    levels: [
      { score: 1, description: 'Significant gaps in core skills' },
      { score: 2, description: 'Basic skills, needs development' },
      { score: 3, description: 'Solid skills, meets expectations' },
      { score: 4, description: 'Strong skills, exceeds expectations' },
      { score: 5, description: 'Exceptional, expert level' },
    ],
  },
  {
    criterion: 'Problem Solving',
    levels: [
      { score: 1, description: 'Struggled to approach problems' },
      { score: 2, description: 'Basic approach, missed key aspects' },
      { score: 3, description: 'Good approach, solved problems' },
      { score: 4, description: 'Excellent approach, elegant solutions' },
      { score: 5, description: 'Outstanding, innovative solutions' },
    ],
  },
  {
    criterion: 'Communication',
    levels: [
      { score: 1, description: 'Difficult to understand' },
      { score: 2, description: 'Basic communication, some clarity issues' },
      { score: 3, description: 'Clear communication' },
      { score: 4, description: 'Excellent communication, engaging' },
      { score: 5, description: 'Outstanding communicator' },
    ],
  },
  {
    criterion: 'Culture Fit',
    levels: [
      { score: 1, description: 'Poor fit with team values' },
      { score: 2, description: 'Some alignment concerns' },
      { score: 3, description: 'Good fit' },
      { score: 4, description: 'Strong fit, would enhance team' },
      { score: 5, description: 'Exceptional fit, culture add' },
    ],
  },
];

// ============================================
// 3. Mock Interview Simulator
// ============================================

interface MockResult {
  round: string;
  scores: Map<string, number>;
  feedback: string;
  passed: boolean;
}

class MockInterviewSimulator {
  private results: MockResult[] = [];

  conductRound(round: InterviewRound): MockResult {
    const scores = new Map<string, number>();
    round.evaluationCriteria.forEach(criterion => {
      // Simulate score (in real use, this would be from evaluator)
      scores.set(criterion, Math.floor(Math.random() * 3) + 3);
    });

    const avgScore = [...scores.values()].reduce((a, b) => a + b, 0) / scores.size;
    const passed = avgScore >= 3;

    const result: MockResult = {
      round: round.name,
      scores,
      feedback: passed ? 'Good performance' : 'Needs improvement',
      passed,
    };

    this.results.push(result);
    return result;
  }

  getOverallResult(): {
    passed: boolean;
    roundsPassed: number;
    totalRounds: number;
    averageScore: number;
    recommendation: string;
  } {
    const roundsPassed = this.results.filter(r => r.passed).length;
    const totalRounds = this.results.length;

    let totalScore = 0;
    let scoreCount = 0;
    this.results.forEach(r => {
      r.scores.forEach(score => {
        totalScore += score;
        scoreCount++;
      });
    });

    const averageScore = scoreCount > 0 ? totalScore / scoreCount : 0;
    const passed = roundsPassed >= totalRounds * 0.8;

    let recommendation: string;
    if (averageScore >= 4) {
      recommendation = 'Strong Hire';
    } else if (averageScore >= 3.5) {
      recommendation = 'Hire';
    } else if (averageScore >= 3) {
      recommendation = 'Lean Hire';
    } else {
      recommendation = 'No Hire';
    }

    return { passed, roundsPassed, totalRounds, averageScore, recommendation };
  }

  generateReport(): string {
    const lines: string[] = [];
    const overall = this.getOverallResult();

    lines.push('# Mock Interview Report\n');
    lines.push(`**Overall Result:** ${overall.recommendation}`);
    lines.push(`**Average Score:** ${overall.averageScore.toFixed(1)}/5`);
    lines.push(`**Rounds Passed:** ${overall.roundsPassed}/${overall.totalRounds}\n`);

    lines.push('## Round Results\n');
    this.results.forEach(r => {
      lines.push(`### ${r.round}`);
      lines.push(`- Result: ${r.passed ? '✓ Passed' : '✗ Needs Work'}`);
      lines.push(`- Feedback: ${r.feedback}`);
      lines.push('');
    });

    return lines.join('\n');
  }
}

// ============================================
// 4. Final Preparation Checklist
// ============================================

interface ChecklistCategory {
  category: string;
  items: { item: string; critical: boolean }[];
}

const FINAL_CHECKLIST: ChecklistCategory[] = [
  {
    category: 'Before Interview Day',
    items: [
      { item: 'Research company thoroughly', critical: true },
      { item: 'Review job description', critical: true },
      { item: 'Prepare questions to ask', critical: true },
      { item: 'Test video/audio setup', critical: true },
      { item: 'Prepare quiet environment', critical: true },
      { item: 'Have water and notes ready', critical: false },
    ],
  },
  {
    category: 'Technical Preparation',
    items: [
      { item: 'Review common algorithms', critical: true },
      { item: 'Practice coding problems', critical: true },
      { item: 'Review system design patterns', critical: true },
      { item: 'Prepare testing examples', critical: true },
      { item: 'Review your past projects', critical: false },
    ],
  },
  {
    category: 'Behavioral Preparation',
    items: [
      { item: 'Prepare 5-7 STAR stories', critical: true },
      { item: 'Practice telling stories aloud', critical: true },
      { item: 'Prepare "Tell me about yourself"', critical: true },
      { item: 'Prepare "Why this company?"', critical: true },
      { item: 'Prepare weakness/failure stories', critical: false },
    ],
  },
  {
    category: 'Day Of',
    items: [
      { item: 'Get good sleep night before', critical: true },
      { item: 'Eat a good meal', critical: false },
      { item: 'Arrive/log in 5-10 min early', critical: true },
      { item: 'Have resume accessible', critical: true },
      { item: 'Stay calm and confident', critical: true },
    ],
  },
];

// ============================================
// 5. Post-Interview Actions
// ============================================

interface PostInterviewAction {
  timing: string;
  actions: string[];
}

const POST_INTERVIEW_ACTIONS: PostInterviewAction[] = [
  {
    timing: 'Immediately After',
    actions: [
      'Write down questions you were asked',
      'Note what went well and what didn\'t',
      'Record any feedback received',
      'Note interviewer names',
    ],
  },
  {
    timing: 'Within 24 Hours',
    actions: [
      'Send thank you emails to interviewers',
      'Reflect on your performance',
      'Update your interview tracker',
      'Identify areas to improve',
    ],
  },
  {
    timing: 'Within 1 Week',
    actions: [
      'Follow up if no response',
      'Continue other applications',
      'Practice areas that were weak',
      'Prepare for potential next rounds',
    ],
  },
];

// ============================================
// 6. Example Usage
// ============================================

function exampleCompleteMock(): void {
  console.log('='.repeat(60));
  console.log('🎯 COMPLETE MOCK INTERVIEW WORKSHOP');
  console.log('='.repeat(60));

  // 1. Interview loop
  console.log('\n1️⃣ Full Interview Loop:\n');
  FULL_INTERVIEW_LOOP.forEach(r =>
    console.log(`   ${r.order}. ${r.name} (${r.duration})`)
  );

  // 2. Evaluation rubric
  console.log('\n2️⃣ Evaluation Criteria:\n');
  EVALUATION_RUBRIC.forEach(r =>
    console.log(`   ${r.criterion}: 1-5 scale`)
  );

  // 3. Simulate mock interview
  console.log('\n3️⃣ Mock Interview Simulation:\n');
  const simulator = new MockInterviewSimulator();
  FULL_INTERVIEW_LOOP.slice(0, 3).forEach(round => {
    const result = simulator.conductRound(round);
    console.log(`   ${result.round}: ${result.passed ? '✓' : '✗'}`);
  });

  const overall = simulator.getOverallResult();
  console.log(`\n   Overall: ${overall.recommendation} (${overall.averageScore.toFixed(1)}/5)`);

  // 4. Final checklist
  console.log('\n4️⃣ Final Checklist:\n');
  FINAL_CHECKLIST.forEach(c => {
    const critical = c.items.filter(i => i.critical).length;
    console.log(`   ${c.category}: ${critical} critical items`);
  });

  // 5. Post-interview
  console.log('\n5️⃣ Post-Interview Actions:\n');
  POST_INTERVIEW_ACTIONS.forEach(p =>
    console.log(`   ${p.timing}: ${p.actions.length} actions`)
  );
}

// Run example
exampleCompleteMock();

/**
 * EXERCISE:
 * 1. Conduct a full mock interview loop
 * 2. Use the evaluation rubric
 * 3. Complete the final checklist
 * 4. Practice post-interview actions
 * 5. Create your improvement plan
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How many mock interviews should I do?
 * A1: Aim for 5-10 full mock loops before
 *     real interviews. More is better, but
 *     quality practice matters most.
 *
 * Q2: What if I fail a mock interview?
 * A2: That's the point! Failing in practice
 *     means learning before it counts. Analyze
 *     what went wrong and improve.
 */

/**
 * LEARNING:
 * - Practice the full interview loop
 * - Use structured evaluation
 * - Complete preparation checklist
 * - Follow up professionally
 *
 * ONE LINER:
 * "The more you sweat in practice, the less you bleed in battle."
 */

export { MockInterviewSimulator, FULL_INTERVIEW_LOOP, EVALUATION_RUBRIC, FINAL_CHECKLIST };
