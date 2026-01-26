/**
 * Lab 1322: AI Test Planning Agents Introduction
 *
 * CONCEPT:
 * Test planning agents use AI to analyze requirements, identify test scenarios,
 * estimate effort, and create comprehensive test plans. They automate the
 * traditionally manual process of test planning.
 *
 * BULLET POINTS:
 * - Requirement analysis: Extract testable requirements from docs
 * - Scenario generation: Create test scenarios from requirements
 * - Coverage mapping: Map tests to requirements
 * - Effort estimation: Predict time needed for testing
 * - Risk assessment: Identify high-risk areas needing more tests
 *
 * EXAMPLES:
 * - Generate test plan from user stories
 * - Identify missing test coverage
 * - Prioritize tests by risk
 */

// ============================================
// 1. Requirement Analyzer Agent
// ============================================

interface Requirement {
  id: string;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  type: 'functional' | 'non-functional' | 'security' | 'performance';
}

interface TestScenario {
  id: string;
  requirementId: string;
  title: string;
  steps: string[];
  expectedResult: string;
  priority: 'high' | 'medium' | 'low';
  estimatedTime: number; // minutes
}

class RequirementAnalyzerAgent {
  private llmClient: any; // Would be OpenAI, Anthropic, etc.

  constructor(llmClient: any) {
    this.llmClient = llmClient;
  }

  async analyzeRequirements(document: string): Promise<Requirement[]> {
    const prompt = `Analyze the following document and extract testable requirements.
For each requirement, provide:
- A unique ID (REQ-001, REQ-002, etc.)
- A clear title
- A detailed description
- Priority (high/medium/low)
- Type (functional/non-functional/security/performance)

Document:
${document}

Return as JSON array.`;

    const response = await this.llmClient.chat(prompt);
    return JSON.parse(response);
  }

  async generateTestScenarios(requirement: Requirement): Promise<TestScenario[]> {
    const prompt = `Generate test scenarios for this requirement:

Requirement: ${requirement.title}
Description: ${requirement.description}
Type: ${requirement.type}

For each scenario, provide:
- Unique ID (TS-001, TS-002, etc.)
- Clear title
- Step-by-step test steps
- Expected result
- Priority based on requirement priority
- Estimated time in minutes

Include:
- Happy path scenarios
- Edge cases
- Error scenarios
- Boundary conditions

Return as JSON array.`;

    const response = await this.llmClient.chat(prompt);
    const scenarios = JSON.parse(response);

    return scenarios.map((s: any) => ({
      ...s,
      requirementId: requirement.id,
    }));
  }
}

// ============================================
// 2. Test Plan Generator Agent
// ============================================

interface TestPlan {
  id: string;
  title: string;
  scope: string;
  objectives: string[];
  requirements: Requirement[];
  scenarios: TestScenario[];
  schedule: TestSchedule;
  resources: Resource[];
  risks: Risk[];
  coverage: CoverageMatrix;
}

interface TestSchedule {
  startDate: Date;
  endDate: Date;
  phases: Phase[];
  totalEffort: number; // hours
}

interface Phase {
  name: string;
  startDate: Date;
  endDate: Date;
  scenarios: string[]; // scenario IDs
}

interface Resource {
  role: string;
  count: number;
  skills: string[];
}

interface Risk {
  id: string;
  description: string;
  probability: 'high' | 'medium' | 'low';
  impact: 'high' | 'medium' | 'low';
  mitigation: string;
}

interface CoverageMatrix {
  requirementsCovered: number;
  totalRequirements: number;
  coveragePercentage: number;
  gaps: string[];
}

class TestPlanGeneratorAgent {
  private requirementAnalyzer: RequirementAnalyzerAgent;
  private llmClient: any;

  constructor(llmClient: any) {
    this.llmClient = llmClient;
    this.requirementAnalyzer = new RequirementAnalyzerAgent(llmClient);
  }

  async generateTestPlan(
    projectName: string,
    requirementsDoc: string,
    constraints: { startDate: Date; teamSize: number }
  ): Promise<TestPlan> {
    console.log('📋 Analyzing requirements...');
    const requirements = await this.requirementAnalyzer.analyzeRequirements(requirementsDoc);

    console.log('🎯 Generating test scenarios...');
    const allScenarios: TestScenario[] = [];
    for (const req of requirements) {
      const scenarios = await this.requirementAnalyzer.generateTestScenarios(req);
      allScenarios.push(...scenarios);
    }

    console.log('📅 Creating schedule...');
    const schedule = this.createSchedule(allScenarios, constraints);

    console.log('⚠️ Assessing risks...');
    const risks = await this.assessRisks(requirements, allScenarios);

    console.log('📊 Calculating coverage...');
    const coverage = this.calculateCoverage(requirements, allScenarios);

    return {
      id: `TP-${Date.now()}`,
      title: `Test Plan: ${projectName}`,
      scope: `Comprehensive testing of ${projectName}`,
      objectives: [
        'Verify all functional requirements',
        'Validate non-functional requirements',
        'Ensure security compliance',
        'Confirm performance benchmarks',
      ],
      requirements,
      scenarios: allScenarios,
      schedule,
      resources: this.calculateResources(allScenarios, constraints.teamSize),
      risks,
      coverage,
    };
  }

  private createSchedule(
    scenarios: TestScenario[],
    constraints: { startDate: Date; teamSize: number }
  ): TestSchedule {
    const totalMinutes = scenarios.reduce((sum, s) => sum + s.estimatedTime, 0);
    const totalHours = totalMinutes / 60;
    const daysNeeded = Math.ceil(totalHours / (constraints.teamSize * 6)); // 6 productive hours/day

    const endDate = new Date(constraints.startDate);
    endDate.setDate(endDate.getDate() + daysNeeded);

    // Group scenarios by priority for phases
    const highPriority = scenarios.filter(s => s.priority === 'high');
    const mediumPriority = scenarios.filter(s => s.priority === 'medium');
    const lowPriority = scenarios.filter(s => s.priority === 'low');

    return {
      startDate: constraints.startDate,
      endDate,
      totalEffort: totalHours,
      phases: [
        {
          name: 'Critical Path Testing',
          startDate: constraints.startDate,
          endDate: new Date(constraints.startDate.getTime() + daysNeeded * 0.4 * 86400000),
          scenarios: highPriority.map(s => s.id),
        },
        {
          name: 'Core Functionality Testing',
          startDate: new Date(constraints.startDate.getTime() + daysNeeded * 0.4 * 86400000),
          endDate: new Date(constraints.startDate.getTime() + daysNeeded * 0.8 * 86400000),
          scenarios: mediumPriority.map(s => s.id),
        },
        {
          name: 'Extended Testing',
          startDate: new Date(constraints.startDate.getTime() + daysNeeded * 0.8 * 86400000),
          endDate,
          scenarios: lowPriority.map(s => s.id),
        },
      ],
    };
  }

  private async assessRisks(
    requirements: Requirement[],
    scenarios: TestScenario[]
  ): Promise<Risk[]> {
    const risks: Risk[] = [];

    // Check for high-priority requirements with few tests
    for (const req of requirements.filter(r => r.priority === 'high')) {
      const testCount = scenarios.filter(s => s.requirementId === req.id).length;
      if (testCount < 3) {
        risks.push({
          id: `RISK-${risks.length + 1}`,
          description: `High-priority requirement "${req.title}" has only ${testCount} test scenarios`,
          probability: 'medium',
          impact: 'high',
          mitigation: 'Add more test scenarios for comprehensive coverage',
        });
      }
    }

    // Check for security requirements
    const securityReqs = requirements.filter(r => r.type === 'security');
    if (securityReqs.length === 0) {
      risks.push({
        id: `RISK-${risks.length + 1}`,
        description: 'No explicit security requirements identified',
        probability: 'high',
        impact: 'high',
        mitigation: 'Review requirements for security considerations',
      });
    }

    return risks;
  }

  private calculateCoverage(
    requirements: Requirement[],
    scenarios: TestScenario[]
  ): CoverageMatrix {
    const coveredReqs = new Set(scenarios.map(s => s.requirementId));
    const gaps = requirements
      .filter(r => !coveredReqs.has(r.id))
      .map(r => r.title);

    return {
      requirementsCovered: coveredReqs.size,
      totalRequirements: requirements.length,
      coveragePercentage: (coveredReqs.size / requirements.length) * 100,
      gaps,
    };
  }

  private calculateResources(scenarios: TestScenario[], teamSize: number): Resource[] {
    return [
      { role: 'Test Lead', count: 1, skills: ['Test planning', 'Risk assessment'] },
      { role: 'Senior QA', count: Math.ceil(teamSize * 0.3), skills: ['Automation', 'API testing'] },
      { role: 'QA Engineer', count: Math.ceil(teamSize * 0.7), skills: ['Manual testing', 'Bug reporting'] },
    ];
  }
}

// ============================================
// 3. Example Usage
// ============================================

async function demonstrateTestPlanningAgent() {
  // Mock LLM client
  const mockLLM = {
    chat: async (prompt: string) => {
      // In production, this would call OpenAI/Anthropic
      console.log('🤖 LLM processing...');
      return JSON.stringify([
        {
          id: 'REQ-001',
          title: 'User Login',
          description: 'Users can login with email and password',
          priority: 'high',
          type: 'functional',
        },
      ]);
    },
  };

  const agent = new TestPlanGeneratorAgent(mockLLM);

  const testPlan = await agent.generateTestPlan(
    'E-Commerce Platform',
    'Users should be able to login, browse products, add to cart, and checkout.',
    { startDate: new Date(), teamSize: 5 }
  );

  console.log('\n📋 Generated Test Plan:');
  console.log(`   Title: ${testPlan.title}`);
  console.log(`   Requirements: ${testPlan.requirements.length}`);
  console.log(`   Scenarios: ${testPlan.scenarios.length}`);
  console.log(`   Coverage: ${testPlan.coverage.coveragePercentage}%`);
  console.log(`   Risks: ${testPlan.risks.length}`);
}

/**
 * EXERCISE:
 * 1. Connect to a real LLM (OpenAI, Anthropic)
 * 2. Parse requirements from Jira/Confluence
 * 3. Generate test cases in Playwright format
 * 4. Export test plan to Excel/PDF
 * 5. Integrate with test management tools
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How does AI improve test planning?
 * A1: AI can analyze requirements faster, identify edge cases
 *     humans might miss, and generate comprehensive test scenarios
 *     automatically.
 *
 * Q2: What are the limitations of AI test planning?
 * A2: AI may miss domain-specific knowledge, generate redundant
 *     tests, or misunderstand complex requirements. Human review
 *     is still essential.
 */

/**
 * LEARNING:
 * - AI agents can automate test planning tasks
 * - Requirement analysis extracts testable items
 * - Coverage mapping ensures completeness
 * - Risk assessment prioritizes testing effort
 *
 * ONE LINER:
 * "AI test planning: From requirements to test plan in minutes."
 */

export { RequirementAnalyzerAgent, TestPlanGeneratorAgent };
