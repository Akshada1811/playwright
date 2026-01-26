/**
 * Lab 1323: AI-Powered Requirement Analysis for Test Planning
 *
 * CONCEPT:
 * Requirement analysis uses AI to extract testable requirements
 * from various sources (documents, user stories, specs) and
 * transform them into structured test scenarios.
 *
 * BULLET POINTS:
 * - Parse requirements from multiple formats
 * - Extract testable conditions
 * - Identify acceptance criteria
 * - Detect ambiguities and gaps
 * - Generate test scenarios
 *
 * EXAMPLES:
 * - Analyze user stories for test cases
 * - Extract requirements from PRDs
 * - Identify edge cases automatically
 */

// ============================================
// 1. Requirement Types
// ============================================

interface Requirement {
  id: string;
  title: string;
  description: string;
  type: RequirementType;
  priority: Priority;
  source: string;
  acceptanceCriteria: AcceptanceCriterion[];
  dependencies: string[];
  tags: string[];
}

type RequirementType = 'functional' | 'non-functional' | 'security' | 'performance' | 'usability';
type Priority = 'critical' | 'high' | 'medium' | 'low';

interface AcceptanceCriterion {
  id: string;
  given: string;
  when: string;
  then: string;
  testable: boolean;
}

interface RequirementSource {
  type: 'user_story' | 'prd' | 'spec' | 'ticket' | 'conversation';
  content: string;
  metadata?: Record<string, any>;
}

interface AnalysisResult {
  requirements: Requirement[];
  gaps: RequirementGap[];
  ambiguities: Ambiguity[];
  suggestions: string[];
  coverage: CoverageAnalysis;
}

interface RequirementGap {
  area: string;
  description: string;
  severity: 'high' | 'medium' | 'low';
  suggestion: string;
}

interface Ambiguity {
  requirementId: string;
  text: string;
  issue: string;
  clarificationNeeded: string;
}

interface CoverageAnalysis {
  functional: number;
  nonFunctional: number;
  security: number;
  performance: number;
  usability: number;
}

// ============================================
// 2. Requirement Parser
// ============================================

class RequirementParser {
  // Parse user story format
  parseUserStory(story: string): Partial<Requirement> {
    const asMatch = story.match(/As a[n]? (.+?),/i);
    const wantMatch = story.match(/I want to (.+?),/i);
    const soMatch = story.match(/so that (.+)/i);

    const actor = asMatch?.[1] || 'user';
    const action = wantMatch?.[1] || '';
    const benefit = soMatch?.[1] || '';

    return {
      title: action || story.substring(0, 50),
      description: story,
      type: 'functional',
      acceptanceCriteria: this.extractAcceptanceCriteria(story),
      tags: [actor],
    };
  }

  // Parse Given-When-Then format
  parseGherkin(gherkin: string): AcceptanceCriterion[] {
    const criteria: AcceptanceCriterion[] = [];
    const scenarios = gherkin.split(/Scenario:/i).filter(s => s.trim());

    for (const scenario of scenarios) {
      const given = scenario.match(/Given (.+?)(?=When|$)/is)?.[1]?.trim() || '';
      const when = scenario.match(/When (.+?)(?=Then|$)/is)?.[1]?.trim() || '';
      const then = scenario.match(/Then (.+?)(?=And|$)/is)?.[1]?.trim() || '';

      if (given || when || then) {
        criteria.push({
          id: `AC-${criteria.length + 1}`,
          given,
          when,
          then,
          testable: Boolean(then),
        });
      }
    }

    return criteria;
  }

  // Extract acceptance criteria from text
  private extractAcceptanceCriteria(text: string): AcceptanceCriterion[] {
    const criteria: AcceptanceCriterion[] = [];

    // Look for numbered criteria
    const numbered = text.match(/\d+\.\s*(.+?)(?=\d+\.|$)/gs);
    if (numbered) {
      for (const item of numbered) {
        criteria.push(this.textToCriterion(item, criteria.length));
      }
    }

    // Look for bullet points
    const bullets = text.match(/[-•]\s*(.+?)(?=[-•]|$)/gs);
    if (bullets && criteria.length === 0) {
      for (const item of bullets) {
        criteria.push(this.textToCriterion(item, criteria.length));
      }
    }

    return criteria;
  }

  private textToCriterion(text: string, index: number): AcceptanceCriterion {
    return {
      id: `AC-${index + 1}`,
      given: 'the system is in normal state',
      when: text.trim(),
      then: 'the expected behavior occurs',
      testable: true,
    };
  }
}

// ============================================
// 3. Requirement Analyzer
// ============================================

class RequirementAnalyzer {
  private parser: RequirementParser;
  private llmClient: LLMClient;

  constructor(llmClient: LLMClient) {
    this.parser = new RequirementParser();
    this.llmClient = llmClient;
  }

  async analyzeSource(source: RequirementSource): Promise<AnalysisResult> {
    console.log(`   Analyzing ${source.type} source...`);

    // Extract requirements
    const requirements = await this.extractRequirements(source);

    // Find gaps
    const gaps = this.findGaps(requirements);

    // Detect ambiguities
    const ambiguities = this.detectAmbiguities(requirements);

    // Generate suggestions
    const suggestions = await this.generateSuggestions(requirements, gaps);

    // Calculate coverage
    const coverage = this.calculateCoverage(requirements);

    return {
      requirements,
      gaps,
      ambiguities,
      suggestions,
      coverage,
    };
  }

  private async extractRequirements(source: RequirementSource): Promise<Requirement[]> {
    const prompt = `Extract testable requirements from this ${source.type}:

${source.content}

For each requirement, identify:
1. A clear title
2. Detailed description
3. Type (functional/non-functional/security/performance/usability)
4. Priority (critical/high/medium/low)
5. Acceptance criteria in Given-When-Then format
6. Dependencies on other requirements
7. Relevant tags

Return as JSON array.`;

    const response = await this.llmClient.complete(prompt);

    try {
      const parsed = JSON.parse(response);
      return parsed.map((r: any, i: number) => ({
        id: `REQ-${String(i + 1).padStart(3, '0')}`,
        title: r.title || 'Untitled',
        description: r.description || '',
        type: r.type || 'functional',
        priority: r.priority || 'medium',
        source: source.type,
        acceptanceCriteria: r.acceptanceCriteria || [],
        dependencies: r.dependencies || [],
        tags: r.tags || [],
      }));
    } catch {
      // Fallback to basic parsing
      return this.basicExtraction(source);
    }
  }

  private basicExtraction(source: RequirementSource): Requirement[] {
    const requirements: Requirement[] = [];

    if (source.type === 'user_story') {
      const parsed = this.parser.parseUserStory(source.content);
      requirements.push({
        id: 'REQ-001',
        title: parsed.title || 'User Story',
        description: parsed.description || source.content,
        type: parsed.type || 'functional',
        priority: 'medium',
        source: source.type,
        acceptanceCriteria: parsed.acceptanceCriteria || [],
        dependencies: [],
        tags: parsed.tags || [],
      });
    }

    return requirements;
  }

  private findGaps(requirements: Requirement[]): RequirementGap[] {
    const gaps: RequirementGap[] = [];

    // Check for missing requirement types
    const types = new Set(requirements.map(r => r.type));

    if (!types.has('security')) {
      gaps.push({
        area: 'Security',
        description: 'No security requirements identified',
        severity: 'high',
        suggestion: 'Add authentication, authorization, and data protection requirements',
      });
    }

    if (!types.has('performance')) {
      gaps.push({
        area: 'Performance',
        description: 'No performance requirements identified',
        severity: 'medium',
        suggestion: 'Define response time, throughput, and scalability requirements',
      });
    }

    if (!types.has('usability')) {
      gaps.push({
        area: 'Usability',
        description: 'No usability requirements identified',
        severity: 'low',
        suggestion: 'Consider accessibility, user experience, and error handling',
      });
    }

    // Check for requirements without acceptance criteria
    const withoutAC = requirements.filter(r => r.acceptanceCriteria.length === 0);
    if (withoutAC.length > 0) {
      gaps.push({
        area: 'Acceptance Criteria',
        description: `${withoutAC.length} requirements lack acceptance criteria`,
        severity: 'high',
        suggestion: 'Add Given-When-Then acceptance criteria for testability',
      });
    }

    return gaps;
  }

  private detectAmbiguities(requirements: Requirement[]): Ambiguity[] {
    const ambiguities: Ambiguity[] = [];
    const vagueTerms = ['should', 'may', 'might', 'could', 'appropriate', 'reasonable', 'fast', 'slow', 'many', 'few'];

    for (const req of requirements) {
      for (const term of vagueTerms) {
        if (req.description.toLowerCase().includes(term)) {
          ambiguities.push({
            requirementId: req.id,
            text: req.description,
            issue: `Contains vague term: "${term}"`,
            clarificationNeeded: `Define specific criteria instead of "${term}"`,
          });
          break;
        }
      }

      // Check for missing quantification
      if (req.type === 'performance' && !req.description.match(/\d+/)) {
        ambiguities.push({
          requirementId: req.id,
          text: req.description,
          issue: 'Performance requirement lacks specific metrics',
          clarificationNeeded: 'Add specific numbers (e.g., "under 200ms", "99.9% uptime")',
        });
      }
    }

    return ambiguities;
  }

  private async generateSuggestions(requirements: Requirement[], gaps: RequirementGap[]): Promise<string[]> {
    const suggestions: string[] = [];

    // Based on gaps
    for (const gap of gaps) {
      suggestions.push(gap.suggestion);
    }

    // Based on requirement analysis
    const highPriority = requirements.filter(r => r.priority === 'critical' || r.priority === 'high');
    if (highPriority.length === 0) {
      suggestions.push('Consider identifying critical requirements for prioritization');
    }

    // Check for orphan requirements
    const allDeps = new Set(requirements.flatMap(r => r.dependencies));
    const reqIds = new Set(requirements.map(r => r.id));
    const missingDeps = [...allDeps].filter(d => !reqIds.has(d));
    if (missingDeps.length > 0) {
      suggestions.push(`Missing dependency requirements: ${missingDeps.join(', ')}`);
    }

    return suggestions;
  }

  private calculateCoverage(requirements: Requirement[]): CoverageAnalysis {
    const total = requirements.length || 1;
    const byType = (type: RequirementType) =>
      (requirements.filter(r => r.type === type).length / total) * 100;

    return {
      functional: byType('functional'),
      nonFunctional: byType('non-functional'),
      security: byType('security'),
      performance: byType('performance'),
      usability: byType('usability'),
    };
  }
}

// ============================================
// 4. LLM Client Interface
// ============================================

interface LLMClient {
  complete(prompt: string): Promise<string>;
}

class MockLLMClient implements LLMClient {
  async complete(prompt: string): Promise<string> {
    // Simulate LLM response
    return JSON.stringify([
      {
        title: 'User Login',
        description: 'Users can login with email and password',
        type: 'functional',
        priority: 'high',
        acceptanceCriteria: [
          { given: 'a registered user', when: 'they enter valid credentials', then: 'they are logged in' },
        ],
        dependencies: [],
        tags: ['authentication'],
      },
    ]);
  }
}

// ============================================
// 5. Example Usage
// ============================================

async function exampleRequirementAnalysis() {
  console.log('='.repeat(50));
  console.log('📋 AI REQUIREMENT ANALYSIS');
  console.log('='.repeat(50));

  const analyzer = new RequirementAnalyzer(new MockLLMClient());

  // Analyze user story
  console.log('\n1️⃣ Analyze User Story:');
  const result = await analyzer.analyzeSource({
    type: 'user_story',
    content: `As a registered user, I want to login with my email and password,
so that I can access my account securely.

Acceptance Criteria:
1. User can enter email and password
2. System validates credentials
3. User sees error for invalid credentials
4. User is redirected to dashboard on success`,
  });

  console.log(`   Requirements: ${result.requirements.length}`);
  console.log(`   Gaps: ${result.gaps.length}`);
  console.log(`   Ambiguities: ${result.ambiguities.length}`);

  // Show gaps
  console.log('\n2️⃣ Identified Gaps:');
  result.gaps.forEach(g => console.log(`   - ${g.area}: ${g.description}`));

  // Show coverage
  console.log('\n3️⃣ Coverage Analysis:');
  console.log(`   Functional: ${result.coverage.functional.toFixed(1)}%`);
  console.log(`   Security: ${result.coverage.security.toFixed(1)}%`);
  console.log(`   Performance: ${result.coverage.performance.toFixed(1)}%`);

  // Show suggestions
  console.log('\n4️⃣ Suggestions:');
  result.suggestions.forEach(s => console.log(`   - ${s}`));
}

/**
 * EXERCISE:
 * 1. Connect to real LLM (OpenAI/Anthropic)
 * 2. Parse requirements from Jira
 * 3. Add requirement traceability
 * 4. Implement requirement versioning
 * 5. Create requirement templates
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you handle ambiguous requirements?
 * A1: Detect vague terms, flag for clarification,
 *     suggest specific alternatives, and track
 *     resolution status.
 *
 * Q2: How do you ensure requirement completeness?
 * A2: Check for all requirement types, verify
 *     acceptance criteria exist, validate
 *     dependencies, and analyze coverage.
 */

/**
 * LEARNING:
 * - AI extracts requirements from text
 * - Gap analysis finds missing areas
 * - Ambiguity detection improves quality
 * - Coverage analysis ensures completeness
 *
 * ONE LINER:
 * "AI requirement analysis: From docs to testable specs."
 */

export { RequirementAnalyzer, RequirementParser };
