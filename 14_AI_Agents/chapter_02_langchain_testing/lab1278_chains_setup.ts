/**
 * Lab 1278: LangChain Chains Setup
 *
 * CONCEPT:
 * Chains in LangChain connect multiple components (prompts, LLMs, tools)
 * into a sequence. For test automation, chains can analyze requirements,
 * generate tests, and validate results in a single flow.
 *
 * BULLET POINTS:
 * - LLMChain: Basic prompt + LLM combination
 * - SequentialChain: Multiple chains in sequence
 * - RouterChain: Dynamic routing based on input
 * - TransformChain: Data transformation between steps
 * - Custom chains: Build your own chain logic
 *
 * EXAMPLES:
 * - Chain that analyzes a page and generates tests
 * - Chain that reviews code and suggests improvements
 * - Chain that converts requirements to test scenarios
 */

// ============================================
// 1. Chain Types (LangChain-style)
// ============================================

interface ChainInput {
  [key: string]: any;
}

interface ChainOutput {
  [key: string]: any;
}

interface Chain {
  name: string;
  inputKeys: string[];
  outputKeys: string[];
  call(input: ChainInput): Promise<ChainOutput>;
}

// ============================================
// 2. LLM Chain (Basic)
// ============================================

class LLMChain implements Chain {
  name: string;
  inputKeys: string[];
  outputKeys: string[];
  private promptTemplate: string;
  private llm: MockLLM;

  constructor(config: {
    name: string;
    promptTemplate: string;
    inputKeys: string[];
    outputKey: string;
    llm: MockLLM;
  }) {
    this.name = config.name;
    this.promptTemplate = config.promptTemplate;
    this.inputKeys = config.inputKeys;
    this.outputKeys = [config.outputKey];
    this.llm = config.llm;
  }

  async call(input: ChainInput): Promise<ChainOutput> {
    // Validate input
    for (const key of this.inputKeys) {
      if (!(key in input)) {
        throw new Error(`Missing input key: ${key}`);
      }
    }

    // Format prompt
    let prompt = this.promptTemplate;
    for (const [key, value] of Object.entries(input)) {
      prompt = prompt.replace(`{${key}}`, String(value));
    }

    console.log(`🔗 ${this.name}: Processing...`);

    // Call LLM
    const response = await this.llm.generate(prompt);

    return { [this.outputKeys[0]]: response };
  }
}

// ============================================
// 3. Sequential Chain
// ============================================

class SequentialChain implements Chain {
  name: string;
  inputKeys: string[];
  outputKeys: string[];
  private chains: Chain[];

  constructor(config: {
    name: string;
    chains: Chain[];
    inputKeys: string[];
    outputKeys: string[];
  }) {
    this.name = config.name;
    this.chains = config.chains;
    this.inputKeys = config.inputKeys;
    this.outputKeys = config.outputKeys;
  }

  async call(input: ChainInput): Promise<ChainOutput> {
    console.log(`\n🔗 Sequential Chain: ${this.name}`);
    console.log('='.repeat(40));

    let currentInput = { ...input };

    for (const chain of this.chains) {
      console.log(`\n  → Running: ${chain.name}`);
      const output = await chain.call(currentInput);

      // Merge output into input for next chain
      currentInput = { ...currentInput, ...output };
    }

    // Return only specified output keys
    const result: ChainOutput = {};
    for (const key of this.outputKeys) {
      if (key in currentInput) {
        result[key] = currentInput[key];
      }
    }

    console.log('\n' + '='.repeat(40));
    console.log(`✅ Sequential Chain completed`);

    return result;
  }
}

// ============================================
// 4. Transform Chain
// ============================================

class TransformChain implements Chain {
  name: string;
  inputKeys: string[];
  outputKeys: string[];
  private transformFn: (input: ChainInput) => ChainOutput;

  constructor(config: {
    name: string;
    inputKeys: string[];
    outputKeys: string[];
    transform: (input: ChainInput) => ChainOutput;
  }) {
    this.name = config.name;
    this.inputKeys = config.inputKeys;
    this.outputKeys = config.outputKeys;
    this.transformFn = config.transform;
  }

  async call(input: ChainInput): Promise<ChainOutput> {
    console.log(`🔄 Transform: ${this.name}`);
    return this.transformFn(input);
  }
}

// ============================================
// 5. Mock LLM for Testing
// ============================================

class MockLLM {
  private responses: Map<string, string> = new Map();

  constructor() {
    // Setup default responses
    this.responses.set('analyze', JSON.stringify({
      scenarios: ['Login success', 'Login failure', 'Password reset'],
    }));
    this.responses.set('generate', `
test('user login', async ({ page }) => {
  await page.goto('/login');
  await page.fill('#email', 'test@example.com');
  await page.fill('#password', 'password123');
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL('/dashboard');
});
    `.trim());
  }

  async generate(prompt: string): Promise<string> {
    // Simulate LLM delay
    await new Promise(r => setTimeout(r, 100));

    // Return mock response based on prompt content
    if (prompt.includes('analyze') || prompt.includes('scenarios')) {
      return this.responses.get('analyze')!;
    }
    if (prompt.includes('generate') || prompt.includes('test')) {
      return this.responses.get('generate')!;
    }

    return 'Mock LLM response';
  }
}

// ============================================
// 6. Test Automation Chains
// ============================================

function createTestGenerationChain(): SequentialChain {
  const llm = new MockLLM();

  // Chain 1: Analyze page
  const analyzeChain = new LLMChain({
    name: 'AnalyzeChain',
    promptTemplate: `Analyze the page at {url} and identify test scenarios.
    Focus on: {focus_areas}
    Return a JSON array of scenarios.`,
    inputKeys: ['url', 'focus_areas'],
    outputKey: 'scenarios',
    llm,
  });

  // Chain 2: Transform scenarios to structured format
  const transformChain = new TransformChain({
    name: 'TransformScenarios',
    inputKeys: ['scenarios'],
    outputKeys: ['structured_scenarios'],
    transform: (input) => {
      try {
        const parsed = JSON.parse(input.scenarios);
        return {
          structured_scenarios: parsed.scenarios.map((s: string, i: number) => ({
            id: `scenario-${i + 1}`,
            name: s,
            priority: i === 0 ? 'high' : 'medium',
          })),
        };
      } catch {
        return { structured_scenarios: [] };
      }
    },
  });

  // Chain 3: Generate tests
  const generateChain = new LLMChain({
    name: 'GenerateTestsChain',
    promptTemplate: `Generate Playwright tests for these scenarios:
    {structured_scenarios}
    URL: {url}`,
    inputKeys: ['structured_scenarios', 'url'],
    outputKey: 'test_code',
    llm,
  });

  // Combine into sequential chain
  return new SequentialChain({
    name: 'TestGenerationPipeline',
    chains: [analyzeChain, transformChain, generateChain],
    inputKeys: ['url', 'focus_areas'],
    outputKeys: ['scenarios', 'structured_scenarios', 'test_code'],
  });
}

// ============================================
// 7. Example Usage
// ============================================

async function exampleChainsSetup() {
  // Create the chain
  const chain = createTestGenerationChain();

  // Run the chain
  const result = await chain.call({
    url: 'https://example.com/login',
    focus_areas: 'authentication, form validation, error handling',
  });

  console.log('\n📊 Chain Results:');
  console.log('Scenarios:', result.scenarios);
  console.log('Structured:', JSON.stringify(result.structured_scenarios, null, 2));
  console.log('Test Code:', result.test_code);
}

/**
 * EXERCISE:
 * 1. Create a chain for test review and improvement
 * 2. Add error handling chain for failures
 * 3. Implement caching for chain results
 * 4. Create a router chain for different test types
 * 5. Add chain visualization/debugging
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What is the benefit of using chains?
 * A1: Chains modularize LLM workflows, enable reuse,
 *     make debugging easier, and allow composition
 *     of complex multi-step processes.
 *
 * Q2: How do you handle errors in chains?
 * A2: Implement try-catch in each chain, use fallback
 *     chains for failures, log intermediate results,
 *     and provide meaningful error messages.
 */

/**
 * LEARNING:
 * - Chains connect LLM calls into workflows
 * - Sequential chains pass data between steps
 * - Transform chains modify data format
 * - Chains enable modular, reusable AI logic
 *
 * ONE LINER:
 * "Chains: Connect LLM calls into powerful workflows."
 */

export { LLMChain, SequentialChain, TransformChain, createTestGenerationChain };
