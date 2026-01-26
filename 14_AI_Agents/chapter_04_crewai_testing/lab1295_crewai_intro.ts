/**
 * Lab 1295: CrewAI for Test Automation
 *
 * CONCEPT:
 * CrewAI is a framework for orchestrating multiple AI agents that work together
 * as a "crew" to accomplish complex tasks. For test automation, this means
 * specialized agents for test planning, writing, execution, and analysis.
 *
 * BULLET POINTS:
 * - Agents: Specialized AI workers with specific roles
 * - Tasks: Discrete units of work assigned to agents
 * - Crews: Teams of agents working together
 * - Tools: Capabilities agents can use (browser, API, etc.)
 * - Process: Sequential or hierarchical task execution
 *
 * EXAMPLES:
 * - Test Planner Agent + Test Writer Agent + Test Reviewer Agent
 * - Bug Analyzer Agent + Fix Suggester Agent
 * - Coverage Analyzer Agent + Gap Filler Agent
 */

// ============================================
// 1. Agent Definition
// ============================================

interface AgentConfig {
  role: string;
  goal: string;
  backstory: string;
  tools: string[];
  verbose: boolean;
  allowDelegation: boolean;
}

interface TaskConfig {
  description: string;
  expectedOutput: string;
  agent: Agent;
}

interface CrewConfig {
  agents: Agent[];
  tasks: Task[];
  process: 'sequential' | 'hierarchical';
  verbose: boolean;
}

// ============================================
// 2. Agent Class
// ============================================

class Agent {
  role: string;
  goal: string;
  backstory: string;
  tools: string[];
  verbose: boolean;
  allowDelegation: boolean;

  constructor(config: AgentConfig) {
    this.role = config.role;
    this.goal = config.goal;
    this.backstory = config.backstory;
    this.tools = config.tools;
    this.verbose = config.verbose;
    this.allowDelegation = config.allowDelegation;
  }

  async execute(task: string): Promise<string> {
    console.log(`🤖 [${this.role}] Executing: ${task.substring(0, 50)}...`);

    // In production, this would call an LLM with the agent's context
    // Mock execution for demonstration
    return `Result from ${this.role}: Task completed successfully`;
  }
}

// ============================================
// 3. Task Class
// ============================================

class Task {
  description: string;
  expectedOutput: string;
  agent: Agent;
  result?: string;

  constructor(config: TaskConfig) {
    this.description = config.description;
    this.expectedOutput = config.expectedOutput;
    this.agent = config.agent;
  }

  async execute(): Promise<string> {
    console.log(`📋 Task: ${this.description.substring(0, 50)}...`);
    this.result = await this.agent.execute(this.description);
    return this.result;
  }
}

// ============================================
// 4. Crew Class
// ============================================

class Crew {
  agents: Agent[];
  tasks: Task[];
  process: 'sequential' | 'hierarchical';
  verbose: boolean;

  constructor(config: CrewConfig) {
    this.agents = config.agents;
    this.tasks = config.tasks;
    this.process = config.process;
    this.verbose = config.verbose;
  }

  async kickoff(): Promise<Map<string, string>> {
    console.log(`\n🚀 Starting Crew with ${this.agents.length} agents and ${this.tasks.length} tasks`);
    console.log(`   Process: ${this.process}\n`);

    const results = new Map<string, string>();

    if (this.process === 'sequential') {
      for (const task of this.tasks) {
        const result = await task.execute();
        results.set(task.description, result);
        console.log(`   ✅ Completed: ${task.description.substring(0, 30)}...\n`);
      }
    } else {
      // Hierarchical: Manager agent delegates to workers
      // Simplified implementation
      const managerAgent = this.agents[0];
      console.log(`👔 Manager: ${managerAgent.role}`);

      for (const task of this.tasks) {
        const result = await task.execute();
        results.set(task.description, result);
      }
    }

    console.log('🏁 Crew completed all tasks\n');
    return results;
  }
}

// ============================================
// 5. Test Automation Crew Example
// ============================================

function createTestAutomationCrew(): Crew {
  // Define specialized agents
  const testPlanner = new Agent({
    role: 'Test Planner',
    goal: 'Analyze requirements and create comprehensive test plans',
    backstory: 'Expert QA architect with 15 years of experience in test strategy',
    tools: ['requirement_reader', 'coverage_analyzer'],
    verbose: true,
    allowDelegation: true,
  });

  const testWriter = new Agent({
    role: 'Test Writer',
    goal: 'Write high-quality, maintainable Playwright tests',
    backstory: 'Senior automation engineer specializing in Playwright and TypeScript',
    tools: ['code_generator', 'playwright_api'],
    verbose: true,
    allowDelegation: false,
  });

  const testReviewer = new Agent({
    role: 'Test Reviewer',
    goal: 'Review tests for quality, coverage, and best practices',
    backstory: 'Code review expert focused on test automation standards',
    tools: ['code_analyzer', 'coverage_checker'],
    verbose: true,
    allowDelegation: false,
  });

  // Define tasks
  const planningTask = new Task({
    description: 'Analyze the login feature requirements and create a test plan covering positive, negative, and edge cases',
    expectedOutput: 'A detailed test plan with test case descriptions and priorities',
    agent: testPlanner,
  });

  const writingTask = new Task({
    description: 'Write Playwright tests based on the test plan for the login feature',
    expectedOutput: 'Complete Playwright test file with all test cases implemented',
    agent: testWriter,
  });

  const reviewTask = new Task({
    description: 'Review the written tests for code quality, coverage gaps, and best practices',
    expectedOutput: 'Review report with suggestions and approval status',
    agent: testReviewer,
  });

  // Create the crew
  return new Crew({
    agents: [testPlanner, testWriter, testReviewer],
    tasks: [planningTask, writingTask, reviewTask],
    process: 'sequential',
    verbose: true,
  });
}

// ============================================
// 6. Bug Analysis Crew Example
// ============================================

function createBugAnalysisCrew(bugReport: string): Crew {
  const bugAnalyzer = new Agent({
    role: 'Bug Analyzer',
    goal: 'Analyze bug reports and identify root causes',
    backstory: 'Debugging expert with deep knowledge of web applications',
    tools: ['log_analyzer', 'stack_trace_parser'],
    verbose: true,
    allowDelegation: true,
  });

  const fixSuggester = new Agent({
    role: 'Fix Suggester',
    goal: 'Suggest code fixes based on bug analysis',
    backstory: 'Senior developer experienced in fixing complex bugs',
    tools: ['code_search', 'patch_generator'],
    verbose: true,
    allowDelegation: false,
  });

  const analyzeTask = new Task({
    description: `Analyze this bug report and identify the root cause: ${bugReport}`,
    expectedOutput: 'Root cause analysis with affected components',
    agent: bugAnalyzer,
  });

  const suggestTask = new Task({
    description: 'Based on the root cause analysis, suggest a code fix',
    expectedOutput: 'Code patch or fix suggestion with explanation',
    agent: fixSuggester,
  });

  return new Crew({
    agents: [bugAnalyzer, fixSuggester],
    tasks: [analyzeTask, suggestTask],
    process: 'sequential',
    verbose: true,
  });
}

// ============================================
// 7. Usage Example
// ============================================

async function runTestAutomationCrew() {
  console.log('='.repeat(60));
  console.log('TEST AUTOMATION CREW');
  console.log('='.repeat(60));

  const crew = createTestAutomationCrew();
  const results = await crew.kickoff();

  console.log('📊 Results:');
  results.forEach((result, task) => {
    console.log(`\n📋 ${task.substring(0, 40)}...`);
    console.log(`   ${result}`);
  });
}

async function runBugAnalysisCrew() {
  console.log('\n' + '='.repeat(60));
  console.log('BUG ANALYSIS CREW');
  console.log('='.repeat(60));

  const bugReport = 'Login button not responding after entering invalid credentials twice';
  const crew = createBugAnalysisCrew(bugReport);
  const results = await crew.kickoff();

  console.log('📊 Results:');
  results.forEach((result, task) => {
    console.log(`\n📋 ${task.substring(0, 40)}...`);
    console.log(`   ${result}`);
  });
}

/**
 * EXERCISE:
 * 1. Create a crew for test coverage analysis
 * 2. Add tools that integrate with Playwright
 * 3. Implement hierarchical process with a manager agent
 * 4. Create a crew for API test generation
 * 5. Add memory to agents for context retention
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What's the difference between sequential and hierarchical process?
 * A1: Sequential executes tasks in order. Hierarchical has a manager
 *     agent that delegates tasks to workers based on their skills.
 *
 * Q2: How do agents communicate in CrewAI?
 * A2: Through task outputs. One agent's output becomes context for
 *     the next agent's task. Delegation allows direct handoffs.
 */

/**
 * LEARNING:
 * - CrewAI orchestrates multiple specialized AI agents
 * - Each agent has a role, goal, and set of tools
 * - Tasks are assigned to agents based on their expertise
 * - Sequential process is simpler; hierarchical is more flexible
 *
 * ONE LINER:
 * "CrewAI: A team of AI agents working together on testing."
 */

export { Agent, Task, Crew, createTestAutomationCrew, createBugAnalysisCrew };
