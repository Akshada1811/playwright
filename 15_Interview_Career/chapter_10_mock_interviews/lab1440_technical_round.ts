/**
 * Lab 1440: Technical Interview Round Practice
 *
 * CONCEPT:
 * The technical round tests your knowledge of testing concepts,
 * tools, and problem-solving abilities. It's where you demonstrate
 * your expertise and thinking process.
 *
 * BULLET POINTS:
 * - Common technical questions
 * - Testing concept deep dives
 * - Tool-specific questions
 * - Problem-solving approach
 * - Live debugging scenarios
 *
 * EXAMPLES:
 * - Sample questions with answers
 * - Evaluation criteria
 * - Practice scenarios
 */

// ============================================
// 1. Technical Question Categories
// ============================================

interface QuestionCategory {
  category: string;
  weight: number;
  topics: string[];
  sampleQuestions: string[];
}

const TECHNICAL_CATEGORIES: QuestionCategory[] = [
  {
    category: 'Testing Fundamentals',
    weight: 25,
    topics: ['Test types', 'Test pyramid', 'Coverage', 'Quality metrics'],
    sampleQuestions: [
      'Explain the test pyramid and why it matters',
      'What\'s the difference between unit, integration, and E2E tests?',
      'How do you decide what to automate?',
      'What is code coverage and what are its limitations?',
    ],
  },
  {
    category: 'Test Automation',
    weight: 30,
    topics: ['Frameworks', 'Page objects', 'Selectors', 'Waits'],
    sampleQuestions: [
      'How would you design a test automation framework?',
      'Explain the Page Object Model pattern',
      'How do you handle flaky tests?',
      'What strategies do you use for element selection?',
    ],
  },
  {
    category: 'API Testing',
    weight: 20,
    topics: ['REST', 'HTTP methods', 'Status codes', 'Authentication'],
    sampleQuestions: [
      'How do you test a REST API?',
      'Explain different HTTP status codes',
      'How do you handle authentication in API tests?',
      'What\'s the difference between PUT and PATCH?',
    ],
  },
  {
    category: 'CI/CD & DevOps',
    weight: 15,
    topics: ['Pipelines', 'Docker', 'Parallel execution', 'Reporting'],
    sampleQuestions: [
      'How do you integrate tests into CI/CD?',
      'How do you run tests in parallel?',
      'What\'s your approach to test reporting?',
      'How do you handle test environments?',
    ],
  },
  {
    category: 'Problem Solving',
    weight: 10,
    topics: ['Debugging', 'Root cause analysis', 'Trade-offs'],
    sampleQuestions: [
      'How would you debug a failing test?',
      'A test passes locally but fails in CI - how do you investigate?',
      'How do you prioritize test automation efforts?',
    ],
  },
];

// ============================================
// 2. Sample Q&A with Answers
// ============================================

interface TechnicalQA {
  question: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  goodAnswer: string;
  keyPoints: string[];
  followUps: string[];
}

const TECHNICAL_QA: TechnicalQA[] = [
  {
    question: 'Explain the test pyramid and why it matters',
    category: 'Testing Fundamentals',
    difficulty: 'easy',
    goodAnswer: `The test pyramid is a model that suggests having more unit tests at the base, fewer integration tests in the middle, and even fewer E2E tests at the top.

It matters because:
1. Unit tests are fast and cheap - run thousands in seconds
2. Integration tests verify component interactions
3. E2E tests are slow and expensive but test real user flows

The pyramid shape optimizes for fast feedback and maintainability. If you invert it (more E2E than unit), you get slow, flaky test suites.`,
    keyPoints: ['Unit > Integration > E2E', 'Speed vs coverage trade-off', 'Maintenance cost'],
    followUps: ['When would you deviate from the pyramid?', 'How do you decide test distribution?'],
  },
  {
    question: 'How do you handle flaky tests?',
    category: 'Test Automation',
    difficulty: 'medium',
    goodAnswer: `Flaky tests are tests that pass and fail intermittently without code changes. My approach:

1. **Identify**: Track flaky tests with retry data and failure patterns
2. **Isolate**: Quarantine flaky tests to prevent blocking CI
3. **Investigate**: Common causes are timing issues, test dependencies, environment differences
4. **Fix**: Add proper waits, remove dependencies, improve selectors
5. **Prevent**: Code review for flakiness patterns, use stable selectors

I prioritize fixing over retrying - retries mask the problem.`,
    keyPoints: ['Identification', 'Root cause analysis', 'Prevention strategies'],
    followUps: ['What tools do you use to track flakiness?', 'How many retries are acceptable?'],
  },
  {
    question: 'How would you design a test automation framework?',
    category: 'Test Automation',
    difficulty: 'hard',
    goodAnswer: `I'd design with these layers:

1. **Core Layer**: Browser/API client, configuration, utilities
2. **Page Objects**: Encapsulate UI interactions, selectors, actions
3. **Test Data**: Factories, fixtures, environment-specific data
4. **Test Layer**: Actual test cases, organized by feature
5. **Reporting**: Results, screenshots, logs, CI integration

Key principles:
- Separation of concerns
- DRY (Don't Repeat Yourself)
- Easy to maintain and extend
- Clear naming conventions
- Comprehensive logging`,
    keyPoints: ['Layered architecture', 'Maintainability', 'Extensibility'],
    followUps: ['How do you handle test data?', 'What about cross-browser testing?'],
  },
];

// ============================================
// 3. Technical Interview Simulator
// ============================================

interface InterviewQuestion {
  question: string;
  timeLimit: number;
  hints: string[];
}

class TechnicalInterviewSimulator {
  private questions: InterviewQuestion[] = [];
  private currentIndex = 0;

  constructor() {
    this.questions = TECHNICAL_QA.map(qa => ({
      question: qa.question,
      timeLimit: qa.difficulty === 'easy' ? 3 : qa.difficulty === 'medium' ? 5 : 7,
      hints: qa.keyPoints,
    }));
  }

  getNextQuestion(): InterviewQuestion | null {
    if (this.currentIndex >= this.questions.length) return null;
    return this.questions[this.currentIndex++];
  }

  getHint(questionIndex: number): string | null {
    if (questionIndex >= this.questions.length) return null;
    const hints = this.questions[questionIndex].hints;
    return hints[Math.floor(Math.random() * hints.length)];
  }

  reset(): void {
    this.currentIndex = 0;
  }

  shuffleQuestions(): void {
    for (let i = this.questions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.questions[i], this.questions[j]] = [this.questions[j], this.questions[i]];
    }
  }
}

// ============================================
// 4. Answer Evaluator
// ============================================

interface AnswerEvaluation {
  score: number;
  feedback: string[];
  missingPoints: string[];
}

class AnswerEvaluator {
  evaluate(answer: string, expectedKeyPoints: string[]): AnswerEvaluation {
    const feedback: string[] = [];
    const missingPoints: string[] = [];
    let score = 0;

    // Check for key points
    expectedKeyPoints.forEach(point => {
      if (answer.toLowerCase().includes(point.toLowerCase())) {
        score += 20;
        feedback.push(`✓ Covered: ${point}`);
      } else {
        missingPoints.push(point);
      }
    });

    // Check answer length (not too short)
    if (answer.length > 200) {
      score += 10;
      feedback.push('✓ Detailed answer');
    } else {
      feedback.push('Consider adding more detail');
    }

    // Check for examples
    if (answer.includes('example') || answer.includes('for instance')) {
      score += 10;
      feedback.push('✓ Included examples');
    } else {
      feedback.push('Consider adding concrete examples');
    }

    return {
      score: Math.min(score, 100),
      feedback,
      missingPoints,
    };
  }
}

// ============================================
// 5. Technical Interview Tips
// ============================================

interface InterviewTip {
  phase: string;
  tips: string[];
}

const TECHNICAL_TIPS: InterviewTip[] = [
  {
    phase: 'Before answering',
    tips: [
      'Take a moment to think',
      'Ask clarifying questions if needed',
      'Structure your answer mentally',
    ],
  },
  {
    phase: 'While answering',
    tips: [
      'Think aloud - share your reasoning',
      'Use concrete examples',
      'Acknowledge trade-offs',
      'Be honest about what you don\'t know',
    ],
  },
  {
    phase: 'After answering',
    tips: [
      'Ask if they want more detail',
      'Be open to follow-up questions',
      'Don\'t ramble - know when to stop',
    ],
  },
];

// ============================================
// 6. Example Usage
// ============================================

function exampleTechnicalRound(): void {
  console.log('='.repeat(60));
  console.log('💻 TECHNICAL INTERVIEW ROUND');
  console.log('='.repeat(60));

  // 1. Question categories
  console.log('\n1️⃣ Question Categories:\n');
  TECHNICAL_CATEGORIES.forEach(c =>
    console.log(`   ${c.category} (${c.weight}%): ${c.topics.slice(0, 3).join(', ')}`)
  );

  // 2. Sample question
  console.log('\n2️⃣ Sample Question:\n');
  const qa = TECHNICAL_QA[0];
  console.log(`   Q: ${qa.question}`);
  console.log(`   Difficulty: ${qa.difficulty}`);
  console.log(`   Key points: ${qa.keyPoints.join(', ')}`);

  // 3. Simulator demo
  console.log('\n3️⃣ Interview Simulator:\n');
  const simulator = new TechnicalInterviewSimulator();
  const question = simulator.getNextQuestion();
  if (question) {
    console.log(`   Question: ${question.question.substring(0, 50)}...`);
    console.log(`   Time limit: ${question.timeLimit} minutes`);
  }

  // 4. Answer evaluation
  console.log('\n4️⃣ Answer Evaluation:\n');
  const evaluator = new AnswerEvaluator();
  const sampleAnswer = 'The test pyramid suggests having more unit tests, fewer integration tests, and even fewer E2E tests. Speed vs coverage trade-off is important.';
  const evaluation = evaluator.evaluate(sampleAnswer, qa.keyPoints);
  console.log(`   Score: ${evaluation.score}/100`);
  console.log(`   Feedback: ${evaluation.feedback.slice(0, 2).join(', ')}`);

  // 5. Tips
  console.log('\n5️⃣ Interview Tips:\n');
  TECHNICAL_TIPS.forEach(t =>
    console.log(`   ${t.phase}: ${t.tips[0]}`)
  );
}

// Run example
exampleTechnicalRound();

/**
 * EXERCISE:
 * 1. Answer each sample question aloud
 * 2. Time yourself (3-5 minutes per answer)
 * 3. Record and review your answers
 * 4. Practice with a partner
 * 5. Create your own question bank
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How long should my answers be?
 * A1: 2-5 minutes typically. Start with a
 *     summary, then add detail. Watch for
 *     interviewer cues to expand or wrap up.
 *
 * Q2: What if I don't know the answer?
 * A2: Be honest. Say what you do know, how
 *     you'd find out, or relate it to something
 *     similar you know. Never bluff.
 */

/**
 * LEARNING:
 * - Structure your answers
 * - Use concrete examples
 * - Think aloud
 * - Be honest about gaps
 *
 * ONE LINER:
 * "Technical interviews test how you think, not just what you know."
 */

export { TechnicalInterviewSimulator, AnswerEvaluator, TECHNICAL_CATEGORIES, TECHNICAL_QA };
