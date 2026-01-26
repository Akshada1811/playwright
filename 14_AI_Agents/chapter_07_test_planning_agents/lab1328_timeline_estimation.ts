/**
 * Lab 1328: AI-Powered Timeline Estimation for Test Planning
 *
 * CONCEPT:
 * Timeline estimation uses AI to predict testing effort,
 * create schedules, identify milestones, and calculate
 * buffers based on historical data and project complexity.
 *
 * BULLET POINTS:
 * - Effort estimation techniques
 * - Schedule generation
 * - Milestone planning
 * - Buffer calculation
 * - Critical path analysis
 *
 * EXAMPLES:
 * - Estimate test execution time
 * - Create test schedule
 * - Identify schedule risks
 */

// ============================================
// 1. Estimation Types
// ============================================

interface TestTimeline {
  id: string;
  projectName: string;
  createdAt: Date;
  startDate: Date;
  endDate: Date;
  totalDuration: number; // days
  phases: TestPhase[];
  milestones: Milestone[];
  criticalPath: CriticalPathItem[];
  buffers: Buffer[];
  risks: ScheduleRisk[];
  confidence: number; // 0-100
}

interface TestPhase {
  id: string;
  name: string;
  startDate: Date;
  endDate: Date;
  duration: number; // days
  tasks: EstimatedTask[];
  dependencies: string[];
  status: 'not_started' | 'in_progress' | 'completed';
}

interface EstimatedTask {
  id: string;
  name: string;
  type: 'design' | 'development' | 'execution' | 'review';
  estimatedHours: number;
  optimistic: number;
  mostLikely: number;
  pessimistic: number;
  assignee?: string;
  dependencies: string[];
}

interface Milestone {
  id: string;
  name: string;
  date: Date;
  deliverables: string[];
  criteria: string[];
  status: 'pending' | 'achieved' | 'at_risk' | 'missed';
}

interface CriticalPathItem {
  taskId: string;
  taskName: string;
  duration: number;
  slack: number;
  isCritical: boolean;
}

interface Buffer {
  type: 'project' | 'phase' | 'feeding';
  name: string;
  duration: number; // days
  consumed: number;
  remaining: number;
  status: 'healthy' | 'warning' | 'critical';
}

interface ScheduleRisk {
  risk: string;
  probability: 'high' | 'medium' | 'low';
  impact: number; // days
  mitigation: string;
}

// ============================================
// 2. Effort Estimator
// ============================================

interface EstimationInput {
  testCases: number;
  complexity: 'low' | 'medium' | 'high';
  automationRatio: number; // 0-100
  teamSize: number;
  teamExperience: 'junior' | 'mixed' | 'senior';
  newFeatures: number;
  regressionScope: 'full' | 'partial' | 'minimal';
}

class EffortEstimator {
  // Base hours per test case by complexity
  private baseHours: Record<string, number> = {
    low: 0.5,
    medium: 1,
    high: 2,
  };

  // Experience multipliers
  private experienceMultipliers: Record<string, number> = {
    junior: 1.5,
    mixed: 1.2,
    senior: 1.0,
  };

  estimateTestDesign(input: EstimationInput): EstimationResult {
    const baseHours = input.testCases * this.baseHours[input.complexity];
    const experienceMultiplier = this.experienceMultipliers[input.teamExperience];

    const optimistic = baseHours * 0.8;
    const mostLikely = baseHours * experienceMultiplier;
    const pessimistic = baseHours * experienceMultiplier * 1.5;

    return this.calculatePERT(optimistic, mostLikely, pessimistic);
  }

  estimateTestDevelopment(input: EstimationInput): EstimationResult {
    const automatedTests = Math.round(input.testCases * (input.automationRatio / 100));
    const manualTests = input.testCases - automatedTests;

    // Automation development takes longer initially
    const automationHours = automatedTests * this.baseHours[input.complexity] * 3;
    const manualHours = manualTests * this.baseHours[input.complexity] * 0.5;

    const baseHours = automationHours + manualHours;
    const experienceMultiplier = this.experienceMultipliers[input.teamExperience];

    const optimistic = baseHours * 0.7;
    const mostLikely = baseHours * experienceMultiplier;
    const pessimistic = baseHours * experienceMultiplier * 2;

    return this.calculatePERT(optimistic, mostLikely, pessimistic);
  }

  estimateTestExecution(input: EstimationInput): EstimationResult {
    const automatedTests = Math.round(input.testCases * (input.automationRatio / 100));
    const manualTests = input.testCases - automatedTests;

    // Automated tests are much faster to execute
    const automationHours = automatedTests * 0.1; // 6 minutes per test
    const manualHours = manualTests * this.baseHours[input.complexity];

    // Regression scope multiplier
    const scopeMultipliers: Record<string, number> = {
      full: 1.0,
      partial: 0.6,
      minimal: 0.3,
    };

    const baseHours = (automationHours + manualHours) * scopeMultipliers[input.regressionScope];

    const optimistic = baseHours * 0.9;
    const mostLikely = baseHours;
    const pessimistic = baseHours * 1.3;

    return this.calculatePERT(optimistic, mostLikely, pessimistic);
  }

  private calculatePERT(optimistic: number, mostLikely: number, pessimistic: number): EstimationResult {
    // PERT formula: (O + 4M + P) / 6
    const expected = (optimistic + 4 * mostLikely + pessimistic) / 6;

    // Standard deviation: (P - O) / 6
    const standardDeviation = (pessimistic - optimistic) / 6;

    // Confidence range (95% = 2 standard deviations)
    const confidenceRange = {
      low: expected - 2 * standardDeviation,
      high: expected + 2 * standardDeviation,
    };

    return {
      optimistic,
      mostLikely,
      pessimistic,
      expected,
      standardDeviation,
      confidenceRange,
    };
  }
}

interface EstimationResult {
  optimistic: number;
  mostLikely: number;
  pessimistic: number;
  expected: number;
  standardDeviation: number;
  confidenceRange: { low: number; high: number };
}

// ============================================
// 3. Schedule Generator
// ============================================

class ScheduleGenerator {
  private estimator: EffortEstimator;

  constructor() {
    this.estimator = new EffortEstimator();
  }

  generateSchedule(
    projectName: string,
    input: EstimationInput,
    startDate: Date
  ): TestTimeline {
    // Estimate effort for each phase
    const designEstimate = this.estimator.estimateTestDesign(input);
    const developmentEstimate = this.estimator.estimateTestDevelopment(input);
    const executionEstimate = this.estimator.estimateTestExecution(input);

    // Convert hours to days (assuming 6 productive hours per day per person)
    const hoursPerDay = 6 * input.teamSize;

    const designDays = Math.ceil(designEstimate.expected / hoursPerDay);
    const developmentDays = Math.ceil(developmentEstimate.expected / hoursPerDay);
    const executionDays = Math.ceil(executionEstimate.expected / hoursPerDay);

    // Create phases
    const phases = this.createPhases(startDate, designDays, developmentDays, executionDays);

    // Calculate total duration with buffers
    const baseDuration = designDays + developmentDays + executionDays;
    const bufferDays = this.calculateBuffers(baseDuration, input.complexity);
    const totalDuration = baseDuration + bufferDays.reduce((sum, b) => sum + b.duration, 0);

    // Calculate end date
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + totalDuration);

    // Create milestones
    const milestones = this.createMilestones(phases);

    // Identify critical path
    const criticalPath = this.identifyCriticalPath(phases);

    // Identify schedule risks
    const risks = this.identifyScheduleRisks(input, phases);

    // Calculate confidence
    const confidence = this.calculateConfidence(input, designEstimate, developmentEstimate, executionEstimate);

    return {
      id: `TL-${Date.now()}`,
      projectName,
      createdAt: new Date(),
      startDate,
      endDate,
      totalDuration,
      phases,
      milestones,
      criticalPath,
      buffers: bufferDays,
      risks,
      confidence,
    };
  }

  private createPhases(
    startDate: Date,
    designDays: number,
    developmentDays: number,
    executionDays: number
  ): TestPhase[] {
    const phases: TestPhase[] = [];

    // Design phase
    const designStart = new Date(startDate);
    const designEnd = new Date(designStart);
    designEnd.setDate(designEnd.getDate() + designDays);

    phases.push({
      id: 'PHASE-1',
      name: 'Test Design',
      startDate: designStart,
      endDate: designEnd,
      duration: designDays,
      tasks: [
        { id: 'T1', name: 'Requirement Analysis', type: 'design', estimatedHours: designDays * 2, optimistic: designDays * 1.5, mostLikely: designDays * 2, pessimistic: designDays * 3, dependencies: [] },
        { id: 'T2', name: 'Test Case Design', type: 'design', estimatedHours: designDays * 4, optimistic: designDays * 3, mostLikely: designDays * 4, pessimistic: designDays * 6, dependencies: ['T1'] },
      ],
      dependencies: [],
      status: 'not_started',
    });

    // Development phase
    const devStart = new Date(designEnd);
    const devEnd = new Date(devStart);
    devEnd.setDate(devEnd.getDate() + developmentDays);

    phases.push({
      id: 'PHASE-2',
      name: 'Test Development',
      startDate: devStart,
      endDate: devEnd,
      duration: developmentDays,
      tasks: [
        { id: 'T3', name: 'Framework Setup', type: 'development', estimatedHours: developmentDays * 1, optimistic: developmentDays * 0.5, mostLikely: developmentDays * 1, pessimistic: developmentDays * 2, dependencies: ['T2'] },
        { id: 'T4', name: 'Test Script Development', type: 'development', estimatedHours: developmentDays * 5, optimistic: developmentDays * 4, mostLikely: developmentDays * 5, pessimistic: developmentDays * 8, dependencies: ['T3'] },
      ],
      dependencies: ['PHASE-1'],
      status: 'not_started',
    });

    // Execution phase
    const execStart = new Date(devEnd);
    const execEnd = new Date(execStart);
    execEnd.setDate(execEnd.getDate() + executionDays);

    phases.push({
      id: 'PHASE-3',
      name: 'Test Execution',
      startDate: execStart,
      endDate: execEnd,
      duration: executionDays,
      tasks: [
        { id: 'T5', name: 'Test Execution', type: 'execution', estimatedHours: executionDays * 6, optimistic: executionDays * 5, mostLikely: executionDays * 6, pessimistic: executionDays * 8, dependencies: ['T4'] },
        { id: 'T6', name: 'Defect Verification', type: 'execution', estimatedHours: executionDays * 2, optimistic: executionDays * 1, mostLikely: executionDays * 2, pessimistic: executionDays * 4, dependencies: ['T5'] },
      ],
      dependencies: ['PHASE-2'],
      status: 'not_started',
    });

    return phases;
  }

  private calculateBuffers(baseDuration: number, complexity: string): Buffer[] {
    const buffers: Buffer[] = [];

    // Project buffer (10-20% based on complexity)
    const projectBufferPercent = complexity === 'high' ? 0.2 : complexity === 'medium' ? 0.15 : 0.1;
    const projectBuffer = Math.ceil(baseDuration * projectBufferPercent);

    buffers.push({
      type: 'project',
      name: 'Project Buffer',
      duration: projectBuffer,
      consumed: 0,
      remaining: projectBuffer,
      status: 'healthy',
    });

    // Feeding buffer for integration points
    const feedingBuffer = Math.ceil(baseDuration * 0.05);
    buffers.push({
      type: 'feeding',
      name: 'Integration Buffer',
      duration: feedingBuffer,
      consumed: 0,
      remaining: feedingBuffer,
      status: 'healthy',
    });

    return buffers;
  }

  private createMilestones(phases: TestPhase[]): Milestone[] {
    return [
      {
        id: 'M1',
        name: 'Test Design Complete',
        date: phases[0].endDate,
        deliverables: ['Test cases', 'Test data requirements'],
        criteria: ['All test cases reviewed', 'Traceability matrix complete'],
        status: 'pending',
      },
      {
        id: 'M2',
        name: 'Test Development Complete',
        date: phases[1].endDate,
        deliverables: ['Automated test scripts', 'Test framework'],
        criteria: ['All scripts reviewed', 'Framework stable'],
        status: 'pending',
      },
      {
        id: 'M3',
        name: 'Test Execution Complete',
        date: phases[2].endDate,
        deliverables: ['Test results', 'Defect report'],
        criteria: ['All tests executed', 'Critical defects resolved'],
        status: 'pending',
      },
    ];
  }

  private identifyCriticalPath(phases: TestPhase[]): CriticalPathItem[] {
    const criticalPath: CriticalPathItem[] = [];

    for (const phase of phases) {
      for (const task of phase.tasks) {
        criticalPath.push({
          taskId: task.id,
          taskName: task.name,
          duration: task.estimatedHours / 6, // Convert to days
          slack: 0, // Simplified - all tasks on critical path
          isCritical: true,
        });
      }
    }

    return criticalPath;
  }

  private identifyScheduleRisks(input: EstimationInput, phases: TestPhase[]): ScheduleRisk[] {
    const risks: ScheduleRisk[] = [];

    if (input.teamExperience === 'junior') {
      risks.push({
        risk: 'Junior team may need more time',
        probability: 'high',
        impact: Math.ceil(phases.reduce((sum, p) => sum + p.duration, 0) * 0.2),
        mitigation: 'Pair with senior members, provide training',
      });
    }

    if (input.complexity === 'high') {
      risks.push({
        risk: 'High complexity may cause delays',
        probability: 'medium',
        impact: Math.ceil(phases.reduce((sum, p) => sum + p.duration, 0) * 0.15),
        mitigation: 'Break down complex tasks, add checkpoints',
      });
    }

    if (input.newFeatures > 5) {
      risks.push({
        risk: 'Many new features increase uncertainty',
        probability: 'medium',
        impact: Math.ceil(phases.reduce((sum, p) => sum + p.duration, 0) * 0.1),
        mitigation: 'Prioritize critical features, use risk-based testing',
      });
    }

    return risks;
  }

  private calculateConfidence(
    input: EstimationInput,
    design: EstimationResult,
    development: EstimationResult,
    execution: EstimationResult
  ): number {
    let confidence = 80; // Base confidence

    // Reduce for high complexity
    if (input.complexity === 'high') confidence -= 10;

    // Reduce for junior team
    if (input.teamExperience === 'junior') confidence -= 10;

    // Reduce for high standard deviation
    const avgStdDev = (design.standardDeviation + development.standardDeviation + execution.standardDeviation) / 3;
    if (avgStdDev > 10) confidence -= 10;

    // Increase for high automation
    if (input.automationRatio > 70) confidence += 5;

    return Math.max(50, Math.min(95, confidence));
  }
}

// ============================================
// 4. Example Usage
// ============================================

async function exampleTimelineEstimation() {
  console.log('='.repeat(50));
  console.log('📅 AI TIMELINE ESTIMATION');
  console.log('='.repeat(50));

  const generator = new ScheduleGenerator();

  const timeline = generator.generateSchedule(
    'E-Commerce Platform',
    {
      testCases: 200,
      complexity: 'medium',
      automationRatio: 60,
      teamSize: 3,
      teamExperience: 'mixed',
      newFeatures: 8,
      regressionScope: 'partial',
    },
    new Date()
  );

  console.log('\n1️⃣ Timeline Overview:');
  console.log(`   Start: ${timeline.startDate.toDateString()}`);
  console.log(`   End: ${timeline.endDate.toDateString()}`);
  console.log(`   Duration: ${timeline.totalDuration} days`);
  console.log(`   Confidence: ${timeline.confidence}%`);

  console.log('\n2️⃣ Phases:');
  timeline.phases.forEach(p =>
    console.log(`   - ${p.name}: ${p.duration} days (${p.startDate.toDateString()} - ${p.endDate.toDateString()})`)
  );

  console.log('\n3️⃣ Milestones:');
  timeline.milestones.forEach(m =>
    console.log(`   - ${m.name}: ${m.date.toDateString()}`)
  );

  console.log('\n4️⃣ Buffers:');
  timeline.buffers.forEach(b =>
    console.log(`   - ${b.name}: ${b.duration} days (${b.status})`)
  );

  console.log('\n5️⃣ Schedule Risks:');
  timeline.risks.forEach(r =>
    console.log(`   - ${r.risk} (${r.probability} prob, ${r.impact} days impact)`)
  );
}

/**
 * EXERCISE:
 * 1. Add historical data calibration
 * 2. Implement Monte Carlo simulation
 * 3. Create Gantt chart visualization
 * 4. Add resource leveling
 * 5. Integrate with project management tools
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you improve estimation accuracy?
 * A1: Use PERT for uncertainty, calibrate with
 *     historical data, break down tasks, and
 *     track actual vs. estimated.
 *
 * Q2: How do you handle schedule compression?
 * A2: Fast-track parallel tasks, crash critical
 *     path with more resources, reduce scope,
 *     or accept higher risk.
 */

/**
 * LEARNING:
 * - PERT handles estimation uncertainty
 * - Buffers protect against delays
 * - Critical path determines minimum duration
 * - Confidence reflects estimation quality
 *
 * ONE LINER:
 * "Timeline estimation: Plan for uncertainty, deliver on time."
 */

export { ScheduleGenerator, EffortEstimator };
