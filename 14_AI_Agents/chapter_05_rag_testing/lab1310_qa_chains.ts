/**
 * Lab 1310: RAG QA Chains for Test Automation
 *
 * CONCEPT:
 * QA chains combine retrieval with LLM generation to answer
 * questions about test documentation, generate tests from
 * requirements, and provide test automation assistance.
 *
 * BULLET POINTS:
 * - Stuff chain: Put all context in prompt
 * - Map-reduce: Process chunks separately
 * - Refine: Iteratively improve answer
 * - Conversational: Maintain chat history
 * - Custom chains: Domain-specific logic
 *
 * EXAMPLES:
 * - Answer questions about test coverage
 * - Generate tests from requirements
 * - Explain test failures
 */

// ============================================
// 1. Chain Types
// ============================================

interface ChainInput {
  question: string;
  context?: string[];
  history?: ChatMessage[];
}

interface ChainOutput {
  answer: string;
  sources: string[];
  confidence: number;
  metadata?: Record<string, any>;
}

interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface RetrievedDocument {
  content: string;
  metadata: Record<string, any>;
  score: number;
}

// ============================================
// 2. Base QA Chain
// ============================================

abstract class BaseQAChain {
  protected llm: MockLLM;
  protected retriever: MockRetriever;

  constructor(llm: MockLLM, retriever: MockRetriever) {
    this.llm = llm;
    this.retriever = retriever;
  }

  abstract run(input: ChainInput): Promise<ChainOutput>;

  // Format documents for prompt
  protected formatDocuments(docs: RetrievedDocument[]): string {
    return docs.map((doc, i) =>
      `[Document ${i + 1}]\n${doc.content}\n`
    ).join('\n');
  }

  // Extract sources from documents
  protected extractSources(docs: RetrievedDocument[]): string[] {
    return docs.map(doc => doc.metadata.source || doc.metadata.id || 'unknown');
  }
}

// ============================================
// 3. Stuff Documents Chain
// ============================================

class StuffDocumentsChain extends BaseQAChain {
  async run(input: ChainInput): Promise<ChainOutput> {
    console.log(`   [Stuff] Processing question: "${input.question.substring(0, 30)}..."`);

    // Retrieve relevant documents
    const docs = await this.retriever.retrieve(input.question);
    console.log(`   Retrieved ${docs.length} documents`);

    // Stuff all documents into prompt
    const context = this.formatDocuments(docs);

    const prompt = `
Answer the question based on the following context. If the answer is not in the context, say "I don't have enough information."

Context:
${context}

Question: ${input.question}

Answer:`;

    const answer = await this.llm.generate(prompt);

    return {
      answer,
      sources: this.extractSources(docs),
      confidence: this.calculateConfidence(docs),
    };
  }

  private calculateConfidence(docs: RetrievedDocument[]): number {
    if (docs.length === 0) return 0;
    return docs.reduce((sum, doc) => sum + doc.score, 0) / docs.length;
  }
}

// ============================================
// 4. Map-Reduce Chain
// ============================================

class MapReduceChain extends BaseQAChain {
  async run(input: ChainInput): Promise<ChainOutput> {
    console.log(`   [MapReduce] Processing question`);

    // Retrieve documents
    const docs = await this.retriever.retrieve(input.question);
    console.log(`   Retrieved ${docs.length} documents`);

    // Map: Generate answer from each document
    console.log(`   Mapping over ${docs.length} documents`);
    const partialAnswers: string[] = [];

    for (const doc of docs) {
      const mapPrompt = `
Based on this document, answer the question if possible:

Document: ${doc.content}

Question: ${input.question}

Partial Answer:`;

      const partial = await this.llm.generate(mapPrompt);
      if (partial && !partial.includes("don't have")) {
        partialAnswers.push(partial);
      }
    }

    // Reduce: Combine partial answers
    console.log(`   Reducing ${partialAnswers.length} partial answers`);

    const reducePrompt = `
Combine these partial answers into a comprehensive final answer:

Partial Answers:
${partialAnswers.map((a, i) => `${i + 1}. ${a}`).join('\n')}

Question: ${input.question}

Final Answer:`;

    const answer = await this.llm.generate(reducePrompt);

    return {
      answer,
      sources: this.extractSources(docs),
      confidence: partialAnswers.length / docs.length,
      metadata: { partialAnswers: partialAnswers.length },
    };
  }
}

// ============================================
// 5. Refine Chain
// ============================================

class RefineChain extends BaseQAChain {
  async run(input: ChainInput): Promise<ChainOutput> {
    console.log(`   [Refine] Processing question`);

    // Retrieve documents
    const docs = await this.retriever.retrieve(input.question);
    console.log(`   Retrieved ${docs.length} documents`);

    // Start with first document
    let currentAnswer = '';

    for (let i = 0; i < docs.length; i++) {
      const doc = docs[i];
      console.log(`   Refining with document ${i + 1}/${docs.length}`);

      if (i === 0) {
        // Initial answer
        const initialPrompt = `
Answer the question based on this context:

Context: ${doc.content}

Question: ${input.question}

Answer:`;

        currentAnswer = await this.llm.generate(initialPrompt);
      } else {
        // Refine answer
        const refinePrompt = `
You have an existing answer to a question. Refine it using the new context if relevant.

Existing Answer: ${currentAnswer}

New Context: ${doc.content}

Question: ${input.question}

Refined Answer:`;

        currentAnswer = await this.llm.generate(refinePrompt);
      }
    }

    return {
      answer: currentAnswer,
      sources: this.extractSources(docs),
      confidence: 0.8,
      metadata: { refinements: docs.length },
    };
  }
}

// ============================================
// 6. Conversational QA Chain
// ============================================

class ConversationalQAChain extends BaseQAChain {
  private history: ChatMessage[] = [];

  async run(input: ChainInput): Promise<ChainOutput> {
    console.log(`   [Conversational] Processing with ${this.history.length} history messages`);

    // Condense question with history
    const condensedQuestion = await this.condenseQuestion(input.question);
    console.log(`   Condensed: "${condensedQuestion.substring(0, 30)}..."`);

    // Retrieve with condensed question
    const docs = await this.retriever.retrieve(condensedQuestion);

    // Generate answer with history context
    const prompt = this.buildConversationalPrompt(input.question, docs);
    const answer = await this.llm.generate(prompt);

    // Update history
    this.history.push({ role: 'user', content: input.question });
    this.history.push({ role: 'assistant', content: answer });

    return {
      answer,
      sources: this.extractSources(docs),
      confidence: 0.85,
      metadata: { historyLength: this.history.length },
    };
  }

  private async condenseQuestion(question: string): Promise<string> {
    if (this.history.length === 0) return question;

    const historyText = this.history
      .slice(-4) // Last 2 exchanges
      .map(m => `${m.role}: ${m.content}`)
      .join('\n');

    const prompt = `
Given the conversation history and follow-up question, rephrase the follow-up as a standalone question.

History:
${historyText}

Follow-up: ${question}

Standalone question:`;

    return this.llm.generate(prompt);
  }

  private buildConversationalPrompt(question: string, docs: RetrievedDocument[]): string {
    const context = this.formatDocuments(docs);
    const historyText = this.history
      .slice(-4)
      .map(m => `${m.role}: ${m.content}`)
      .join('\n');

    return `
You are a helpful test automation assistant. Answer based on the context and conversation history.

Context:
${context}

Conversation History:
${historyText}

Question: ${question}

Answer:`;
  }

  clearHistory(): void {
    this.history = [];
  }
}

// ============================================
// 7. Test Generation Chain
// ============================================

class TestGenerationChain extends BaseQAChain {
  async run(input: ChainInput): Promise<ChainOutput> {
    console.log(`   [TestGen] Generating tests for: "${input.question.substring(0, 30)}..."`);

    // Retrieve relevant test examples and requirements
    const docs = await this.retriever.retrieve(input.question);

    const prompt = `
You are a test automation expert. Generate Playwright tests based on the requirement and examples.

Requirement: ${input.question}

Reference Examples:
${this.formatDocuments(docs)}

Generate a complete Playwright test:`;

    const testCode = await this.llm.generate(prompt);

    return {
      answer: testCode,
      sources: this.extractSources(docs),
      confidence: 0.75,
      metadata: { type: 'test-generation' },
    };
  }
}

// ============================================
// 8. Mock Implementations
// ============================================

class MockLLM {
  async generate(prompt: string): Promise<string> {
    // Simulate LLM response based on prompt content
    if (prompt.includes('test') && prompt.includes('login')) {
      return `Based on the context, the login tests verify user authentication with valid and invalid credentials. The tests check for successful login redirects and error message display.`;
    }
    if (prompt.includes('Generate') && prompt.includes('Playwright')) {
      return `
test('should verify the requirement', async ({ page }) => {
  await page.goto('/');
  // Test implementation based on requirement
  await expect(page).toHaveTitle(/Expected Title/);
});`;
    }
    if (prompt.includes('Standalone question')) {
      return prompt.split('Follow-up:')[1]?.trim() || prompt;
    }
    return `Based on the provided context, the answer relates to test automation best practices and implementation patterns.`;
  }
}

class MockRetriever {
  private documents: RetrievedDocument[] = [
    { content: 'Test login with valid credentials using page.fill and click', metadata: { id: '1', source: 'login.spec.ts' }, score: 0.9 },
    { content: 'Test error handling for invalid password attempts', metadata: { id: '2', source: 'auth.spec.ts' }, score: 0.85 },
    { content: 'Verify dashboard loads after successful authentication', metadata: { id: '3', source: 'dashboard.spec.ts' }, score: 0.8 },
  ];

  async retrieve(query: string): Promise<RetrievedDocument[]> {
    // Return mock documents
    return this.documents.slice(0, 3);
  }
}

// ============================================
// 9. Example Usage
// ============================================

async function exampleQAChains() {
  console.log('='.repeat(50));
  console.log('🔗 RAG QA CHAINS');
  console.log('='.repeat(50));

  const llm = new MockLLM();
  const retriever = new MockRetriever();

  // 1. Stuff Documents Chain
  console.log('\n1️⃣ Stuff Documents Chain:');
  const stuffChain = new StuffDocumentsChain(llm, retriever);
  const stuffResult = await stuffChain.run({ question: 'What login tests do we have?' });
  console.log(`   Answer: ${stuffResult.answer.substring(0, 80)}...`);
  console.log(`   Sources: ${stuffResult.sources.join(', ')}`);

  // 2. Map-Reduce Chain
  console.log('\n2️⃣ Map-Reduce Chain:');
  const mapReduceChain = new MapReduceChain(llm, retriever);
  const mrResult = await mapReduceChain.run({ question: 'Summarize our authentication tests' });
  console.log(`   Answer: ${mrResult.answer.substring(0, 80)}...`);

  // 3. Conversational Chain
  console.log('\n3️⃣ Conversational Chain:');
  const convChain = new ConversationalQAChain(llm, retriever);
  await convChain.run({ question: 'What tests do we have for login?' });
  const followUp = await convChain.run({ question: 'What about error cases?' });
  console.log(`   Follow-up answer: ${followUp.answer.substring(0, 80)}...`);

  // 4. Test Generation Chain
  console.log('\n4️⃣ Test Generation Chain:');
  const testGenChain = new TestGenerationChain(llm, retriever);
  const testResult = await testGenChain.run({ question: 'Generate a test for user logout' });
  console.log(`   Generated test:\n${testResult.answer.substring(0, 150)}...`);
}

/**
 * EXERCISE:
 * 1. Implement streaming responses
 * 2. Add chain caching
 * 3. Create custom test analysis chain
 * 4. Implement chain composition
 * 5. Add chain evaluation metrics
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: When to use stuff vs map-reduce?
 * A1: Stuff for small context that fits in prompt.
 *     Map-reduce for large documents that need
 *     parallel processing.
 *
 * Q2: How to handle hallucinations?
 * A2: Ground answers in retrieved context, add
 *     source citations, implement fact-checking,
 *     and use confidence thresholds.
 */

/**
 * LEARNING:
 * - Different chains suit different use cases
 * - Conversational chains maintain context
 * - Test generation requires good examples
 * - Confidence scores indicate reliability
 *
 * ONE LINER:
 * "QA chains: Turning retrieval into answers."
 */

export { StuffDocumentsChain, MapReduceChain, RefineChain, ConversationalQAChain, TestGenerationChain };
