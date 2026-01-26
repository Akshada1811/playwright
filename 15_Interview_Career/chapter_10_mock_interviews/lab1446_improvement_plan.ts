/**
 * Lab 1446: Creating Your Improvement Plan
 *
 * CONCEPT:
 * An improvement plan turns feedback into action. It's a structured
 * approach to addressing weaknesses, building on strengths, and
 * systematically improving your interview performance.
 *
 * BULLET POINTS:
 * - Setting SMART goals
 * - Creating action items
 * - Scheduling practice
 * - Measuring progress
 * - Adjusting the plan
 *
 * EXAMPLES:
 * - Improvement plan templates
 * - Weekly schedules
 * - Progress tracking
 */

// ============================================
// 1. SMART Goals Framework
// ============================================

interface SMARTGoal {
  component: string;
  description: string;
  example: string;
  questions: string[];
}

const SMART_FRAMEWORK: SMARTGoal[] = [
  {
    component: 'Specific',
    description: 'Clear and well-defined',
    example: 'Improve algorithm problem-solving',
    questions: ['What exactly do I want to achieve?', 'Why is this important?'],
  },
  {
    component: 'Measurable',
    description: 'Quantifiable progress',
    example: 'Solve 50 LeetCode problems',
    questions: ['How will I know when I\'ve achieved it?', 'What metrics will I track?'],
  },
  {
    component: 'Achievable',
    description: 'Realistic and attainable',
    example: '2 problems per day is doable',
    questions: ['Is this realistic given my constraints?', 'Do I have the resources?'],
  },
  {
    component: 'Relevant',
    description: 'Aligned with your goals',
    example: 'Algorithms are tested in SDET interviews',
    questions: ['Does this help me get the job?', 'Is this a priority?'],
  },
  {
    component: 'Time-bound',
    description: 'Has a deadline',
    example: 'Complete in 4 weeks',
    questions: ['When will I achieve this?', 'What are the milestones?'],
  },
];

// ============================================
// 2. Improvement Areas and Actions
// ============================================

interface ImprovementArea {
  area: string;
  actions: {
    action: string;
    timePerWeek: string;
    resources: string[];
  }[];
  milestones: string[];
}

const IMPROVEMENT_AREAS: ImprovementArea[] = [
  {
    area: 'Coding Skills',
    actions: [
      {
        action: 'Solve LeetCode problems',
        timePerWeek: '5-7 hours',
        resources: ['LeetCode', 'NeetCode', 'AlgoExpert'],
      },
      {
        action: 'Practice timed coding',
        timePerWeek: '2-3 hours',
        resources: ['Pramp', 'Interviewing.io'],
      },
    ],
    milestones: ['50 easy problems', '30 medium problems', '10 hard problems'],
  },
  {
    area: 'System Design',
    actions: [
      {
        action: 'Study design patterns',
        timePerWeek: '3-4 hours',
        resources: ['System Design Primer', 'Designing Data-Intensive Apps'],
      },
      {
        action: 'Practice design problems',
        timePerWeek: '2-3 hours',
        resources: ['Exponent', 'Mock interviews'],
      },
    ],
    milestones: ['5 common patterns', '10 practice designs', '3 mock sessions'],
  },
  {
    area: 'Behavioral',
    actions: [
      {
        action: 'Prepare STAR stories',
        timePerWeek: '2-3 hours',
        resources: ['Story bank template', 'Recording yourself'],
      },
      {
        action: 'Practice with partner',
        timePerWeek: '1-2 hours',
        resources: ['Peer practice', 'Mock interviews'],
      },
    ],
    milestones: ['7 polished stories', '5 mock sessions', 'Confident delivery'],
  },
  {
    area: 'Communication',
    actions: [
      {
        action: 'Practice thinking aloud',
        timePerWeek: '2-3 hours',
        resources: ['Record yourself', 'Rubber duck debugging'],
      },
      {
        action: 'Get feedback on clarity',
        timePerWeek: '1-2 hours',
        resources: ['Peer feedback', 'Mock interviews'],
      },
    ],
    milestones: ['Natural thinking aloud', 'Clear explanations', 'Good pacing'],
  },
];

// ============================================
// 3. Weekly Schedule Template
// ============================================

interface WeeklySchedule {
  day: string;
  activities: { time: string; activity: string; duration: string }[];
}

const SAMPLE_SCHEDULE: WeeklySchedule[] = [
  {
    day: 'Monday',
    activities: [
      { time: 'Morning', activity: 'LeetCode (2 problems)', duration: '1 hour' },
      { time: 'Evening', activity: 'System design study', duration: '1 hour' },
    ],
  },
  {
    day: 'Tuesday',
    activities: [
      { time: 'Morning', activity: 'LeetCode (2 problems)', duration: '1 hour' },
      { time: 'Evening', activity: 'Behavioral story prep', duration: '1 hour' },
    ],
  },
  {
    day: 'Wednesday',
    activities: [
      { time: 'Morning', activity: 'LeetCode (2 problems)', duration: '1 hour' },
      { time: 'Evening', activity: 'Mock interview', duration: '1.5 hours' },
    ],
  },
  {
    day: 'Thursday',
    activities: [
      { time: 'Morning', activity: 'LeetCode (2 problems)', duration: '1 hour' },
      { time: 'Evening', activity: 'System design practice', duration: '1 hour' },
    ],
  },
  {
    day: 'Friday',
    activities: [
      { time: 'Morning', activity: 'LeetCode (2 problems)', duration: '1 hour' },
      { time: 'Evening', activity: 'Review and reflect', duration: '30 min' },
    ],
  },
  {
    day: 'Weekend',
    activities: [
      { time: 'Saturday', activity: 'Full mock interview', duration: '2 hours' },
      { time: 'Sunday', activity: 'Rest and light review', duration: '1 hour' },
    ],
  },
];

// ============================================
// 4. Progress Tracker
// ============================================

interface ProgressEntry {
  date: Date;
  area: string;
  activity: string;
  duration: number;
  notes: string;
  rating: number;
}

class ImprovementTracker {
  private entries: ProgressEntry[] = [];
  private goals: Map<string, { target: number; current: number }> = new Map();

  setGoal(area: string, target: number): void {
    this.goals.set(area, { target, current: 0 });
  }

  logProgress(entry: ProgressEntry): void {
    this.entries.push(entry);
    const goal = this.goals.get(entry.area);
    if (goal) {
      goal.current += 1;
    }
  }

  getWeeklyStats(): {
    totalHours: number;
    byArea: Map<string, number>;
    averageRating: number;
  } {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const weekEntries = this.entries.filter(e => e.date >= weekAgo);
    const byArea = new Map<string, number>();

    let totalHours = 0;
    let totalRating = 0;

    weekEntries.forEach(e => {
      totalHours += e.duration;
      totalRating += e.rating;
      byArea.set(e.area, (byArea.get(e.area) || 0) + e.duration);
    });

    return {
      totalHours,
      byArea,
      averageRating: weekEntries.length > 0 ? totalRating / weekEntries.length : 0,
    };
  }

  getGoalProgress(): Map<string, { target: number; current: number; percent: number }> {
    const progress = new Map<string, { target: number; current: number; percent: number }>();
    this.goals.forEach((goal, area) => {
      progress.set(area, {
        ...goal,
        percent: Math.round((goal.current / goal.target) * 100),
      });
    });
    return progress;
  }
}

// ============================================
// 5. Plan Generator
// ============================================

class ImprovementPlanGenerator {
  generate(weakAreas: string[], weeksAvailable: number): {
    goals: { area: string; goal: string }[];
    weeklyHours: number;
    schedule: string;
  } {
    const goals = weakAreas.map(area => {
      const improvement = IMPROVEMENT_AREAS.find(i => i.area === area);
      return {
        area,
        goal: improvement ? improvement.milestones[0] : `Improve ${area}`,
      };
    });

    const weeklyHours = weakAreas.length * 5; // ~5 hours per area

    return {
      goals,
      weeklyHours,
      schedule: `${weeksAvailable} weeks, ${weeklyHours} hours/week`,
    };
  }
}

// ============================================
// 6. Example Usage
// ============================================

function exampleImprovementPlan(): void {
  console.log('='.repeat(60));
  console.log('📈 IMPROVEMENT PLAN');
  console.log('='.repeat(60));

  // 1. SMART framework
  console.log('\n1️⃣ SMART Goals Framework:\n');
  SMART_FRAMEWORK.forEach(s =>
    console.log(`   ${s.component}: ${s.description}`)
  );

  // 2. Improvement areas
  console.log('\n2️⃣ Improvement Areas:\n');
  IMPROVEMENT_AREAS.forEach(a =>
    console.log(`   ${a.area}: ${a.actions.length} actions, ${a.milestones.length} milestones`)
  );

  // 3. Sample schedule
  console.log('\n3️⃣ Sample Weekly Schedule:\n');
  SAMPLE_SCHEDULE.slice(0, 3).forEach(d =>
    console.log(`   ${d.day}: ${d.activities.map(a => a.activity).join(', ')}`)
  );

  // 4. Progress tracking
  console.log('\n4️⃣ Progress Tracking:\n');
  const tracker = new ImprovementTracker();
  tracker.setGoal('Coding Skills', 50);
  tracker.logProgress({
    date: new Date(),
    area: 'Coding Skills',
    activity: 'LeetCode',
    duration: 1,
    notes: 'Solved 2 medium problems',
    rating: 4,
  });

  const progress = tracker.getGoalProgress();
  progress.forEach((p, area) => {
    console.log(`   ${area}: ${p.current}/${p.target} (${p.percent}%)`);
  });

  // 5. Generate plan
  console.log('\n5️⃣ Generated Plan:\n');
  const generator = new ImprovementPlanGenerator();
  const plan = generator.generate(['Coding Skills', 'System Design'], 4);
  console.log(`   Goals: ${plan.goals.length}`);
  console.log(`   Schedule: ${plan.schedule}`);
}

// Run example
exampleImprovementPlan();

/**
 * EXERCISE:
 * 1. Identify your top 3 weak areas
 * 2. Set SMART goals for each
 * 3. Create weekly schedule
 * 4. Track progress daily
 * 5. Review and adjust weekly
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How much time should I dedicate?
 * A1: 10-15 hours/week is a good target for
 *     active job seekers. Adjust based on your
 *     timeline and current skill level.
 *
 * Q2: How do I stay motivated?
 * A2: Track progress visibly, celebrate small
 *     wins, find an accountability partner,
 *     and remember your end goal.
 */

/**
 * LEARNING:
 * - Set SMART goals
 * - Create consistent schedule
 * - Track progress
 * - Adjust based on results
 *
 * ONE LINER:
 * "A goal without a plan is just a wish."
 */

export { ImprovementTracker, ImprovementPlanGenerator, SMART_FRAMEWORK, IMPROVEMENT_AREAS };
