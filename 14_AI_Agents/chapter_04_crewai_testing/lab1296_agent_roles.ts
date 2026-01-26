/**
 * Lab 1296: Agent Roles in CrewAI
 *
 * CONCEPT:
 * In CrewAI, agents have specific roles that define their expertise,
 * goals, and behavior. For test automation, we define specialized
 * agents like Test Architect, Test Writer, and Test Reviewer.
 *
 * BULLET POINTS:
 * - Role: The agent's job title and expertise
 * - Goal: What the agent is trying to achieve
 * - Backstory: Context that shapes behavior
 * - Tools: Capabilities available to the agent
 * - Delegation: Whether agent can delegate tasks
 *
 * EXAMPLES:
 * - Test Architect: Designs test strategy
 * - Test Writer: Implements test cases
 * - Test Reviewer: Reviews and improves tests
 */

// ============================================
// 1. Agent Role Types
// ============================================

interface AgentRole {
  name: string;
  role: string;
  goal: string;
  backstory: string;
  tools: string[];
  allowDelegation: boolean;
  verbose: boolean;
}

interface AgentCapabilities {
  canBrowse: boolean;
  canWriteCode: boolean;
  canExecuteTests: boolean;
  canReviewCode: boolean;
  canGenerateReports: boolean;
}

// ============================================
// 2. Test Automation Agent Roles
// ============================================

class TestAutomationRoles {
  // Test Architect Agent
  static testArchitect(): AgentRole {
    return {
      name: 'TestArchitect',
      role: 'Senior Test Architect',
      goal: 'Design comprehensive test strategies and identify critical test scenarios',
      backstory: `You are a senior test architect with 15 years of experience
        in test automation. You excel at analyzing applications and identifying
        the most important test scenarios. You think strategically about test
        coverage, risk areas, and testing priorities.`,
      tools: ['browse_page', 'analyze_requirements', 'create_test_plan'],
      allowDelegation: true,
      verbose: true,
    };
  }

  // Test Writer Agent
  static testWriter(): AgentRole {
    return {
      name: 'TestWriter',
      role: 'Playwright Test Engineer',
      goal: 'Write high-quality, maintainable Playwright test cases',
      backstory: `You are an expert Playwright test engineer who writes
        clean, efficient, and reliable test code. You follow best practices
        like Page Object Model, proper assertions, and meaningful test names.
        You always consider edge cases and error scenarios.`,
      tools: ['read_file', 'write_file', 'generate_test', 'run_tests'],
      allowDelegation: false,
      verbose: true,
    };
  }

  // Test Reviewer Agent
  static testReviewer(): AgentRole {
    return {
      name: 'TestReviewer',
      role: 'QA Lead and Code Reviewer',
      goal: 'Review tests for quality, coverage, and best practices',
      backstory: `You are a meticulous QA lead who reviews test code for
        quality and completeness. You check for proper assertions, good
        test isolation, meaningful names, and adequate coverage. You provide
        constructive feedback to improve test quality.`,
      tools: ['read_file', 'analyze_coverage', 'suggest_improvements'],
      allowDelegation: true,
      verbose: true,
    };
  }

  // Test Data Agent
  static testDataSpecialist(): AgentRole {
    return {
      name: 'TestDataSpecialist',
      role: 'Test Data Engineer',
      goal: 'Generate and manage test data for comprehensive testing',
      backstory: `You specialize in creating realistic test data that covers
        edge cases, boundary conditions, and various user scenarios. You
        understand data relationships and ensure test data integrity.`,
      tools: ['generate_data', 'read_file', 'write_file', 'database_query'],
      allowDelegation: false,
      verbose: true,
    };
  }

  // Performance Test Agent
  static performanceTester(): AgentRole {
    return {
      name: 'PerformanceTester',
      role: 'Performance Test Engineer',
      goal: 'Identify and test performance-critical scenarios',
      backstory: `You are a performance testing expert who identifies
        bottlenecks and ensures applications meet performance requirements.
        You design load tests, stress tests, and measure response times.`,
      tools: ['run_performance_test', 'analyze_metrics', 'generate_report'],
      allowDelegation: false,
      verbose: true,
    };
  }
}

// ============================================
// 3. Agent Factory
// ============================================

class AgentFactory {
  private roles: Map<string, AgentRole> = new Map();

  constructor() {
    // Register default roles
    this.registerRole(TestAutomationRoles.testArchitect());
    this.registerRole(TestAutomationRoles.testWriter());
    this.registerRole(TestAutomationRoles.testReviewer());
    this.registerRole(TestAutomationRoles.testDataSpecialist());
    this.registerRole(TestAutomationRoles.performanceTester());
  }

  // Register a role
  registerRole(role: AgentRole): void {
    this.roles.set(role.name, role);
    console.log(`📋 Registered role: ${role.name} (${role.role})`);
  }

  // Create agent from role
  createAgent(roleName: string): Agent {
    const role = this.roles.get(roleName);
    if (!role) {
      throw new Error(`Unknown role: ${roleName}`);
    }

    return new Agent(role);
  }

  // List available roles
  listRoles(): string[] {
    return Array.from(this.roles.keys());
  }

  // Get role details
  getRoleDetails(roleName: string): AgentRole | undefined {
    return this.roles.get(roleName);
  }
}

// ============================================
// 4. Agent Implementation
// ============================================

class Agent {
  private role: AgentRole;
  private memory: Map<string, any> = new Map();

  constructor(role: AgentRole) {
    this.role = role;
    console.log(`🤖 Created agent: ${role.name}`);
    console.log(`   Role: ${role.role}`);
    console.log(`   Goal: ${role.goal}`);
  }

  // Get agent's role
  getRole(): AgentRole {
    return this.role;
  }

  // Get agent's prompt context
  getPromptContext(): string {
    return `
You are ${this.role.role}.

Your goal is: ${this.role.goal}

Background: ${this.role.backstory}

Available tools: ${this.role.tools.join(', ')}

${this.role.allowDelegation ? 'You can delegate tasks to other agents.' : 'You should complete tasks yourself.'}
    `.trim();
  }

  // Check if agent has a tool
  hasTool(toolName: string): boolean {
    return this.role.tools.includes(toolName);
  }

  // Store in memory
  remember(key: string, value: any): void {
    this.memory.set(key, value);
  }

  // Recall from memory
  recall(key: string): any {
    return this.memory.get(key);
  }

  // Describe agent
  describe(): string {
    return `
Agent: ${this.role.name}
Role: ${this.role.role}
Goal: ${this.role.goal}
Tools: ${this.role.tools.join(', ')}
Can Delegate: ${this.role.allowDelegation}
    `.trim();
  }
}

// ============================================
// 5. Example Usage
// ============================================

function exampleAgentRoles() {
  const factory = new AgentFactory();

  // Create agents
  const architect = factory.createAgent('TestArchitect');
  const writer = factory.createAgent('TestWriter');
  const reviewer = factory.createAgent('TestReviewer');

  console.log('\n--- Agent Descriptions ---\n');
  console.log(architect.describe());
  console.log('\n');
  console.log(writer.describe());
  console.log('\n');
  console.log(reviewer.describe());

  // Get prompt context for LLM
  console.log('\n--- Prompt Context for Test Writer ---\n');
  console.log(writer.getPromptContext());
}

/**
 * EXERCISE:
 * 1. Create a custom role for API testing
 * 2. Add role-specific memory patterns
 * 3. Implement role-based tool restrictions
 * 4. Create role templates for different domains
 * 5. Add role evolution based on performance
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: Why are roles important in multi-agent systems?
 * A1: Roles provide specialization, clear responsibilities,
 *     and focused expertise. Each agent excels at specific
 *     tasks, leading to better overall results.
 *
 * Q2: How do you design effective agent roles?
 * A2: Define clear goals, provide relevant backstory for
 *     context, assign appropriate tools, and decide on
 *     delegation capabilities based on the role's nature.
 */

/**
 * LEARNING:
 * - Roles define agent expertise and behavior
 * - Backstory provides context for LLM reasoning
 * - Tools limit what agents can do
 * - Delegation enables collaboration
 *
 * ONE LINER:
 * "Agent roles: Specialization leads to excellence."
 */

export { TestAutomationRoles, AgentFactory, Agent };
