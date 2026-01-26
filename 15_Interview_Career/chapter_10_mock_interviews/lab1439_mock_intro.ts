/**
 * Lab 1439: Introduction to Mock Interviews
 *
 * CONCEPT:
 * Mock interviews are the most effective way to prepare for real
 * interviews. They simulate pressure, reveal weaknesses, and build
 * confidence. Practice makes permanent - make sure you practice right.
 *
 * BULLET POINTS:
 * - Why mock interviews matter
 * - Types of interview rounds
 * - Setting up mock sessions
 * - Getting useful feedback
 * - Tracking improvement
 *
 * EXAMPLES:
 * - Mock interview formats
 * - Feedback templates
 * - Progress tracking
 */

// ============================================
// 1. Interview Round Types
// ============================================

interface InterviewRound {
  name: string;
  duration: string;
  focus: string[];
  prepTime: string;
  tips: string[];
}

const INTERVIEW_ROUNDS: InterviewRound[] = [
  {
    name: 'Phone Screen',
    duration: '30-45 min',
    focus: ['Background', 'Basic technical', 'Culture fit'],
    prepTime: '2-3 hours',
    tips: ['Have resume ready', 'Quiet environment', 'Research company'],
  },
  {
    name: 'Technical Screen',
    duration: '45-60 min',
    focus: ['Coding', 'Testing concepts', 'Problem solving'],
    prepTime: '10-20 hours',
    tips: ['Practice coding aloud', 'Know your tools', 'Ask clarifying questions'],
  },
  {
    name: 'System Design',
    duration: '45-60 min',
    focus: ['Architecture', 'Scalability', 'Trade-offs'],
    prepTime: '20-40 hours',
    tips: ['Draw diagrams', 'Think aloud', 'Consider edge cases'],
  },
  {
    name: 'Behavioral',
    duration: '45-60 min',
    focus: ['Past experiences', 'Soft skills', 'Culture fit'],
    prepTime: '5-10 hours',
    tips: ['Prepare STAR stories', 'Be specific', 'Show growth'],
  },
  {
    name: 'QA-Specific',
    duration: '45-60 min',
    focus: ['Testing strategy', 'Test cases', 'Quality mindset'],
    prepTime: '10-15 hours',
    tips: ['Know testing types', 'Think edge cases', 'Discuss trade-offs'],
  },
  {
    name: 'Coding Round',
    duration: '60-90 min',
    focus: ['Algorithms', 'Data structures', 'Code quality'],
    prepTime: '40-100 hours',
    tips: ['Practice daily', 'Explain approach', 'Test your code'],
  },
];

// ============================================
// 2. Mock Interview Setup
// ============================================

interface MockSetup {
  format: string;
  description: string;
  pros: string[];
  cons: string[];
  resources: string[];
}

const MOCK_FORMATS: MockSetup[] = [
  {
    format: 'Peer Practice',
    description: 'Practice with friends or colleagues',
    pros: ['Free', 'Flexible scheduling', 'Mutual benefit'],
    cons: ['May lack expertise', 'Can be too easy'],
    resources: ['Find partners on LinkedIn', 'Join study groups'],
  },
  {
    format: 'Professional Mock',
    description: 'Paid sessions with experienced interviewers',
    pros: ['Expert feedback', 'Realistic simulation', 'Industry insights'],
    cons: ['Expensive ($100-300/session)', 'Limited availability'],
    resources: ['Interviewing.io', 'Pramp', 'Exponent'],
  },
  {
    format: 'AI-Powered',
    description: 'Practice with AI interview tools',
    pros: ['Available 24/7', 'Affordable', 'Unlimited practice'],
    cons: ['Less realistic', 'Limited feedback depth'],
    resources: ['InterviewBuddy', 'Yoodli', 'Big Interview'],
  },
  {
    format: 'Self-Recording',
    description: 'Record yourself answering questions',
    pros: ['Free', 'See yourself objectively', 'Flexible'],
    cons: ['No real-time feedback', 'Can be awkward'],
    resources: ['Phone camera', 'Loom', 'Zoom recording'],
  },
];

// ============================================
// 3. Feedback Template
// ============================================

interface FeedbackCategory {
  category: string;
  criteria: { name: string; scale: string }[];
}

const FEEDBACK_TEMPLATE: FeedbackCategory[] = [
  {
    category: 'Communication',
    criteria: [
      { name: 'Clarity of explanation', scale: '1-5' },
      { name: 'Thinking aloud', scale: '1-5' },
      { name: 'Asking clarifying questions', scale: '1-5' },
      { name: 'Handling feedback', scale: '1-5' },
    ],
  },
  {
    category: 'Technical',
    criteria: [
      { name: 'Problem understanding', scale: '1-5' },
      { name: 'Solution approach', scale: '1-5' },
      { name: 'Code quality', scale: '1-5' },
      { name: 'Testing mindset', scale: '1-5' },
    ],
  },
  {
    category: 'Behavioral',
    criteria: [
      { name: 'STAR format usage', scale: '1-5' },
      { name: 'Specific examples', scale: '1-5' },
      { name: 'Self-awareness', scale: '1-5' },
      { name: 'Enthusiasm', scale: '1-5' },
    ],
  },
];

// ============================================
// 4. Progress Tracker
// ============================================

interface MockSession {
  date: Date;
  type: string;
  interviewer: string;
  scores: Map<string, number>;
  feedback: string;
  actionItems: string[];
}

class MockInterviewTracker {
  private sessions: MockSession[] = [];

  addSession(session: MockSession): void {
    this.sessions.push(session);
  }

  getProgress(): {
    totalSessions: number;
    byType: Map<string, number>;
    averageScores: Map<string, number>;
    trend: 'improving' | 'stable' | 'declining';
  } {
    const byType = new Map<string, number>();
    const scoresByCategory = new Map<string, number[]>();

    this.sessions.forEach(s => {
      byType.set(s.type, (byType.get(s.type) || 0) + 1);
      s.scores.forEach((score, category) => {
        if (!scoresByCategory.has(category)) {
          scoresByCategory.set(category, []);
        }
        scoresByCategory.get(category)!.push(score);
      });
    });

    const averageScores = new Map<string, number>();
    scoresByCategory.forEach((scores, category) => {
      averageScores.set(category, scores.reduce((a, b) => a + b, 0) / scores.length);
    });

    // Calculate trend from last 3 sessions
    let trend: 'improving' | 'stable' | 'declining' = 'stable';
    if (this.sessions.length >= 3) {
      const recent = this.sessions.slice(-3);
      const avgRecent = this.calculateOverallAverage(recent);
      const older = this.sessions.slice(-6, -3);
      if (older.length > 0) {
        const avgOlder = this.calculateOverallAverage(older);
        if (avgRecent > avgOlder + 0.3) trend = 'improving';
        else if (avgRecent < avgOlder - 0.3) trend = 'declining';
      }
    }

    return { totalSessions: this.sessions.length, byType, averageScores, trend };
  }

  private calculateOverallAverage(sessions: MockSession[]): number {
    let total = 0;
    let count = 0;
    sessions.forEach(s => {
      s.scores.forEach(score => {
        total += score;
        count++;
      });
    });
    return count > 0 ? total / count : 0;
  }

  getActionItems(): string[] {
    const items: string[] = [];
    this.sessions.slice(-3).forEach(s => {
      items.push(...s.actionItems);
    });
    return [...new Set(items)];
  }
}

// ============================================
// 5. Interview Prep Schedule
// ============================================

interface PrepSchedule {
  week: number;
  focus: string;
  activities: string[];
  mockSessions: number;
}

const PREP_SCHEDULE: PrepSchedule[] = [
  {
    week: 1,
    focus: 'Foundation',
    activities: ['Review fundamentals', 'Set up practice environment', 'Find mock partners'],
    mockSessions: 1,
  },
  {
    week: 2,
    focus: 'Technical Basics',
    activities: ['Practice coding problems', 'Review testing concepts', 'Prepare STAR stories'],
    mockSessions: 2,
  },
  {
    week: 3,
    focus: 'Deep Practice',
    activities: ['System design practice', 'Behavioral prep', 'Timed coding'],
    mockSessions: 3,
  },
  {
    week: 4,
    focus: 'Simulation',
    activities: ['Full mock interviews', 'Company research', 'Final review'],
    mockSessions: 3,
  },
];

// ============================================
// 6. Example Usage
// ============================================

function exampleMockIntro(): void {
  console.log('='.repeat(60));
  console.log('🎯 MOCK INTERVIEW INTRODUCTION');
  console.log('='.repeat(60));

  // 1. Interview rounds
  console.log('\n1️⃣ Interview Round Types:\n');
  INTERVIEW_ROUNDS.forEach(r =>
    console.log(`   ${r.name} (${r.duration}): ${r.prepTime} prep`)
  );

  // 2. Mock formats
  console.log('\n2️⃣ Mock Interview Formats:\n');
  MOCK_FORMATS.forEach(f =>
    console.log(`   ${f.format}: ${f.description}`)
  );

  // 3. Feedback categories
  console.log('\n3️⃣ Feedback Categories:\n');
  FEEDBACK_TEMPLATE.forEach(f =>
    console.log(`   ${f.category}: ${f.criteria.length} criteria`)
  );

  // 4. Tracker demo
  console.log('\n4️⃣ Progress Tracking:\n');
  const tracker = new MockInterviewTracker();
  tracker.addSession({
    date: new Date(),
    type: 'Technical',
    interviewer: 'Peer',
    scores: new Map([['Communication', 4], ['Technical', 3]]),
    feedback: 'Good problem solving, work on edge cases',
    actionItems: ['Practice edge cases', 'Think aloud more'],
  });

  const progress = tracker.getProgress();
  console.log(`   Sessions: ${progress.totalSessions}`);
  console.log(`   Trend: ${progress.trend}`);

  // 5. Prep schedule
  console.log('\n5️⃣ 4-Week Prep Schedule:\n');
  PREP_SCHEDULE.forEach(w =>
    console.log(`   Week ${w.week}: ${w.focus} (${w.mockSessions} mocks)`)
  );
}

// Run example
exampleMockIntro();

/**
 * EXERCISE:
 * 1. Schedule your first mock interview
 * 2. Find a practice partner
 * 3. Set up feedback tracking
 * 4. Create 4-week prep plan
 * 5. Record yourself answering questions
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How many mock interviews should I do?
 * A1: Aim for 5-10 before real interviews.
 *     Quality matters more than quantity.
 *     Focus on different round types.
 *
 * Q2: What if I can't find a practice partner?
 * A2: Use platforms like Pramp (free peer matching),
 *     record yourself, or use AI tools. Even
 *     solo practice is better than none.
 */

/**
 * LEARNING:
 * - Mock interviews build confidence
 * - Practice all round types
 * - Track progress and iterate
 * - Get feedback and act on it
 *
 * ONE LINER:
 * "The interview you practice for is the interview you pass."
 */

export { MockInterviewTracker, INTERVIEW_ROUNDS, MOCK_FORMATS, PREP_SCHEDULE };
