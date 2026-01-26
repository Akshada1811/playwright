/**
 * Lab 1330: Complete AI Test Planning Agent
 *
 * CONCEPT:
 * A complete test planning agent integrates all planning
 * components: requirement analysis, strategy generation,
 * coverage planning, risk assessment, resource allocation,
 * timeline estimation, and reporting.
 *
 * BULLET POINTS:
 * - End-to-end test planning
 * - Component orchestration
 * - Iterative refinement
 * - Stakeholder collaboration
 * - Continuous improvement
 *
 * EXAMPLES:
 * - Generate complete test plan
 * - Refine based on feedback
 * - Track plan execution
 */

// ============================================
// 1. Planning Agent Types
// ============================================

interface TestPlanningRequest {
  projectName: string;
  projectType: 'web' | 'mobile' | 'api' | 'desktop';
  requirements: RequirementInput[];
  constraints: PlanningConstraints;
  preferences: PlanningPreferences;
}

interface RequirementInput {
  id: string;
  title: string;
  description: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  acceptanceCriteria: string[];
}

interface PlanningConstraints {
  deadline: Date;
  budget: 'low' | 'medium' | 'high';
  teamSize: number;
  teamSkills: string[];
  existingAutomation: boolean;
}

interface PlanningPreferences {
  automationFocus: boolean;
  riskTolerance: 'low' | 'medium' | 'high';
  reportingFrequency: 'daily' | 'weekly' | 'milestone';
  toolPreferences: string[];
}

interface ComprehensiveTestPlan {
  id: string;
  projectName: string;
  version: string;
  createdAt: Date;
  status: 'draft' | 'review' | 'approved' | 'active';

  // Core sections
  overview: PlanOverview;
  strategy: TestStrategy;
  coverage: CoveragePlan;
  risks: RiskAssessment;
  resources: ResourcePlan;
  timeline: TestTimeline;

  // Outputs
  testCases: PlannedTestCase[];
  milestones: PlanMilestone[];
  metrics: PlanMetrics;

  // Metadata
  approvals: Approval[];
  revisions: Revision[];
}

interface PlanOverview {
  objective: string;
  scope: string;
  approach: string;
  assumptions: string[];
  constraints: string[];
  outOfScope: string[];
}

interface TestStrategy {
  testLevels: TestLevel[];
  testTypes: string[];
  automationApproach: string;
  tools: ToolSelection[];
  environments: Environment[];
}

interface TestLevel {
  name: string;
  description: string;
  coverage: number;
  automationRatio: number;
}

interface ToolSelection {
  category: string;
  tool: string;
  reason: string;
}

interface Environment {
  name: string;
  purpose: string;
  configuration: string;
}

interface CoveragePlan {
  requirementCoverage: RequirementCoverage[];
  featureCoverage: FeatureCoverage[];
  gaps: CoverageGap[];
}

interface RequirementCoverage {
  requirementId: string;
  testCount: number;
  coverageScore: number;
}

interface FeatureCoverage {
  feature: string;
  coverage: number;
}

interface CoverageGap {
  area: string;
  gap: number;
  action: string;
}

interface RiskAssessment {
  risks: Risk[];
  overallRiskLevel: 'high' | 'medium' | 'low';
  mitigationPlan: string;
}

interface Risk {
  title: string;
  probability: string;
  impact: string;
  score: number;
  mitigation: string;
}

interface ResourcePlan {
  team: TeamMember[];
  totalEffort: number;
  allocation: ResourceAllocation[];
}

interface TeamMember {
  name: string;
  role: string;
  skills: string[];
  allocation: number;
}

interface ResourceAllocation {
  phase: string;
  resources: string[];
  effort: number;
}

interface TestTimeline {
  startDate: Date;
  endDate: Date;
  duration: number;
  phases: TimelinePhase[];
  buffers: number;
}

interface TimelinePhase {
  name: string;
  startDate: Date;
  endDate: Date;
  duration: number;
}

interface PlannedTestCase {
  id: string;
  title: string;
  type: string;
  priority: string;
  requirementId: string;
  estimatedHours: number;
  automated: boolean;
}

interface PlanMilestone {
  name: string;
  date: Date;
  deliverables: string[];
  criteria: string[];
}

interface PlanMetrics {
  targetCoverage: number;
  targetAutomation: number;
  targetPassRate: number;
  qualityGates: QualityGate[];
}

interface QualityGate {
  name: string;
  criteria: string;
  threshold: string;
}

interface Approval {
  approver: string;
  date: Date;
  status: 'approved' | 'rejected' | 'pending';
  comments: string;
}

interface Revision {
  version: string;
  date: Date;
  author: string;
  changes: string;
}

// ============================================
// 2. Planning Agent
// ============================================

class TestPlanningAgent {
  private planId: string;

  constructor() {
    this.planId = `PLAN-${Date.now()}`;
  }

  async createTestPlan(request: TestPlanningRequest): Promise<ComprehensiveTestPlan> {
    console.log(`🤖 Starting test planning for: ${request.projectName}`);

    // Step 1: Analyze requirements
    console.log('📋 Step 1: Analyzing requirements...');
    const analyzedRequirements = this.analyzeRequirements(request.requirements);

    // Step 2: Generate strategy
    console.log('🎯 Step 2: Generating test strategy...');
    const strategy = this.generateStrategy(request, analyzedRequirements);

    // Step 3: Plan coverage
    console.log('📊 Step 3: Planning test coverage...');
    const coverage = this.planCoverage(analyzedRequirements, strategy);

    // Step 4: Assess risks
    console.log('⚠️ Step 4: Assessing risks...');
    const risks = this.assessRisks(request, analyzedRequirements);

    // Step 5: Allocate resources
    console.log('👥 Step 5: Allocating resources...');
    const resources = this.allocateResources(request.constraints, coverage);

    // Step 6: Estimate timeline
    console.log('📅 Step 6: Estimating timeline...');
    const timeline = this.estimateTimeline(request.constraints, coverage, resources);

    // Step 7: Generate test cases
    console.log('📝 Step 7: Generating test cases...');
    const testCases = this.generateTestCases(analyzedRequirements, strategy);

    // Step 8: Define milestones
    console.log('🏁 Step 8: Defining milestones...');
    const milestones = this.defineMilestones(timeline);

    // Step 9: Set metrics
    console.log('📈 Step 9: Setting metrics...');
    const metrics = this.setMetrics(request.preferences, coverage);

    // Compile complete plan
    const plan: ComprehensiveTestPlan = {
      id: this.planId,
      projectName: request.projectName,
      version: '1.0',
      createdAt: new Date(),
      status: 'draft',
      overview: this.createOverview(request),
      strategy,
      coverage,
      risks,
      resources,
      timeline,
      testCases,
      milestones,
      metrics,
      approvals: [],
      revisions: [{
        version: '1.0',
        date: new Date(),
        author: 'AI Planning Agent',
        changes: 'Initial plan creation',
      }],
    };

    console.log('✅ Test plan created successfully!');
    return plan;
  }

  private analyzeRequirements(requirements: RequirementInput[]): AnalyzedRequirement[] {
    return requirements.map(req => ({
      ...req,
      complexity: this.assessComplexity(req),
      testability: this.assessTestability(req),
      suggestedTestCount: this.suggestTestCount(req),
    }));
  }

  private assessComplexity(req: RequirementInput): 'low' | 'medium' | 'high' {
    const criteriaCount = req.acceptanceCriteria.length;
    const descLength = req.description.length;

    if (criteriaCount > 5 || descLength > 500) return 'high';
    if (criteriaCount > 2 || descLength > 200) return 'medium';
    return 'low';
  }

  private assessTestability(req: RequirementInput): number {
    let score = 100;

    // Check for vague terms
    const vagueTerms = ['should', 'may', 'might', 'could', 'appropriate', 'reasonable'];
    for (const term of vagueTerms) {
      if (req.description.toLowerCase().includes(term)) {
        score -= 10;
      }
    }

    // Check for acceptance criteria
    if (req.acceptanceCriteria.length === 0) score -= 30;
    if (req.acceptanceCriteria.length < 2) score -= 15;

    return Math.max(0, score);
  }

  private suggestTestCount(req: RequirementInput): number {
    const baseCount = req.acceptanceCriteria.length * 2;
    const priorityMultiplier = req.priority === 'critical' ? 2 : req.priority === 'high' ? 1.5 : 1;
    return Math.ceil(baseCount * priorityMultiplier);
  }

  private generateStrategy(request: TestPlanningRequest, requirements: AnalyzedRequirement[]): TestStrategy {
    const testLevels: TestLevel[] = [
      { name: 'Unit', description: 'Component-level testing', coverage: 70, automationRatio: 100 },
      { name: 'Integration', description: 'Service integration testing', coverage: 20, automationRatio: 90 },
      { name: 'E2E', description: 'End-to-end user flows', coverage: 10, automationRatio: request.preferences.automationFocus ? 80 : 50 },
    ];

    const tools: ToolSelection[] = [];
    if (request.projectType === 'web') {
      tools.push({ category: 'E2E', tool: 'Playwright', reason: 'Modern, fast, cross-browser' });
    }
    tools.push({ category: 'Unit', tool: 'Jest', reason: 'Popular, good TypeScript support' });
    tools.push({ category: 'API', tool: 'Playwright API', reason: 'Integrated with E2E framework' });

    return {
      testLevels,
      testTypes: ['Functional', 'Regression', 'Smoke', 'Integration'],
      automationApproach: request.preferences.automationFocus
        ? 'Automation-first with selective manual testing'
        : 'Balanced automation and manual testing',
      tools,
      environments: [
        { name: 'Development', purpose: 'Developer testing', configuration: 'Local' },
        { name: 'Staging', purpose: 'Integration testing', configuration: 'Cloud' },
        { name: 'Pre-prod', purpose: 'Final validation', configuration: 'Production-like' },
      ],
    };
  }

  private planCoverage(requirements: AnalyzedRequirement[], strategy: TestStrategy): CoveragePlan {
    const requirementCoverage: RequirementCoverage[] = requirements.map(req => ({
      requirementId: req.id,
      testCount: req.suggestedTestCount,
      coverageScore: req.testability,
    }));

    const featureCoverage: FeatureCoverage[] = [
      { feature: 'Core Functionality', coverage: 90 },
      { feature: 'Edge Cases', coverage: 70 },
      { feature: 'Error Handling', coverage: 80 },
    ];

    const gaps: CoverageGap[] = [];
    for (const req of requirementCoverage) {
      if (req.coverageScore < 70) {
        gaps.push({
          area: req.requirementId,
          gap: 70 - req.coverageScore,
          action: 'Clarify requirements and add tests',
        });
      }
    }

    return { requirementCoverage, featureCoverage, gaps };
  }

  private assessRisks(request: TestPlanningRequest, requirements: AnalyzedRequirement[]): RiskAssessment {
    const risks: Risk[] = [];

    // Timeline risk
    const daysUntilDeadline = Math.ceil((request.constraints.deadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    if (daysUntilDeadline < 30) {
      risks.push({
        title: 'Tight Timeline',
        probability: 'high',
        impact: 'high',
        score: 16,
        mitigation: 'Prioritize critical paths, increase automation',
      });
    }

    // Resource risk
    if (request.constraints.teamSize < 3) {
      risks.push({
        title: 'Limited Resources',
        probability: 'medium',
        impact: 'high',
        score: 12,
        mitigation: 'Focus on high-priority items, use automation',
      });
    }

    // Complexity risk
    const highComplexity = requirements.filter(r => r.complexity === 'high').length;
    if (highComplexity > requirements.length * 0.3) {
      risks.push({
        title: 'High Complexity',
        probability: 'medium',
        impact: 'medium',
        score: 9,
        mitigation: 'Break down complex requirements, add buffer time',
      });
    }

    const avgScore = risks.length > 0 ? risks.reduce((sum, r) => sum + r.score, 0) / risks.length : 0;
    const overallRiskLevel = avgScore >= 12 ? 'high' : avgScore >= 6 ? 'medium' : 'low';

    return {
      risks,
      overallRiskLevel,
      mitigationPlan: 'Address high-score risks first, monitor weekly',
    };
  }

  private allocateResources(constraints: PlanningConstraints, coverage: CoveragePlan): ResourcePlan {
    const team: TeamMember[] = [];
    const roles = ['Test Lead', 'Senior QA', 'QA Engineer'];

    for (let i = 0; i < constraints.teamSize; i++) {
      team.push({
        name: `Team Member ${i + 1}`,
        role: roles[Math.min(i, roles.length - 1)],
        skills: constraints.teamSkills,
        allocation: 100,
      });
    }

    const totalTests = coverage.requirementCoverage.reduce((sum, r) => sum + r.testCount, 0);
    const totalEffort = totalTests * 2; // 2 hours per test average

    return {
      team,
      totalEffort,
      allocation: [
        { phase: 'Design', resources: team.map(t => t.name), effort: totalEffort * 0.2 },
        { phase: 'Development', resources: team.map(t => t.name), effort: totalEffort * 0.4 },
        { phase: 'Execution', resources: team.map(t => t.name), effort: totalEffort * 0.4 },
      ],
    };
  }

  private estimateTimeline(constraints: PlanningConstraints, coverage: CoveragePlan, resources: ResourcePlan): TestTimeline {
    const hoursPerDay = 6 * constraints.teamSize;
    const totalDays = Math.ceil(resources.totalEffort / hoursPerDay);
    const bufferDays = Math.ceil(totalDays * 0.15);

    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + totalDays + bufferDays);

    const phases: TimelinePhase[] = [];
    let currentDate = new Date(startDate);

    for (const alloc of resources.allocation) {
      const phaseDays = Math.ceil(alloc.effort / hoursPerDay);
      const phaseEnd = new Date(currentDate);
      phaseEnd.setDate(phaseEnd.getDate() + phaseDays);

      phases.push({
        name: alloc.phase,
        startDate: new Date(currentDate),
        endDate: phaseEnd,
        duration: phaseDays,
      });

      currentDate = new Date(phaseEnd);
    }

    return {
      startDate,
      endDate,
      duration: totalDays + bufferDays,
      phases,
      buffers: bufferDays,
    };
  }

  private generateTestCases(requirements: AnalyzedRequirement[], strategy: TestStrategy): PlannedTestCase[] {
    const testCases: PlannedTestCase[] = [];
    let testId = 1;

    for (const req of requirements) {
      for (let i = 0; i < req.suggestedTestCount; i++) {
        testCases.push({
          id: `TC-${String(testId++).padStart(4, '0')}`,
          title: `Test ${req.title} - Scenario ${i + 1}`,
          type: i === 0 ? 'Smoke' : 'Functional',
          priority: req.priority,
          requirementId: req.id,
          estimatedHours: req.complexity === 'high' ? 3 : req.complexity === 'medium' ? 2 : 1,
          automated: i < req.suggestedTestCount * 0.7, // 70% automated
        });
      }
    }

    return testCases;
  }

  private defineMilestones(timeline: TestTimeline): PlanMilestone[] {
    return timeline.phases.map(phase => ({
      name: `${phase.name} Complete`,
      date: phase.endDate,
      deliverables: [`${phase.name} artifacts`],
      criteria: [`All ${phase.name.toLowerCase()} tasks completed`],
    }));
  }

  private setMetrics(preferences: PlanningPreferences, coverage: CoveragePlan): PlanMetrics {
    return {
      targetCoverage: 80,
      targetAutomation: preferences.automationFocus ? 80 : 60,
      targetPassRate: 95,
      qualityGates: [
        { name: 'Unit Tests', criteria: 'Pass rate', threshold: '100%' },
        { name: 'Coverage', criteria: 'Code coverage', threshold: '70%' },
        { name: 'E2E Tests', criteria: 'Pass rate', threshold: '95%' },
      ],
    };
  }

  private createOverview(request: TestPlanningRequest): PlanOverview {
    return {
      objective: `Ensure quality of ${request.projectName} through comprehensive testing`,
      scope: `All ${request.projectType} functionality and integrations`,
      approach: request.preferences.automationFocus
        ? 'Automation-first with risk-based manual testing'
        : 'Balanced automation and manual testing approach',
      assumptions: [
        'Requirements are stable',
        'Test environments are available',
        'Team has necessary skills',
      ],
      constraints: [
        `Deadline: ${request.constraints.deadline.toDateString()}`,
        `Team size: ${request.constraints.teamSize}`,
        `Budget: ${request.constraints.budget}`,
      ],
      outOfScope: ['Performance testing', 'Security penetration testing'],
    };
  }
}

interface AnalyzedRequirement extends RequirementInput {
  complexity: 'low' | 'medium' | 'high';
  testability: number;
  suggestedTestCount: number;
}

// ============================================
// 3. Example Usage
// ============================================

async function exampleCompletePlanning() {
  console.log('='.repeat(60));
  console.log('🤖 COMPLETE AI TEST PLANNING AGENT');
  console.log('='.repeat(60));

  const agent = new TestPlanningAgent();

  const plan = await agent.createTestPlan({
    projectName: 'E-Commerce Platform',
    projectType: 'web',
    requirements: [
      {
        id: 'REQ-001',
        title: 'User Login',
        description: 'Users must be able to login with email and password',
        priority: 'critical',
        acceptanceCriteria: ['Valid credentials allow login', 'Invalid credentials show error', 'Session persists'],
      },
      {
        id: 'REQ-002',
        title: 'Product Search',
        description: 'Users can search for products by name, category, or SKU',
        priority: 'high',
        acceptanceCriteria: ['Search returns relevant results', 'Filters work correctly', 'Pagination works'],
      },
      {
        id: 'REQ-003',
        title: 'Checkout',
        description: 'Users can complete purchase with payment',
        priority: 'critical',
        acceptanceCriteria: ['Cart totals correctly', 'Payment processes', 'Order confirmation sent'],
      },
    ],
    constraints: {
      deadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000), // 45 days
      budget: 'medium',
      teamSize: 3,
      teamSkills: ['Playwright', 'TypeScript', 'API Testing'],
      existingAutomation: true,
    },
    preferences: {
      automationFocus: true,
      riskTolerance: 'medium',
      reportingFrequency: 'weekly',
      toolPreferences: ['Playwright', 'Jest'],
    },
  });

  console.log('\n' + '='.repeat(60));
  console.log('📋 TEST PLAN SUMMARY');
  console.log('='.repeat(60));

  console.log(`\n📌 Plan ID: ${plan.id}`);
  console.log(`📌 Project: ${plan.projectName}`);
  console.log(`📌 Status: ${plan.status}`);

  console.log('\n📊 Strategy:');
  plan.strategy.testLevels.forEach(l =>
    console.log(`   - ${l.name}: ${l.coverage}% coverage, ${l.automationRatio}% automated`)
  );

  console.log('\n⚠️ Risks:');
  plan.risks.risks.forEach(r =>
    console.log(`   - ${r.title} (Score: ${r.score})`)
  );

  console.log('\n📅 Timeline:');
  console.log(`   Duration: ${plan.timeline.duration} days`);
  console.log(`   Start: ${plan.timeline.startDate.toDateString()}`);
  console.log(`   End: ${plan.timeline.endDate.toDateString()}`);

  console.log('\n📝 Test Cases: ' + plan.testCases.length);
  console.log('🏁 Milestones: ' + plan.milestones.length);

  console.log('\n✅ Plan generation complete!');
}

/**
 * EXERCISE:
 * 1. Add plan refinement based on feedback
 * 2. Implement plan versioning
 * 3. Create plan comparison
 * 4. Add execution tracking
 * 5. Integrate with test management tools
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you handle plan changes?
 * A1: Version the plan, track changes, assess
 *     impact on timeline/resources, get approval
 *     for significant changes.
 *
 * Q2: How do you measure plan effectiveness?
 * A2: Track actual vs. planned metrics, defect
 *     escape rate, timeline adherence, and
 *     stakeholder satisfaction.
 */

/**
 * LEARNING:
 * - Complete planning integrates all components
 * - Iterative refinement improves plans
 * - Stakeholder input is essential
 * - Plans must adapt to change
 *
 * ONE LINER:
 * "AI test planning: From requirements to execution, intelligently."
 */

export { TestPlanningAgent };
