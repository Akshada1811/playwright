/**
 * Lab 1166: Game Days - Chaos Engineering Events
 *
 * CONCEPT:
 * Game Days are scheduled events where teams deliberately inject failures
 * into systems to test resilience and practice incident response. They're
 * like fire drills for your infrastructure.
 *
 * BULLET POINTS:
 * - Planning and preparation
 * - Scenario design
 * - Team coordination
 * - Execution and observation
 * - Post-mortem and learning
 *
 * EXAMPLES:
 * - Game Day planning template
 * - Scenario library
 * - Runbook templates
 */

// ============================================
// 1. Game Day Planning
// ============================================

interface GameDayPlan {
  id: string;
  name: string;
  date: Date;
  duration: number; // hours
  objectives: string[];
  participants: Participant[];
  scenarios: GameDayScenario[];
  rollbackPlan: string;
  communicationPlan: CommunicationPlan;
}

interface Participant {
  name: string;
  role: 'facilitator' | 'observer' | 'responder' | 'stakeholder';
  team: string;
  contact: string;
}

interface GameDayScenario {
  id: string;
  name: string;
  description: string;
  hypothesis: string;
  injectionMethod: string;
  expectedBehavior: string;
  successCriteria: string[];
  rollback: string;
  duration: number; // minutes
}

interface CommunicationPlan {
  announcementChannel: string;
  incidentChannel: string;
  escalationPath: string[];
  statusUpdateFrequency: number; // minutes
}

// ============================================
// 2. Game Day Scenario Library
// ============================================

const GAME_DAY_SCENARIOS: GameDayScenario[] = [
  {
    id: 'GD-001',
    name: 'Primary Database Failure',
    description: 'Simulate primary database becoming unavailable',
    hypothesis: 'Application fails over to replica within 60 seconds',
    injectionMethod: 'Block network traffic to primary DB',
    expectedBehavior: 'Automatic failover, brief read-only period, then full recovery',
    successCriteria: [
      'Failover completes within 60 seconds',
      'No data loss',
      'Error rate stays below 1%',
      'Alerts fire within 30 seconds',
    ],
    rollback: 'Restore network connectivity to primary',
    duration: 30,
  },
  {
    id: 'GD-002',
    name: 'Region Outage',
    description: 'Simulate entire AWS region becoming unavailable',
    hypothesis: 'Traffic routes to secondary region within 5 minutes',
    injectionMethod: 'Update DNS to remove primary region',
    expectedBehavior: 'DNS failover, users routed to secondary region',
    successCriteria: [
      'DNS propagation within 5 minutes',
      'Secondary region handles full load',
      'Data consistency maintained',
      'Customer impact minimized',
    ],
    rollback: 'Restore DNS to include primary region',
    duration: 60,
  },
  {
    id: 'GD-003',
    name: 'Cache Stampede',
    description: 'Simulate cache cluster failure causing thundering herd',
    hypothesis: 'Circuit breakers prevent database overload',
    injectionMethod: 'Flush all cache keys simultaneously',
    expectedBehavior: 'Gradual cache rebuild, database protected by circuit breakers',
    successCriteria: [
      'Database CPU stays below 80%',
      'Response times degrade gracefully',
      'No cascading failures',
      'Cache rebuilds within 10 minutes',
    ],
    rollback: 'Pre-warm cache from backup',
    duration: 45,
  },
  {
    id: 'GD-004',
    name: 'Third-Party API Outage',
    description: 'Simulate payment provider becoming unavailable',
    hypothesis: 'Graceful degradation with queued transactions',
    injectionMethod: 'Block outbound traffic to payment API',
    expectedBehavior: 'Transactions queued, users notified, retry on recovery',
    successCriteria: [
      'User sees clear error message',
      'Transactions queued for retry',
      'No duplicate charges',
      'Recovery processes queued transactions',
    ],
    rollback: 'Restore network connectivity',
    duration: 30,
  },
];

// ============================================
// 3. Game Day Runner
// ============================================

interface GameDayResult {
  scenarioId: string;
  startTime: Date;
  endTime: Date;
  hypothesisConfirmed: boolean;
  successCriteriaMet: string[];
  successCriteriaFailed: string[];
  observations: string[];
  actionItems: string[];
}

class GameDayRunner {
  private plan: GameDayPlan;
  private results: GameDayResult[] = [];
  private currentScenario: GameDayScenario | null = null;

  constructor(plan: GameDayPlan) {
    this.plan = plan;
  }

  // Start the game day
  async start(): Promise<void> {
    console.log('='.repeat(50));
    console.log(`🎮 GAME DAY: ${this.plan.name}`);
    console.log('='.repeat(50));
    console.log(`📅 Date: ${this.plan.date.toISOString()}`);
    console.log(`⏱️ Duration: ${this.plan.duration} hours`);
    console.log(`👥 Participants: ${this.plan.participants.length}`);

    // Announce start
    await this.announce('Game Day starting! All hands on deck.');

    // Run each scenario
    for (const scenario of this.plan.scenarios) {
      await this.runScenario(scenario);
    }

    // Generate report
    this.generateReport();
  }

  // Run a single scenario
  private async runScenario(scenario: GameDayScenario): Promise<void> {
    this.currentScenario = scenario;

    console.log(`\n🎯 Scenario: ${scenario.name}`);
    console.log(`   Hypothesis: ${scenario.hypothesis}`);

    const result: GameDayResult = {
      scenarioId: scenario.id,
      startTime: new Date(),
      endTime: new Date(),
      hypothesisConfirmed: false,
      successCriteriaMet: [],
      successCriteriaFailed: [],
      observations: [],
      actionItems: [],
    };

    // Announce scenario start
    await this.announce(`Starting scenario: ${scenario.name}`);

    // Inject failure
    console.log(`💥 Injecting: ${scenario.injectionMethod}`);

    // Wait for scenario duration (simulated)
    console.log(`⏳ Running for ${scenario.duration} minutes...`);

    // Evaluate success criteria
    for (const criteria of scenario.successCriteria) {
      // In real implementation, check actual metrics
      const met = Math.random() > 0.3; // Simulated
      if (met) {
        result.successCriteriaMet.push(criteria);
        console.log(`   ✅ ${criteria}`);
      } else {
        result.successCriteriaFailed.push(criteria);
        console.log(`   ❌ ${criteria}`);
      }
    }

    // Rollback
    console.log(`🔄 Rolling back: ${scenario.rollback}`);

    // Determine if hypothesis confirmed
    result.hypothesisConfirmed = result.successCriteriaFailed.length === 0;
    result.endTime = new Date();

    this.results.push(result);

    // Announce result
    const status = result.hypothesisConfirmed ? '✅ PASSED' : '❌ FAILED';
    await this.announce(`Scenario ${scenario.name}: ${status}`);
  }

  // Send announcement
  private async announce(message: string): Promise<void> {
    console.log(`📢 [${this.plan.communicationPlan.announcementChannel}] ${message}`);
  }

  // Generate final report
  private generateReport(): void {
    console.log('\n' + '='.repeat(50));
    console.log('📊 GAME DAY REPORT');
    console.log('='.repeat(50));

    const passed = this.results.filter(r => r.hypothesisConfirmed).length;
    const failed = this.results.filter(r => !r.hypothesisConfirmed).length;

    console.log(`\n📈 Results: ${passed} passed, ${failed} failed`);

    console.log('\n🔍 Findings:');
    this.results.forEach(r => {
      const scenario = this.plan.scenarios.find(s => s.id === r.scenarioId);
      console.log(`   ${scenario?.name}: ${r.hypothesisConfirmed ? '✅' : '❌'}`);
      r.successCriteriaFailed.forEach(c => console.log(`      - Failed: ${c}`));
    });

    console.log('\n📝 Action Items:');
    console.log('   1. Review failed scenarios and create tickets');
    console.log('   2. Update runbooks based on observations');
    console.log('   3. Schedule follow-up game day');
  }
}

// ============================================
// 4. Game Day Template
// ============================================

const GAME_DAY_TEMPLATE: GameDayPlan = {
  id: 'GD-2024-Q1',
  name: 'Q1 Resilience Game Day',
  date: new Date('2024-03-15T09:00:00'),
  duration: 4,
  objectives: [
    'Validate database failover procedures',
    'Test incident response processes',
    'Identify gaps in monitoring',
    'Practice team coordination',
  ],
  participants: [
    { name: 'Alice', role: 'facilitator', team: 'SRE', contact: 'alice@company.com' },
    { name: 'Bob', role: 'responder', team: 'Backend', contact: 'bob@company.com' },
    { name: 'Carol', role: 'observer', team: 'QA', contact: 'carol@company.com' },
  ],
  scenarios: GAME_DAY_SCENARIOS.slice(0, 2),
  rollbackPlan: 'All scenarios have individual rollback procedures. Emergency stop: contact facilitator.',
  communicationPlan: {
    announcementChannel: '#game-day',
    incidentChannel: '#incidents',
    escalationPath: ['On-call SRE', 'Engineering Manager', 'VP Engineering'],
    statusUpdateFrequency: 15,
  },
};

// ============================================
// 5. Example Usage
// ============================================

function exampleGameDay(): void {
  console.log('='.repeat(50));
  console.log('🎮 GAME DAY PLANNING');
  console.log('='.repeat(50));

  // Scenario library
  console.log('\n1️⃣ Scenario Library:\n');
  GAME_DAY_SCENARIOS.slice(0, 3).forEach(s => {
    console.log(`   ${s.id}: ${s.name}`);
    console.log(`      Duration: ${s.duration} min`);
  });

  // Planning checklist
  console.log('\n2️⃣ Planning Checklist:\n');
  console.log('   [ ] Define objectives');
  console.log('   [ ] Select scenarios');
  console.log('   [ ] Identify participants');
  console.log('   [ ] Prepare rollback procedures');
  console.log('   [ ] Set up communication channels');
  console.log('   [ ] Notify stakeholders');

  // Best practices
  console.log('\n3️⃣ Best Practices:\n');
  console.log('   • Start with low-risk scenarios');
  console.log('   • Have rollback ready before injection');
  console.log('   • Communicate clearly and frequently');
  console.log('   • Document everything');
  console.log('   • Follow up on action items');
}

// Run example
exampleGameDay();

/**
 * EXERCISE:
 * 1. Plan a Game Day for your team
 * 2. Select 2-3 scenarios from the library
 * 3. Define success criteria for each
 * 4. Prepare rollback procedures
 * 5. Run the Game Day and document findings
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How often should you run Game Days?
 * A1: Quarterly is common. More frequently for critical systems
 *     or after major changes.
 *
 * Q2: Should Game Days run in production?
 * A2: Ideally yes, but start in staging. Production Game Days
 *     require careful planning and stakeholder buy-in.
 */

/**
 * LEARNING:
 * - Game Days build team confidence and skills
 * - Planning is as important as execution
 * - Document findings and follow up on action items
 * - Start small and expand scope over time
 *
 * ONE LINER:
 * "Game Days: Practice failing so you're ready when it's real."
 */

export { GameDayRunner, GAME_DAY_SCENARIOS, GAME_DAY_TEMPLATE };
