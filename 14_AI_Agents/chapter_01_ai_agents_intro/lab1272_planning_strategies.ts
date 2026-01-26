/**
 * Lab 1272: AI Agent Planning Strategies
 *
 * CONCEPT:
 * Planning is how AI agents decide what actions to take to achieve
 * a goal. Different strategies trade off between exploration,
 * efficiency, and reliability.
 *
 * BULLET POINTS:
 * - ReAct: Reason + Act iteratively
 * - Plan-and-Execute: Create plan first, then execute
 * - Tree of Thoughts: Explore multiple paths
 * - Reflexion: Learn from mistakes
 * - Zero-shot: Direct action without examples
 *
 * EXAMPLES:
 * - ReAct for dynamic test scenarios
 * - Plan-and-Execute for complex test suites
 * - Tree of Thoughts for exploratory testing
 */

// ============================================
// 1. Planning Types
// ============================================

interface Plan {
  id: string;
  goal: string;
  steps: PlanStep[];
  status: 'pending' | 'executing' | 'completed' | 'failed';
  createdAt: Date;
}

interface PlanStep {
  id: string;
  action: string;
  params: Record<string, any>;
  status: 'pending' | 'executing' | 'completed' | 'failed';
  result?: any;
  error?: string;
}

interface PlanningContext {
  goal: string;
  availableTools: Tool[];
  constraints: string[];
  history: ExecutionHistory[];
}

interface Tool {
  name: string;
  description: string;
  parameters: Record<string, string>;
}

interface ExecutionHistory {
  action: string;
  result: any;
  timestamp: Date;
}

// ============================================
// 2. ReAct Strategy (Reason + Act)
// ============================================

class ReActPlanner {
  private maxIterations = 10;

  // ReAct loop: Think -> Act -> Observe -> Repeat
  async plan(context: PlanningContext): Promise<Plan> {
    const plan: Plan = {
      id: `plan-${Date.now()}`,
      goal: context.goal,
      steps: [],
      status: 'pending',
      createdAt: new Date(),
    };

    let iteration = 0;
    let goalAchieved = false;

    while (!goalAchieved && iteration < this.maxIterations) {
      // THINK: Reason about current state
      const thought = this.think(context, plan.steps);
      console.log(`💭 Thought: ${thought.reasoning}`);

      // ACT: Decide on action
      const action = this.act(thought, context.availableTools);
      console.log(`🎯 Action: ${action.action}`);

      plan.steps.push({
        id: `step-${iteration}`,
        action: action.action,
        params: action.params,
        status: 'pending',
      });

      // OBSERVE: Check if goal is achieved
      goalAchieved = this.observe(thought, action, context.goal);
      iteration++;
    }

    return plan;
  }

  private think(context: PlanningContext, previousSteps: PlanStep[]): Thought {
    // Analyze current state and decide next action
    const completedSteps = previousSteps.filter(s => s.status === 'completed');

    if (completedSteps.length === 0) {
      return {
        reasoning: `Starting fresh. Goal: ${context.goal}. Need to identify first action.`,
        nextAction: 'start',
      };
    }

    const lastStep = completedSteps[completedSteps.length - 1];
    return {
      reasoning: `Last action was ${lastStep.action}. Analyzing result to determine next step.`,
      nextAction: 'continue',
    };
  }

  private act(thought: Thought, tools: Tool[]): { action: string; params: Record<string, any> } {
    // Select appropriate tool based on thought
    const relevantTool = tools[0]; // Simplified - would use LLM in real implementation

    return {
      action: relevantTool?.name || 'navigate',
      params: { url: '/test' },
    };
  }

  private observe(thought: Thought, action: any, goal: string): boolean {
    // Check if goal is achieved
    return thought.nextAction === 'complete';
  }
}

interface Thought {
  reasoning: string;
  nextAction: string;
}

// ============================================
// 3. Plan-and-Execute Strategy
// ============================================

class PlanAndExecutePlanner {
  // Create complete plan upfront, then execute
  async plan(context: PlanningContext): Promise<Plan> {
    console.log(`📋 Creating plan for: ${context.goal}`);

    // Step 1: Decompose goal into sub-goals
    const subGoals = this.decomposeGoal(context.goal);
    console.log(`   Decomposed into ${subGoals.length} sub-goals`);

    // Step 2: Create steps for each sub-goal
    const steps: PlanStep[] = [];
    for (const subGoal of subGoals) {
      const subSteps = this.createStepsForGoal(subGoal, context.availableTools);
      steps.push(...subSteps);
    }

    // Step 3: Optimize step order
    const optimizedSteps = this.optimizeStepOrder(steps);

    return {
      id: `plan-${Date.now()}`,
      goal: context.goal,
      steps: optimizedSteps,
      status: 'pending',
      createdAt: new Date(),
    };
  }

  private decomposeGoal(goal: string): string[] {
    // Break down complex goal into smaller sub-goals
    // In real implementation, would use LLM

    if (goal.includes('login')) {
      return ['Navigate to login page', 'Enter credentials', 'Submit form', 'Verify success'];
    }

    if (goal.includes('checkout')) {
      return ['Add item to cart', 'Go to cart', 'Enter shipping', 'Enter payment', 'Confirm order'];
    }

    return [goal];
  }

  private createStepsForGoal(subGoal: string, tools: Tool[]): PlanStep[] {
    // Map sub-goal to concrete steps
    const steps: PlanStep[] = [];

    if (subGoal.includes('Navigate')) {
      steps.push({
        id: `step-${Date.now()}`,
        action: 'navigate',
        params: { url: this.extractUrl(subGoal) },
        status: 'pending',
      });
    } else if (subGoal.includes('Enter')) {
      steps.push({
        id: `step-${Date.now()}`,
        action: 'fill',
        params: { selector: '#input', value: 'test' },
        status: 'pending',
      });
    } else if (subGoal.includes('Submit') || subGoal.includes('Click')) {
      steps.push({
        id: `step-${Date.now()}`,
        action: 'click',
        params: { selector: 'button[type="submit"]' },
        status: 'pending',
      });
    } else if (subGoal.includes('Verify')) {
      steps.push({
        id: `step-${Date.now()}`,
        action: 'assert',
        params: { type: 'visible', selector: '.success' },
        status: 'pending',
      });
    }

    return steps;
  }

  private extractUrl(text: string): string {
    if (text.includes('login')) return '/login';
    if (text.includes('cart')) return '/cart';
    if (text.includes('checkout')) return '/checkout';
    return '/';
  }

  private optimizeStepOrder(steps: PlanStep[]): PlanStep[] {
    // Reorder steps for efficiency (e.g., batch similar actions)
    return steps; // Simplified - would implement optimization logic
  }
}

// ============================================
// 4. Tree of Thoughts Strategy
// ============================================

class TreeOfThoughtsPlanner {
  private branchingFactor = 3;
  private maxDepth = 5;

  // Explore multiple paths and select best
  async plan(context: PlanningContext): Promise<Plan> {
    console.log(`🌳 Exploring thought tree for: ${context.goal}`);

    // Build thought tree
    const root: ThoughtNode = {
      thought: `Goal: ${context.goal}`,
      children: [],
      score: 0,
      depth: 0,
    };

    // Expand tree
    await this.expandNode(root, context);

    // Find best path
    const bestPath = this.findBestPath(root);

    // Convert path to plan
    return this.pathToPlan(bestPath, context.goal);
  }

  private async expandNode(node: ThoughtNode, context: PlanningContext): Promise<void> {
    if (node.depth >= this.maxDepth) return;

    // Generate possible next thoughts
    const nextThoughts = this.generateThoughts(node, context);

    for (const thought of nextThoughts.slice(0, this.branchingFactor)) {
      const childNode: ThoughtNode = {
        thought: thought.text,
        children: [],
        score: thought.score,
        depth: node.depth + 1,
        action: thought.action,
      };

      node.children.push(childNode);

      // Recursively expand promising nodes
      if (thought.score > 0.5) {
        await this.expandNode(childNode, context);
      }
    }
  }

  private generateThoughts(node: ThoughtNode, context: PlanningContext): GeneratedThought[] {
    // Generate possible next steps
    const thoughts: GeneratedThought[] = [];

    for (const tool of context.availableTools) {
      thoughts.push({
        text: `Use ${tool.name} to progress toward goal`,
        score: Math.random(), // Would use LLM evaluation in real implementation
        action: { name: tool.name, params: {} },
      });
    }

    return thoughts.sort((a, b) => b.score - a.score);
  }

  private findBestPath(root: ThoughtNode): ThoughtNode[] {
    // Find path with highest cumulative score
    let bestPath: ThoughtNode[] = [];
    let bestScore = -Infinity;

    const traverse = (node: ThoughtNode, path: ThoughtNode[], score: number) => {
      path.push(node);
      score += node.score;

      if (node.children.length === 0) {
        if (score > bestScore) {
          bestScore = score;
          bestPath = [...path];
        }
      } else {
        for (const child of node.children) {
          traverse(child, [...path], score);
        }
      }
    };

    traverse(root, [], 0);
    return bestPath;
  }

  private pathToPlan(path: ThoughtNode[], goal: string): Plan {
    const steps: PlanStep[] = path
      .filter(node => node.action)
      .map((node, i) => ({
        id: `step-${i}`,
        action: node.action!.name,
        params: node.action!.params,
        status: 'pending' as const,
      }));

    return {
      id: `plan-${Date.now()}`,
      goal,
      steps,
      status: 'pending',
      createdAt: new Date(),
    };
  }
}

interface ThoughtNode {
  thought: string;
  children: ThoughtNode[];
  score: number;
  depth: number;
  action?: { name: string; params: Record<string, any> };
}

interface GeneratedThought {
  text: string;
  score: number;
  action: { name: string; params: Record<string, any> };
}

// ============================================
// 5. Planning Strategy Selector
// ============================================

class PlanningStrategySelector {
  private reActPlanner = new ReActPlanner();
  private planAndExecute = new PlanAndExecutePlanner();
  private treeOfThoughts = new TreeOfThoughtsPlanner();

  // Select best strategy based on context
  selectStrategy(context: PlanningContext): string {
    // Simple heuristics for strategy selection
    const goalComplexity = this.assessComplexity(context.goal);
    const toolCount = context.availableTools.length;

    if (goalComplexity === 'simple' && toolCount <= 3) {
      return 'react'; // Quick, iterative approach
    }

    if (goalComplexity === 'complex' && context.constraints.length > 0) {
      return 'plan-and-execute'; // Structured approach
    }

    if (goalComplexity === 'exploratory') {
      return 'tree-of-thoughts'; // Explore multiple paths
    }

    return 'react'; // Default
  }

  private assessComplexity(goal: string): 'simple' | 'complex' | 'exploratory' {
    const words = goal.split(' ').length;
    if (words < 5) return 'simple';
    if (goal.includes('explore') || goal.includes('find')) return 'exploratory';
    return 'complex';
  }

  // Get planner for strategy
  getPlanner(strategy: string) {
    switch (strategy) {
      case 'react':
        return this.reActPlanner;
      case 'plan-and-execute':
        return this.planAndExecute;
      case 'tree-of-thoughts':
        return this.treeOfThoughts;
      default:
        return this.reActPlanner;
    }
  }
}

// ============================================
// 6. Example Usage
// ============================================

async function examplePlanningStrategies() {
  console.log('='.repeat(50));
  console.log('🧠 AI AGENT PLANNING STRATEGIES');
  console.log('='.repeat(50));

  const context: PlanningContext = {
    goal: 'Test the login functionality with valid credentials',
    availableTools: [
      { name: 'navigate', description: 'Go to URL', parameters: { url: 'string' } },
      { name: 'fill', description: 'Fill input', parameters: { selector: 'string', value: 'string' } },
      { name: 'click', description: 'Click element', parameters: { selector: 'string' } },
      { name: 'assert', description: 'Make assertion', parameters: { type: 'string' } },
    ],
    constraints: ['Must complete within 30 seconds'],
    history: [],
  };

  const selector = new PlanningStrategySelector();
  const strategy = selector.selectStrategy(context);
  console.log(`\n📊 Selected Strategy: ${strategy}`);

  const planner = selector.getPlanner(strategy);
  const plan = await planner.plan(context);

  console.log(`\n📋 Generated Plan:`);
  console.log(`   Goal: ${plan.goal}`);
  console.log(`   Steps: ${plan.steps.length}`);
  plan.steps.forEach((step, i) => {
    console.log(`   ${i + 1}. ${step.action}(${JSON.stringify(step.params)})`);
  });
}

/**
 * EXERCISE:
 * 1. Implement LLM-based thought generation
 * 2. Add plan validation before execution
 * 3. Implement plan caching for similar goals
 * 4. Add cost estimation for plans
 * 5. Implement hybrid planning strategies
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: When should you use ReAct vs Plan-and-Execute?
 * A1: ReAct for dynamic, uncertain environments where
 *     feedback is needed. Plan-and-Execute for well-defined
 *     tasks where upfront planning is efficient.
 *
 * Q2: How do you handle planning failures?
 * A2: Implement replanning on failure, use fallback
 *     strategies, and maintain plan history for learning.
 */

/**
 * LEARNING:
 * - Different strategies suit different problems
 * - ReAct is flexible but may be inefficient
 * - Plan-and-Execute is efficient but less adaptive
 * - Tree of Thoughts explores alternatives
 *
 * ONE LINER:
 * "Planning strategies: Think before you act, but know when to adapt."
 */

export { ReActPlanner, PlanAndExecutePlanner, TreeOfThoughtsPlanner };
