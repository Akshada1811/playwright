/**
 * Lab 1303: Complete CrewAI Test Automation System
 *
 * CONCEPT:
 * This lab combines all CrewAI concepts into a complete multi-agent
 * test automation system with specialized agents, task delegation,
 * collaboration, and output handling.
 *
 * BULLET POINTS:
 * - Multiple specialized agents working together
 * - Sequential and hierarchical processes
 * - Custom tools for test automation
 * - Output parsing and aggregation
 * - Complete test generation workflow
 *
 * EXAMPLES:
 * - Full test suite generation from requirements
 * - Automated test review and improvement
 * - Continuous test maintenance crew
 */

// ============================================
// 1. Agent Definitions
// ============================================

interface CrewAgent {
  name: string;
  role: string;
  goal: string;
  backstory: string;
  tools: string[];
}

interface CrewTask {
  id: string;
  description: string;
  agent: string;
  expectedOutput: string;
  context?: string[];
}

interface CrewConfig {
  name: string;
  agents: CrewAgent[];
  tasks: CrewTask[];
  process: 'sequential' | 'hierarchical';
  verbose: boolean;
}

// ============================================
// 2. Test Automation Crew
// ============================================

class TestAutomationCrew {
  private config: CrewConfig;
  private results: Map<string, any> = new Map();

  constructor(config: CrewConfig) {
    this.config = config;
    console.log(`\n🚀 Created Crew: ${config.name}`);
    console.log(`   Process: ${config.process}`);
    console.log(`   Agents: ${config.agents.length}`);
    console.log(`   Tasks: ${config.tasks.length}`);
  }

  // Execute the crew
  async kickoff(inputs: Record<string, any> = {}): Promise<CrewResult> {
    console.log('\n' + '='.repeat(60));
    console.log('🎬 CREW KICKOFF');
    console.log('='.repeat(60));

    const startTime = Date.now();

    if (this.config.process === 'sequential') {
      await this.executeSequential(inputs);
    } else {
      await this.executeHierarchical(inputs);
    }

    const duration = Date.now() - startTime;

    console.log('\n' + '='.repeat(60));
    console.log(`✅ CREW COMPLETED in ${(duration / 1000).toFixed(1)}s`);
    console.log('='.repeat(60));

    return {
      success: true,
      duration,
      taskResults: Object.fromEntries(this.results),
      finalOutput: this.results.get(this.config.tasks[this.config.tasks.length - 1].id),
    };
  }

  // Sequential execution
  private async executeSequential(inputs: Record<string, any>): Promise<void> {
    let context = { ...inputs };

    for (const task of this.config.tasks) {
      console.log(`\n📋 Task: ${task.description}`);

      const agent = this.config.agents.find(a => a.name === task.agent);
      if (!agent) {
        throw new Error(`Agent not found: ${task.agent}`);
      }

      console.log(`   Agent: ${agent.name} (${agent.role})`);

      // Build task context
      if (task.context) {
        task.context.forEach(ctxId => {
          if (this.results.has(ctxId)) {
            context[ctxId] = this.results.get(ctxId);
          }
        });
      }

      // Execute task (simulated)
      const result = await this.executeTask(agent, task, context);
      this.results.set(task.id, result);

      // Update context with result
      context.previousResult = result;

      console.log(`   ✅ Completed`);
    }
  }

  // Hierarchical execution
  private async executeHierarchical(inputs: Record<string, any>): Promise<void> {
    // Find manager (first agent)
    const manager = this.config.agents[0];
    const workers = this.config.agents.slice(1);

    console.log(`\n👔 Manager: ${manager.name}`);
    console.log(`   Workers: ${workers.map(w => w.name).join(', ')}`);

    // Manager assigns tasks
    for (const task of this.config.tasks) {
      // Find best worker
      const worker = this.findBestWorker(task, workers);

      console.log(`\n📋 Task: ${task.description}`);
      console.log(`   Assigned to: ${worker.name}`);

      const result = await this.executeTask(worker, task, inputs);
      this.results.set(task.id, result);

      console.log(`   ✅ Completed`);
    }
  }

  // Find best worker for task
  private findBestWorker(task: CrewTask, workers: CrewAgent[]): CrewAgent {
    // Simple matching based on task description keywords
    for (const worker of workers) {
      if (task.description.toLowerCase().includes(worker.role.toLowerCase())) {
        return worker;
      }
    }
    return workers[0]; // Default to first worker
  }

  // Execute a single task (simulated)
  private async executeTask(
    agent: CrewAgent,
    task: CrewTask,
    context: Record<string, any>
  ): Promise<any> {
    // Simulate agent thinking and execution
    await new Promise(r => setTimeout(r, 200));

    // Generate mock output based on task type
    if (task.description.includes('analyze')) {
      return {
        scenarios: [
          'Login with valid credentials',
          'Login with invalid password',
          'Login with empty fields',
          'Password reset flow',
        ],
        priority: ['Login with valid credentials', 'Login with invalid password'],
      };
    }

    if (task.description.includes('write') || task.description.includes('implement')) {
      const scenarios = context.analyze?.scenarios || ['default test'];
      return {
        tests: scenarios.map((s: string) => ({
          name: s,
          code: `test('${s}', async ({ page }) => {\n  // Test implementation\n});`,
        })),
        fileCount: scenarios.length,
      };
    }

    if (task.description.includes('review')) {
      return {
        approved: true,
        feedback: [
          { test: 'Login with valid credentials', status: 'approved' },
          { test: 'Login with invalid password', status: 'needs improvement', suggestion: 'Add more assertions' },
        ],
        overallScore: 8.5,
      };
    }

    return { completed: true, task: task.id };
  }
}

interface CrewResult {
  success: boolean;
  duration: number;
  taskResults: Record<string, any>;
  finalOutput: any;
}

// ============================================
// 3. Pre-built Crew Templates
// ============================================

class CrewTemplates {
  // Test Generation Crew
  static testGenerationCrew(targetUrl: string): CrewConfig {
    return {
      name: 'Test Generation Crew',
      process: 'sequential',
      verbose: true,
      agents: [
        {
          name: 'analyst',
          role: 'Test Analyst',
          goal: 'Analyze the application and identify test scenarios',
          backstory: 'Expert at understanding applications and finding edge cases',
          tools: ['browse_page', 'analyze_requirements'],
        },
        {
          name: 'writer',
          role: 'Test Writer',
          goal: 'Write high-quality Playwright tests',
          backstory: 'Experienced Playwright developer with clean code practices',
          tools: ['generate_test', 'write_file'],
        },
        {
          name: 'reviewer',
          role: 'Test Reviewer',
          goal: 'Ensure test quality and coverage',
          backstory: 'Meticulous QA lead focused on test reliability',
          tools: ['read_file', 'analyze_coverage'],
        },
      ],
      tasks: [
        {
          id: 'analyze',
          description: `Analyze ${targetUrl} and identify test scenarios`,
          agent: 'analyst',
          expectedOutput: 'List of test scenarios with priorities',
        },
        {
          id: 'write',
          description: 'Write Playwright tests for identified scenarios',
          agent: 'writer',
          expectedOutput: 'Playwright test files',
          context: ['analyze'],
        },
        {
          id: 'review',
          description: 'Review tests for quality and completeness',
          agent: 'reviewer',
          expectedOutput: 'Review feedback and approval',
          context: ['write'],
        },
      ],
    };
  }

  // Test Maintenance Crew
  static testMaintenanceCrew(): CrewConfig {
    return {
      name: 'Test Maintenance Crew',
      process: 'hierarchical',
      verbose: true,
      agents: [
        {
          name: 'lead',
          role: 'QA Lead',
          goal: 'Coordinate test maintenance activities',
          backstory: 'Experienced QA manager who prioritizes effectively',
          tools: ['analyze_coverage', 'assign_tasks'],
        },
        {
          name: 'fixer',
          role: 'Test Fixer',
          goal: 'Fix failing and flaky tests',
          backstory: 'Debugging expert who can fix any test issue',
          tools: ['read_file', 'write_file', 'run_tests'],
        },
        {
          name: 'optimizer',
          role: 'Test Optimizer',
          goal: 'Improve test performance and reliability',
          backstory: 'Performance expert focused on fast, stable tests',
          tools: ['analyze_performance', 'refactor_test'],
        },
      ],
      tasks: [
        {
          id: 'identify',
          description: 'Identify failing and flaky tests',
          agent: 'lead',
          expectedOutput: 'List of tests needing attention',
        },
        {
          id: 'fix',
          description: 'Fix identified test issues',
          agent: 'fixer',
          expectedOutput: 'Fixed test files',
          context: ['identify'],
        },
        {
          id: 'optimize',
          description: 'Optimize test performance',
          agent: 'optimizer',
          expectedOutput: 'Optimized tests with improved speed',
          context: ['fix'],
        },
      ],
    };
  }
}

// ============================================
// 4. Example Usage
// ============================================

async function runCompleteCrewAI() {
  // Create test generation crew
  const config = CrewTemplates.testGenerationCrew('https://example.com/login');
  const crew = new TestAutomationCrew(config);

  // Execute
  const result = await crew.kickoff({
    targetUrl: 'https://example.com/login',
    testFramework: 'playwright',
  });

  console.log('\n📊 Final Result:');
  console.log(JSON.stringify(result.finalOutput, null, 2));
}

/**
 * EXERCISE:
 * 1. Add real LLM integration
 * 2. Implement persistent crew memory
 * 3. Create crew performance analytics
 * 4. Add human-in-the-loop approval
 * 5. Implement crew versioning
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you choose between sequential and hierarchical?
 * A1: Use sequential when tasks have clear dependencies
 *     and order matters. Use hierarchical when tasks
 *     can be parallelized and need dynamic assignment.
 *
 * Q2: How do you handle agent failures in a crew?
 * A2: Implement retry logic, have backup agents,
 *     allow task reassignment, and escalate to
 *     human review for critical failures.
 */

/**
 * LEARNING:
 * - CrewAI enables multi-agent collaboration
 * - Specialized agents produce better results
 * - Process type affects execution flow
 * - Templates accelerate crew creation
 *
 * ONE LINER:
 * "CrewAI: A team of AI agents working together."
 */

export { TestAutomationCrew, CrewTemplates };
