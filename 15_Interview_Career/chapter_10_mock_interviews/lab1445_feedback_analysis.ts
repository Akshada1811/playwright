/**
 * Lab 1445: Analyzing Interview Feedback
 *
 * CONCEPT:
 * Feedback is gold - it tells you exactly what to improve. Learning to
 * collect, analyze, and act on interview feedback accelerates your
 * improvement and increases your success rate.
 *
 * BULLET POINTS:
 * - Collecting feedback
 * - Categorizing feedback
 * - Identifying patterns
 * - Prioritizing improvements
 * - Tracking progress
 *
 * EXAMPLES:
 * - Feedback collection templates
 * - Analysis frameworks
 * - Progress tracking
 */

// ============================================
// 1. Feedback Categories
// ============================================

interface FeedbackCategory {
  category: string;
  subcategories: string[];
  examples: string[];
  improvementActions: string[];
}

const FEEDBACK_CATEGORIES: FeedbackCategory[] = [
  {
    category: 'Technical Skills',
    subcategories: ['Coding', 'System Design', 'Testing Knowledge', 'Tools'],
    examples: [
      'Struggled with algorithm complexity',
      'Good testing knowledge but weak on design patterns',
      'Needs more practice with TypeScript',
    ],
    improvementActions: [
      'Practice coding problems daily',
      'Study design patterns',
      'Build projects with the technology',
    ],
  },
  {
    category: 'Communication',
    subcategories: ['Clarity', 'Thinking Aloud', 'Asking Questions', 'Listening'],
    examples: [
      'Didn\'t explain thought process',
      'Jumped to coding without clarifying',
      'Good at explaining complex concepts',
    ],
    improvementActions: [
      'Practice explaining while coding',
      'Prepare clarifying questions',
      'Record yourself and review',
    ],
  },
  {
    category: 'Problem Solving',
    subcategories: ['Approach', 'Edge Cases', 'Optimization', 'Debugging'],
    examples: [
      'Good initial approach but missed edge cases',
      'Struggled to optimize solution',
      'Excellent debugging skills',
    ],
    improvementActions: [
      'Create edge case checklist',
      'Study optimization techniques',
      'Practice debugging exercises',
    ],
  },
  {
    category: 'Behavioral',
    subcategories: ['STAR Format', 'Specificity', 'Self-Awareness', 'Enthusiasm'],
    examples: [
      'Stories were too vague',
      'Good use of STAR method',
      'Showed genuine enthusiasm',
    ],
    improvementActions: [
      'Prepare more specific stories',
      'Practice STAR format',
      'Research company more thoroughly',
    ],
  },
  {
    category: 'Culture Fit',
    subcategories: ['Values Alignment', 'Team Collaboration', 'Growth Mindset'],
    examples: [
      'Great team player attitude',
      'Seemed inflexible about processes',
      'Showed strong learning orientation',
    ],
    improvementActions: [
      'Research company values',
      'Prepare examples of adaptability',
      'Show curiosity and openness',
    ],
  },
];

// ============================================
// 2. Feedback Collection Template
// ============================================

interface FeedbackEntry {
  date: Date;
  company: string;
  roundType: string;
  interviewer?: string;
  overallRating: number;
  strengths: string[];
  improvements: string[];
  specificFeedback: string;
  actionItems: string[];
}

class FeedbackCollector {
  private entries: FeedbackEntry[] = [];

  addEntry(entry: FeedbackEntry): void {
    this.entries.push(entry);
  }

  getPatterns(): {
    commonStrengths: Map<string, number>;
    commonImprovements: Map<string, number>;
    trendByRound: Map<string, number[]>;
  } {
    const commonStrengths = new Map<string, number>();
    const commonImprovements = new Map<string, number>();
    const trendByRound = new Map<string, number[]>();

    this.entries.forEach(entry => {
      // Count strengths
      entry.strengths.forEach(s => {
        commonStrengths.set(s, (commonStrengths.get(s) || 0) + 1);
      });

      // Count improvements
      entry.improvements.forEach(i => {
        commonImprovements.set(i, (commonImprovements.get(i) || 0) + 1);
      });

      // Track by round type
      if (!trendByRound.has(entry.roundType)) {
        trendByRound.set(entry.roundType, []);
      }
      trendByRound.get(entry.roundType)!.push(entry.overallRating);
    });

    return { commonStrengths, commonImprovements, trendByRound };
  }

  getTopImprovementAreas(limit: number = 3): string[] {
    const patterns = this.getPatterns();
    return [...patterns.commonImprovements.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([area]) => area);
  }

  generateReport(): string {
    const patterns = this.getPatterns();
    const lines: string[] = [];

    lines.push('# Interview Feedback Analysis\n');
    lines.push(`**Total Interviews:** ${this.entries.length}\n`);

    lines.push('## Top Strengths\n');
    [...patterns.commonStrengths.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .forEach(([strength, count]) => {
        lines.push(`- ${strength} (${count}x)`);
      });

    lines.push('\n## Areas to Improve\n');
    [...patterns.commonImprovements.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .forEach(([area, count]) => {
        lines.push(`- ${area} (${count}x)`);
      });

    return lines.join('\n');
  }
}

// ============================================
// 3. Feedback Analysis Framework
// ============================================

interface AnalysisStep {
  step: number;
  name: string;
  questions: string[];
  output: string;
}

const ANALYSIS_FRAMEWORK: AnalysisStep[] = [
  {
    step: 1,
    name: 'Collect',
    questions: [
      'What specific feedback did I receive?',
      'What was the interviewer\'s tone?',
      'What questions did I struggle with?',
    ],
    output: 'Raw feedback notes',
  },
  {
    step: 2,
    name: 'Categorize',
    questions: [
      'Is this technical or soft skill feedback?',
      'Which category does it fall into?',
      'Is this a pattern or one-off?',
    ],
    output: 'Categorized feedback list',
  },
  {
    step: 3,
    name: 'Prioritize',
    questions: [
      'Which areas appear most frequently?',
      'Which have the highest impact?',
      'Which are easiest to improve?',
    ],
    output: 'Prioritized improvement list',
  },
  {
    step: 4,
    name: 'Action Plan',
    questions: [
      'What specific actions will address this?',
      'How will I measure improvement?',
      'What\'s my timeline?',
    ],
    output: 'Concrete action items',
  },
];

// ============================================
// 4. Self-Assessment Questions
// ============================================

interface SelfAssessment {
  roundType: string;
  questions: string[];
}

const SELF_ASSESSMENT: SelfAssessment[] = [
  {
    roundType: 'Technical',
    questions: [
      'Did I understand the problem before coding?',
      'Did I consider edge cases?',
      'Did I explain my thought process?',
      'Did I test my solution?',
      'Could I have optimized further?',
    ],
  },
  {
    roundType: 'Behavioral',
    questions: [
      'Did I use STAR format?',
      'Were my examples specific?',
      'Did I quantify results?',
      'Did I show self-awareness?',
      'Did I connect to the role?',
    ],
  },
  {
    roundType: 'System Design',
    questions: [
      'Did I clarify requirements?',
      'Did I draw diagrams?',
      'Did I discuss trade-offs?',
      'Did I consider scale?',
      'Did I manage time well?',
    ],
  },
];

// ============================================
// 5. Example Usage
// ============================================

function exampleFeedbackAnalysis(): void {
  console.log('='.repeat(60));
  console.log('📊 INTERVIEW FEEDBACK ANALYSIS');
  console.log('='.repeat(60));

  // 1. Feedback categories
  console.log('\n1️⃣ Feedback Categories:\n');
  FEEDBACK_CATEGORIES.forEach(c =>
    console.log(`   ${c.category}: ${c.subcategories.slice(0, 3).join(', ')}`)
  );

  // 2. Analysis framework
  console.log('\n2️⃣ Analysis Framework:\n');
  ANALYSIS_FRAMEWORK.forEach(s =>
    console.log(`   ${s.step}. ${s.name}: ${s.output}`)
  );

  // 3. Feedback collection demo
  console.log('\n3️⃣ Feedback Collection:\n');
  const collector = new FeedbackCollector();
  collector.addEntry({
    date: new Date(),
    company: 'Tech Corp',
    roundType: 'Technical',
    overallRating: 3,
    strengths: ['Good problem solving', 'Clear communication'],
    improvements: ['Edge cases', 'Time management'],
    specificFeedback: 'Solid approach but missed some edge cases',
    actionItems: ['Practice edge case identification'],
  });
  collector.addEntry({
    date: new Date(),
    company: 'StartupXYZ',
    roundType: 'Technical',
    overallRating: 4,
    strengths: ['Good problem solving', 'Testing mindset'],
    improvements: ['Edge cases', 'Optimization'],
    specificFeedback: 'Great testing approach, could optimize more',
    actionItems: ['Study optimization techniques'],
  });

  const topAreas = collector.getTopImprovementAreas();
  console.log(`   Top improvement areas: ${topAreas.join(', ')}`);

  // 4. Self-assessment
  console.log('\n4️⃣ Self-Assessment Questions:\n');
  SELF_ASSESSMENT[0].questions.slice(0, 3).forEach(q =>
    console.log(`   • ${q}`)
  );

  // 5. Generate report
  console.log('\n5️⃣ Sample Report:\n');
  const report = collector.generateReport();
  console.log(report.split('\n').slice(0, 8).map(l => `   ${l}`).join('\n'));
}

// Run example
exampleFeedbackAnalysis();

/**
 * EXERCISE:
 * 1. Create feedback template
 * 2. Collect feedback from mock interviews
 * 3. Identify your top 3 improvement areas
 * 4. Create action plan for each
 * 5. Track progress over time
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What if I don't get feedback?
 * A1: Ask for it directly. If rejected, do
 *     self-assessment immediately after. Note
 *     what felt difficult or uncertain.
 *
 * Q2: How do I handle negative feedback?
 * A2: View it as a gift - it shows you exactly
 *     what to improve. Don't take it personally.
 *     Focus on actionable improvements.
 */

/**
 * LEARNING:
 * - Collect feedback systematically
 * - Look for patterns across interviews
 * - Prioritize high-impact improvements
 * - Track progress over time
 *
 * ONE LINER:
 * "Feedback is the breakfast of champions."
 */

export { FeedbackCollector, FEEDBACK_CATEGORIES, ANALYSIS_FRAMEWORK, SELF_ASSESSMENT };
