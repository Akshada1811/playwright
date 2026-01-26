/**
 * Lab 1287: Goal Setting for Autonomous Test Agents
 *
 * CONCEPT:
 * Goal setting defines what an autonomous agent should achieve. For test
 * automation agents, goals must be specific, measurable, and achievable
 * within the agent's capabilities.
 *
 * BULLET POINTS:
 * - SMART goals: Specific, Measurable, Achievable, Relevant, Time-bound
 * - Goal decomposition: Break complex goals into sub-goals
 * - Success criteria: Define what "done" looks like
 * - Constraints: Budget, time, resource limits
 * - Validation: Verify goal is achievable before starting
 *
 * EXAMPLES:
 * - "Generate 10 tests for the login page with 80% coverage"
 * - "Fix all failing tests in the checkout module"
 * - "Create E2E tests for the new payment feature"
 */

// ============================================
// 1. Goal Types for Test Automation
// ============================================

interface Goal {
  id: string;
  type: GoalType;
  description: string;
  successCriteria: SuccessCriterion[];
  constraints: Constraint[];
  priority: 'low' | 'medium' | 'high' | 'critical';
  deadline?: Date;
  status: GoalStatus;
  subGoals?: Goal[];
}

type GoalType =
  | 'test_generation'
  | 'test_execution'
  | 'test_maintenance'
  | 'coverage_improvement'
  | 'bug_investigation'
  | 'performance_testing';

type GoalStatus = 'pending' | 'in_progress' | 'completed' | 'failed' | 'blocked';

interface SuccessCriterion {
  metric: string;
  operator: '>' | '<' | '=' | '>=' | '<=';
  target: number;
  current?: number;
}

interface Constraint {
  type: 'time' | 'budget' | 'resource' | 'scope';
  description: string;
  limit: number;
  unit: string;
}

// ============================================
// 2. Goal Parser
// ============================================

class GoalParser {
  // Parse natural language goal into structured format
  parseGoal(naturalLanguageGoal: string): Goal {
    const parsed = this.extractComponents(naturalLanguageGoal);

    return {
      id: `goal-${Date.now()}`,
      type: this.detectGoalType(naturalLanguageGoal),
      description: naturalLanguageGoal,
      successCriteria: parsed.criteria,
      constraints: parsed.constraints,
      priority: this.detectPriority(naturalLanguageGoal),
      status: 'pending',
    };
  }

  private extractComponents(goal: string): {
    criteria: SuccessCriterion[];
    constraints: Constraint[];
  } {
    const criteria: SuccessCriterion[] = [];
    const constraints: Constraint[] = [];

    // Extract numeric targets
    const coverageMatch = goal.match(/(\d+)%\s*coverage/i);
    if (coverageMatch) {
      criteria.push({
        metric: 'coverage',
        operator: '>=',
        target: parseInt(coverageMatch[1]),
      });
    }

    const countMatch = goal.match(/(\d+)\s*(tests?|scenarios?)/i);
    if (countMatch) {
      criteria.push({
        metric: 'test_count',
        operator: '>=',
        target: parseInt(countMatch[1]),
      });
    }

    // Extract time constraints
    const timeMatch = goal.match(/within\s*(\d+)\s*(minutes?|hours?|days?)/i);
    if (timeMatch) {
      constraints.push({
        type: 'time',
        description: `Complete within ${timeMatch[1]} ${timeMatch[2]}`,
        limit: parseInt(timeMatch[1]),
        unit: timeMatch[2].toLowerCase(),
      });
    }

    return { criteria, constraints };
  }

  private detectGoalType(goal: string): GoalType {
    const lowerGoal = goal.toLowerCase();

    if (lowerGoal.includes('generate') || lowerGoal.includes('create') || lowerGoal.includes('write')) {
      return 'test_generation';
    }
    if (lowerGoal.includes('run') || lowerGoal.includes('execute')) {
      return 'test_execution';
    }
    if (lowerGoal.includes('fix') || lowerGoal.includes('update') || lowerGoal.includes('maintain')) {
      return 'test_maintenance';
    }
    if (lowerGoal.includes('coverage')) {
      return 'coverage_improvement';
    }
    if (lowerGoal.includes('bug') || lowerGoal.includes('investigate') || lowerGoal.includes('debug')) {
      return 'bug_investigation';
    }
    if (lowerGoal.includes('performance') || lowerGoal.includes('load')) {
      return 'performance_testing';
    }

    return 'test_generation';
  }

  private detectPriority(goal: string): Goal['priority'] {
    const lowerGoal = goal.toLowerCase();

    if (lowerGoal.includes('urgent') || lowerGoal.includes('critical') || lowerGoal.includes('asap')) {
      return 'critical';
    }
    if (lowerGoal.includes('important') || lowerGoal.includes('high priority')) {
      return 'high';
    }
    if (lowerGoal.includes('low priority') || lowerGoal.includes('when possible')) {
      return 'low';
    }

    return 'medium';
  }
}

// ============================================
// 3. Goal Decomposer
// ============================================

class GoalDecomposer {
  // Break down complex goal into sub-goals
  decompose(goal: Goal): Goal[] {
    switch (goal.type) {
      case 'test_generation':
        return this.decomposeTestGeneration(goal);
      case 'coverage_improvement':
        return this.decomposeCoverageImprovement(goal);
      case 'test_maintenance':
        return this.decomposeTestMaintenance(goal);
      default:
        return [goal];
    }
  }

  private decomposeTestGeneration(goal: Goal): Goal[] {
    return [
      this.createSubGoal(goal, 'Analyze target page/component', 'bug_investigation'),
      this.createSubGoal(goal, 'Identify test scenarios', 'test_generation'),
      this.createSubGoal(goal, 'Generate test code', 'test_generation'),
      this.createSubGoal(goal, 'Validate tests run successfully', 'test_execution'),
    ];
  }

  private decomposeCoverageImprovement(goal: Goal): Goal[] {
    return [
      this.createSubGoal(goal, 'Analyze current coverage', 'bug_investigation'),
      this.createSubGoal(goal, 'Identify uncovered code paths', 'bug_investigation'),
      this.createSubGoal(goal, 'Generate tests for uncovered paths', 'test_generation'),
      this.createSubGoal(goal, 'Verify coverage improvement', 'test_execution'),
    ];
  }

  private decomposeTestMaintenance(goal: Goal): Goal[] {
    return [
      this.createSubGoal(goal, 'Identify failing tests', 'bug_investigation'),
      this.createSubGoal(goal, 'Analyze failure causes', 'bug_investigation'),
      this.createSubGoal(goal, 'Fix or update tests', 'test_maintenance'),
      this.createSubGoal(goal, 'Verify fixes', 'test_execution'),
    ];
  }

  private createSubGoal(parent: Goal, description: string, type: GoalType): Goal {
    return {
      id: `${parent.id}-sub-${Date.now()}`,
      type,
      description,
      successCriteria: [],
      constraints: parent.constraints,
      priority: parent.priority,
      status: 'pending',
    };
  }
}

// ============================================
// 4. Goal Validator
// ============================================

class GoalValidator {
  // Validate goal is achievable
  validate(goal: Goal): { valid: boolean; issues: string[] } {
    const issues: string[] = [];

    // Check for clear success criteria
    if (goal.successCriteria.length === 0) {
      issues.push('No success criteria defined - goal may be ambiguous');
    }

    // Check for unrealistic targets
    for (const criterion of goal.successCriteria) {
      if (criterion.metric === 'coverage' && criterion.target > 100) {
        issues.push('Coverage target cannot exceed 100%');
      }
      if (criterion.metric === 'test_count' && criterion.target > 1000) {
        issues.push('Generating 1000+ tests may be unrealistic');
      }
    }

    // Check time constraints
    for (const constraint of goal.constraints) {
      if (constraint.type === 'time' && constraint.limit < 1) {
        issues.push('Time constraint too short');
      }
    }

    return {
      valid: issues.length === 0,
      issues,
    };
  }
}

// ============================================
// 5. Goal Manager
// ============================================

class GoalManager {
  private parser: GoalParser;
  private decomposer: GoalDecomposer;
  private validator: GoalValidator;
  private goals: Map<string, Goal> = new Map();

  constructor() {
    this.parser = new GoalParser();
    this.decomposer = new GoalDecomposer();
    this.validator = new GoalValidator();
  }

  // Create goal from natural language
  createGoal(naturalLanguageGoal: string): Goal {
    const goal = this.parser.parseGoal(naturalLanguageGoal);

    // Validate
    const validation = this.validator.validate(goal);
    if (!validation.valid) {
      console.warn('⚠️ Goal validation issues:', validation.issues);
    }

    // Decompose into sub-goals
    goal.subGoals = this.decomposer.decompose(goal);

    this.goals.set(goal.id, goal);
    console.log(`🎯 Goal created: ${goal.id}`);
    console.log(`   Type: ${goal.type}`);
    console.log(`   Priority: ${goal.priority}`);
    console.log(`   Sub-goals: ${goal.subGoals?.length || 0}`);

    return goal;
  }

  // Update goal status
  updateStatus(goalId: string, status: GoalStatus): void {
    const goal = this.goals.get(goalId);
    if (goal) {
      goal.status = status;
      console.log(`📊 Goal ${goalId} status: ${status}`);
    }
  }

  // Check if goal is complete
  isComplete(goalId: string): boolean {
    const goal = this.goals.get(goalId);
    if (!goal) return false;

    // Check all success criteria are met
    return goal.successCriteria.every(criterion => {
      if (criterion.current === undefined) return false;

      switch (criterion.operator) {
        case '>': return criterion.current > criterion.target;
        case '<': return criterion.current < criterion.target;
        case '>=': return criterion.current >= criterion.target;
        case '<=': return criterion.current <= criterion.target;
        case '=': return criterion.current === criterion.target;
        default: return false;
      }
    });
  }

  // Get next sub-goal to work on
  getNextSubGoal(goalId: string): Goal | null {
    const goal = this.goals.get(goalId);
    if (!goal?.subGoals) return null;

    return goal.subGoals.find(sg => sg.status === 'pending') || null;
  }
}

// ============================================
// 6. Example Usage
// ============================================

async function exampleGoalSetting() {
  const manager = new GoalManager();

  // Create goal from natural language
  const goal = manager.createGoal(
    'Generate 10 tests for the login page with 80% coverage within 30 minutes'
  );

  console.log('\n📋 Goal Details:');
  console.log(`   Description: ${goal.description}`);
  console.log(`   Success Criteria:`);
  goal.successCriteria.forEach(c => {
    console.log(`     - ${c.metric} ${c.operator} ${c.target}`);
  });
  console.log(`   Constraints:`);
  goal.constraints.forEach(c => {
    console.log(`     - ${c.description}`);
  });
  console.log(`   Sub-goals:`);
  goal.subGoals?.forEach((sg, i) => {
    console.log(`     ${i + 1}. ${sg.description}`);
  });
}

/**
 * EXERCISE:
 * 1. Create goals for your test automation needs
 * 2. Implement goal progress tracking
 * 3. Add goal prioritization logic
 * 4. Create goal templates for common scenarios
 * 5. Implement goal conflict detection
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you define a good goal for an AI agent?
 * A1: Use SMART criteria: Specific (what exactly), Measurable
 *     (numeric targets), Achievable (within capabilities),
 *     Relevant (aligned with needs), Time-bound (deadline).
 *
 * Q2: Why decompose goals into sub-goals?
 * A2: Sub-goals make complex tasks manageable, allow progress
 *     tracking, enable parallel execution, and help identify
 *     blockers early.
 */

/**
 * LEARNING:
 * - Clear goals guide agent behavior
 * - Success criteria define completion
 * - Constraints prevent runaway execution
 * - Decomposition enables complex tasks
 *
 * ONE LINER:
 * "Good goals: Tell the agent what to achieve, not how to achieve it."
 */

export { GoalParser, GoalDecomposer, GoalValidator, GoalManager };
