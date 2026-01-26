/**
 * Lab 1312: Complete RAG System for Test Automation
 *
 * CONCEPT:
 * This lab brings together all RAG components into a complete
 * system for test automation assistance: document loading,
 * embedding, retrieval, and generation.
 *
 * BULLET POINTS:
 * - End-to-end RAG pipeline
 * - Test knowledge base management
 * - Query processing and routing
 * - Answer generation with sources
 * - Continuous improvement loop
 *
 * EXAMPLES:
 * - Test documentation assistant
 * - Test generation from requirements
 * - Test failure analysis
 */

// ============================================
// 1. Core Types
// ============================================

interface Document {
  id: string;
  content: string;
  metadata: DocumentMetadata;
}

interface DocumentMetadata {
  source: string;
  type: 'test' | 'requirement' | 'documentation' | 'code';
  tags: string[];
  lastUpdated: Date;
}

interface QueryResult {
  answer: string;
  sources: SourceReference[];
  confidence: number;
  metadata: QueryMetadata;
}

interface SourceReference {
  documentId: string;
  content: string;
  relevanceScore: number;
}

interface QueryMetadata {
  queryTime: number;
  retrievalTime: number;
  generationTime: number;
  documentsRetrieved: number;
}

// ============================================
// 2. Document Processor
// ============================================

class DocumentProcessor {
  private splitter: TextSplitter;

  constructor() {
    this.splitter = new TextSplitter({ chunkSize: 500, overlap: 50 });
  }

  async process(documents: Document[]): Promise<ProcessedChunk[]> {
    const chunks: ProcessedChunk[] = [];

    for (const doc of documents) {
      const textChunks = this.splitter.split(doc.content);

      for (let i = 0; i < textChunks.length; i++) {
        chunks.push({
          id: `${doc.id}-chunk-${i}`,
          content: textChunks[i],
          documentId: doc.id,
          metadata: {
            ...doc.metadata,
            chunkIndex: i,
            totalChunks: textChunks.length,
          },
        });
      }
    }

    console.log(`   Processed ${documents.length} docs into ${chunks.length} chunks`);
    return chunks;
  }
}

interface ProcessedChunk {
  id: string;
  content: string;
  documentId: string;
  metadata: Record<string, any>;
}

class TextSplitter {
  private chunkSize: number;
  private overlap: number;

  constructor(config: { chunkSize: number; overlap: number }) {
    this.chunkSize = config.chunkSize;
    this.overlap = config.overlap;
  }

  split(text: string): string[] {
    const chunks: string[] = [];
    let start = 0;

    while (start < text.length) {
      const end = Math.min(start + this.chunkSize, text.length);
      chunks.push(text.slice(start, end));
      start = end - this.overlap;
      if (start >= text.length - this.overlap) break;
    }

    return chunks;
  }
}

// ============================================
// 3. Embedding Service
// ============================================

class EmbeddingService {
  private cache: Map<string, number[]> = new Map();
  private dimensions = 384;

  async embed(text: string): Promise<number[]> {
    // Check cache
    const cacheKey = this.hashText(text);
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey)!;
    }

    // Generate embedding (mock - in production use OpenAI/Cohere)
    const embedding = this.generateEmbedding(text);

    // Cache result
    this.cache.set(cacheKey, embedding);

    return embedding;
  }

  async embedBatch(texts: string[]): Promise<number[][]> {
    return Promise.all(texts.map(t => this.embed(t)));
  }

  private generateEmbedding(text: string): number[] {
    const vector: number[] = [];
    for (let i = 0; i < this.dimensions; i++) {
      const charIndex = i % text.length;
      vector.push(Math.sin(text.charCodeAt(charIndex) * (i + 1)) * 0.5);
    }
    const mag = Math.sqrt(vector.reduce((s, v) => s + v * v, 0));
    return vector.map(v => v / mag);
  }

  private hashText(text: string): string {
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      hash = ((hash << 5) - hash) + text.charCodeAt(i);
      hash |= 0;
    }
    return hash.toString();
  }
}

// ============================================
// 4. Vector Store
// ============================================

class VectorStore {
  private vectors: Map<string, { vector: number[]; chunk: ProcessedChunk }> = new Map();

  async add(chunks: ProcessedChunk[], embeddings: number[][]): Promise<void> {
    for (let i = 0; i < chunks.length; i++) {
      this.vectors.set(chunks[i].id, {
        vector: embeddings[i],
        chunk: chunks[i],
      });
    }
    console.log(`   Added ${chunks.length} vectors to store`);
  }

  async search(queryVector: number[], topK: number = 5): Promise<SearchResult[]> {
    const results: SearchResult[] = [];

    for (const [id, { vector, chunk }] of this.vectors) {
      const score = this.cosineSimilarity(queryVector, vector);
      results.push({ id, chunk, score });
    }

    return results
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);
  }

  private cosineSimilarity(a: number[], b: number[]): number {
    let dot = 0, magA = 0, magB = 0;
    for (let i = 0; i < a.length; i++) {
      dot += a[i] * b[i];
      magA += a[i] * a[i];
      magB += b[i] * b[i];
    }
    return dot / (Math.sqrt(magA) * Math.sqrt(magB));
  }

  get size(): number {
    return this.vectors.size;
  }
}

interface SearchResult {
  id: string;
  chunk: ProcessedChunk;
  score: number;
}

// ============================================
// 5. Query Router
// ============================================

class QueryRouter {
  private routes: QueryRoute[] = [
    {
      pattern: /generate.*test|create.*test|write.*test/i,
      handler: 'test-generation',
      description: 'Generate new tests',
    },
    {
      pattern: /why.*fail|error|bug|issue/i,
      handler: 'failure-analysis',
      description: 'Analyze test failures',
    },
    {
      pattern: /how.*test|example|sample/i,
      handler: 'documentation',
      description: 'Find test examples',
    },
    {
      pattern: /coverage|what.*test|which.*test/i,
      handler: 'coverage-query',
      description: 'Query test coverage',
    },
  ];

  route(query: string): string {
    for (const route of this.routes) {
      if (route.pattern.test(query)) {
        console.log(`   Routed to: ${route.handler}`);
        return route.handler;
      }
    }
    return 'general';
  }
}

interface QueryRoute {
  pattern: RegExp;
  handler: string;
  description: string;
}

// ============================================
// 6. Answer Generator
// ============================================

class AnswerGenerator {
  private llm: MockLLM;

  constructor() {
    this.llm = new MockLLM();
  }

  async generate(
    query: string,
    context: SearchResult[],
    routeType: string
  ): Promise<{ answer: string; confidence: number }> {
    const contextText = context
      .map((r, i) => `[${i + 1}] ${r.chunk.content}`)
      .join('\n\n');

    const prompt = this.buildPrompt(query, contextText, routeType);
    const answer = await this.llm.generate(prompt);

    // Calculate confidence based on retrieval scores
    const avgScore = context.reduce((s, r) => s + r.score, 0) / context.length;
    const confidence = Math.min(0.95, avgScore + 0.1);

    return { answer, confidence };
  }

  private buildPrompt(query: string, context: string, routeType: string): string {
    const systemPrompts: Record<string, string> = {
      'test-generation': 'You are a test automation expert. Generate Playwright tests based on the context.',
      'failure-analysis': 'You are a debugging expert. Analyze the test failure and suggest fixes.',
      'documentation': 'You are a helpful assistant. Explain how to test based on the examples.',
      'coverage-query': 'You are a test coverage analyst. Answer questions about test coverage.',
      'general': 'You are a test automation assistant. Answer based on the context.',
    };

    return `
${systemPrompts[routeType] || systemPrompts.general}

Context:
${context}

Question: ${query}

Answer:`;
  }
}

class MockLLM {
  async generate(prompt: string): Promise<string> {
    if (prompt.includes('Generate Playwright')) {
      return `Based on the context, here's a Playwright test:

\`\`\`typescript
test('should verify the functionality', async ({ page }) => {
  await page.goto('/');
  await page.fill('[data-testid="input"]', 'test value');
  await page.click('[data-testid="submit"]');
  await expect(page.locator('.result')).toBeVisible();
});
\`\`\``;
    }

    if (prompt.includes('failure') || prompt.includes('error')) {
      return `The test failure appears to be caused by a timing issue. The element wasn't ready when the test tried to interact with it. Consider adding explicit waits or using Playwright's auto-waiting features.`;
    }

    return `Based on the provided context, the tests cover authentication flows including login, logout, and session management. The test suite includes both positive and negative test cases.`;
  }
}

// ============================================
// 7. Complete RAG System
// ============================================

class TestAutomationRAG {
  private processor: DocumentProcessor;
  private embedder: EmbeddingService;
  private vectorStore: VectorStore;
  private router: QueryRouter;
  private generator: AnswerGenerator;
  private documents: Map<string, Document> = new Map();

  constructor() {
    this.processor = new DocumentProcessor();
    this.embedder = new EmbeddingService();
    this.vectorStore = new VectorStore();
    this.router = new QueryRouter();
    this.generator = new AnswerGenerator();
  }

  // Ingest documents into the system
  async ingest(documents: Document[]): Promise<void> {
    console.log(`\n📥 Ingesting ${documents.length} documents...`);

    // Store original documents
    for (const doc of documents) {
      this.documents.set(doc.id, doc);
    }

    // Process into chunks
    const chunks = await this.processor.process(documents);

    // Generate embeddings
    console.log(`   Generating embeddings...`);
    const embeddings = await this.embedder.embedBatch(chunks.map(c => c.content));

    // Store in vector store
    await this.vectorStore.add(chunks, embeddings);

    console.log(`   ✅ Ingestion complete. Store size: ${this.vectorStore.size}`);
  }

  // Query the RAG system
  async query(question: string): Promise<QueryResult> {
    console.log(`\n🔍 Query: "${question}"`);
    const startTime = Date.now();

    // Route query
    const routeType = this.router.route(question);

    // Embed query
    const queryVector = await this.embedder.embed(question);
    const retrievalStart = Date.now();

    // Retrieve relevant chunks
    const results = await this.vectorStore.search(queryVector, 5);
    const retrievalTime = Date.now() - retrievalStart;

    console.log(`   Retrieved ${results.length} chunks (${retrievalTime}ms)`);

    // Generate answer
    const generationStart = Date.now();
    const { answer, confidence } = await this.generator.generate(question, results, routeType);
    const generationTime = Date.now() - generationStart;

    // Build response
    const sources: SourceReference[] = results.map(r => ({
      documentId: r.chunk.documentId,
      content: r.chunk.content.substring(0, 100) + '...',
      relevanceScore: r.score,
    }));

    return {
      answer,
      sources,
      confidence,
      metadata: {
        queryTime: Date.now() - startTime,
        retrievalTime,
        generationTime,
        documentsRetrieved: results.length,
      },
    };
  }

  // Get system stats
  getStats(): { documents: number; chunks: number } {
    return {
      documents: this.documents.size,
      chunks: this.vectorStore.size,
    };
  }
}

// ============================================
// 8. Example Usage
// ============================================

async function exampleCompleteRAG() {
  console.log('='.repeat(50));
  console.log('🤖 COMPLETE RAG SYSTEM FOR TEST AUTOMATION');
  console.log('='.repeat(50));

  const rag = new TestAutomationRAG();

  // Ingest test documentation
  const documents: Document[] = [
    {
      id: 'doc-1',
      content: `
# Login Tests

## Test: Valid Login
- Navigate to login page
- Enter valid username and password
- Click login button
- Verify redirect to dashboard

## Test: Invalid Password
- Navigate to login page
- Enter valid username with wrong password
- Click login button
- Verify error message displayed
      `,
      metadata: {
        source: 'login.spec.ts',
        type: 'test',
        tags: ['auth', 'login'],
        lastUpdated: new Date(),
      },
    },
    {
      id: 'doc-2',
      content: `
# Authentication Requirements

REQ-001: Users must authenticate with email and password
REQ-002: Failed login attempts should show error message
REQ-003: Session should expire after 30 minutes of inactivity
REQ-004: Password must be at least 8 characters
      `,
      metadata: {
        source: 'requirements.md',
        type: 'requirement',
        tags: ['auth', 'security'],
        lastUpdated: new Date(),
      },
    },
    {
      id: 'doc-3',
      content: `
# Test Failure: Login timeout

Error: Timeout waiting for selector '[data-testid="dashboard"]'
Stack: at LoginPage.verifyDashboard (login.page.ts:45)

Root Cause: The dashboard takes longer to load on slow connections.
Fix: Increase timeout or add loading state check.
      `,
      metadata: {
        source: 'failure-report.md',
        type: 'documentation',
        tags: ['failure', 'timeout'],
        lastUpdated: new Date(),
      },
    },
  ];

  await rag.ingest(documents);

  // Query examples
  console.log('\n' + '='.repeat(50));
  console.log('📝 QUERY EXAMPLES');
  console.log('='.repeat(50));

  // Query 1: Coverage question
  const result1 = await rag.query('What login tests do we have?');
  console.log(`\n📄 Answer: ${result1.answer.substring(0, 150)}...`);
  console.log(`   Confidence: ${(result1.confidence * 100).toFixed(1)}%`);
  console.log(`   Sources: ${result1.sources.map(s => s.documentId).join(', ')}`);

  // Query 2: Test generation
  const result2 = await rag.query('Generate a test for password validation');
  console.log(`\n📄 Answer: ${result2.answer.substring(0, 150)}...`);

  // Query 3: Failure analysis
  const result3 = await rag.query('Why did the login test fail with timeout?');
  console.log(`\n📄 Answer: ${result3.answer.substring(0, 150)}...`);

  // Stats
  console.log('\n📊 System Stats:');
  const stats = rag.getStats();
  console.log(`   Documents: ${stats.documents}`);
  console.log(`   Chunks: ${stats.chunks}`);
}

// Run example
exampleCompleteRAG().catch(console.error);

/**
 * EXERCISE:
 * 1. Add document update/delete functionality
 * 2. Implement query caching
 * 3. Add feedback loop for answer quality
 * 4. Create admin dashboard
 * 5. Implement multi-tenant support
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you keep the RAG system updated?
 * A1: Implement document watchers, scheduled re-indexing,
 *     and incremental updates when source files change.
 *
 * Q2: How do you handle large codebases?
 * A2: Use chunking strategies, implement pagination,
 *     add metadata filtering, and consider distributed
 *     vector stores like Pinecone or Weaviate.
 */

/**
 * LEARNING:
 * - RAG combines retrieval with generation
 * - Query routing improves answer quality
 * - Source attribution builds trust
 * - Continuous improvement is essential
 *
 * ONE LINER:
 * "Complete RAG: Your AI-powered test automation assistant."
 */

export { TestAutomationRAG };
