/**
 * Lab 1309: RAG Retrieval Strategies for Testing
 *
 * CONCEPT:
 * Retrieval strategies determine how to find relevant documents
 * for a query. Different strategies optimize for precision,
 * recall, or specific use cases in test automation.
 *
 * BULLET POINTS:
 * - Similarity search: Find semantically similar docs
 * - Hybrid search: Combine semantic + keyword
 * - MMR: Maximize diversity in results
 * - Contextual: Consider conversation history
 * - Multi-query: Expand query for better recall
 *
 * EXAMPLES:
 * - Find similar test cases
 * - Search test documentation
 * - Match requirements to tests
 */

// ============================================
// 1. Retrieval Types
// ============================================

interface RetrievalResult {
  id: string;
  content: string;
  metadata: Record<string, any>;
  score: number;
  source: string;
}

interface RetrievalQuery {
  text: string;
  embedding?: number[];
  filters?: Record<string, any>;
  topK?: number;
}

interface RetrievalConfig {
  topK: number;
  minScore: number;
  includeMetadata: boolean;
}

// ============================================
// 2. Base Retriever
// ============================================

abstract class BaseRetriever {
  protected config: RetrievalConfig;

  constructor(config: Partial<RetrievalConfig> = {}) {
    this.config = {
      topK: 5,
      minScore: 0.5,
      includeMetadata: true,
      ...config,
    };
  }

  abstract retrieve(query: RetrievalQuery): Promise<RetrievalResult[]>;

  // Post-process results
  protected filterByScore(results: RetrievalResult[]): RetrievalResult[] {
    return results.filter(r => r.score >= this.config.minScore);
  }

  protected limitResults(results: RetrievalResult[]): RetrievalResult[] {
    return results.slice(0, this.config.topK);
  }
}

// ============================================
// 3. Similarity Retriever
// ============================================

class SimilarityRetriever extends BaseRetriever {
  private vectorStore: MockVectorStore;
  private embedder: MockEmbedder;

  constructor(vectorStore: MockVectorStore, embedder: MockEmbedder, config?: Partial<RetrievalConfig>) {
    super(config);
    this.vectorStore = vectorStore;
    this.embedder = embedder;
  }

  async retrieve(query: RetrievalQuery): Promise<RetrievalResult[]> {
    console.log(`   [Similarity] Searching for: "${query.text.substring(0, 30)}..."`);

    // Get query embedding
    const embedding = query.embedding || await this.embedder.embed(query.text);

    // Search vector store
    const results = await this.vectorStore.search(embedding, this.config.topK * 2);

    // Filter and limit
    return this.limitResults(this.filterByScore(results.map(r => ({
      ...r,
      source: 'similarity',
    }))));
  }
}

// ============================================
// 4. Keyword Retriever (BM25-style)
// ============================================

class KeywordRetriever extends BaseRetriever {
  private documents: Map<string, { content: string; metadata: Record<string, any> }>;

  constructor(config?: Partial<RetrievalConfig>) {
    super(config);
    this.documents = new Map();
  }

  addDocuments(docs: { id: string; content: string; metadata: Record<string, any> }[]): void {
    docs.forEach(doc => this.documents.set(doc.id, { content: doc.content, metadata: doc.metadata }));
  }

  async retrieve(query: RetrievalQuery): Promise<RetrievalResult[]> {
    console.log(`   [Keyword] Searching for: "${query.text.substring(0, 30)}..."`);

    const queryTerms = this.tokenize(query.text);
    const results: RetrievalResult[] = [];

    for (const [id, doc] of this.documents) {
      const score = this.calculateBM25Score(queryTerms, doc.content);

      if (score > 0) {
        results.push({
          id,
          content: doc.content,
          metadata: doc.metadata,
          score,
          source: 'keyword',
        });
      }
    }

    return this.limitResults(
      results.sort((a, b) => b.score - a.score)
    );
  }

  private tokenize(text: string): string[] {
    return text.toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(t => t.length > 2);
  }

  private calculateBM25Score(queryTerms: string[], content: string): number {
    const docTerms = this.tokenize(content);
    const k1 = 1.5;
    const b = 0.75;
    const avgDocLength = 100; // Simplified

    let score = 0;

    for (const term of queryTerms) {
      const tf = docTerms.filter(t => t === term).length;
      if (tf === 0) continue;

      const idf = Math.log(1 + (this.documents.size - tf + 0.5) / (tf + 0.5));
      const tfNorm = (tf * (k1 + 1)) / (tf + k1 * (1 - b + b * docTerms.length / avgDocLength));

      score += idf * tfNorm;
    }

    return score / queryTerms.length; // Normalize
  }
}

// ============================================
// 5. Hybrid Retriever
// ============================================

class HybridRetriever extends BaseRetriever {
  private similarityRetriever: SimilarityRetriever;
  private keywordRetriever: KeywordRetriever;
  private alpha: number; // Weight for similarity vs keyword

  constructor(
    similarityRetriever: SimilarityRetriever,
    keywordRetriever: KeywordRetriever,
    alpha: number = 0.5,
    config?: Partial<RetrievalConfig>
  ) {
    super(config);
    this.similarityRetriever = similarityRetriever;
    this.keywordRetriever = keywordRetriever;
    this.alpha = alpha;
  }

  async retrieve(query: RetrievalQuery): Promise<RetrievalResult[]> {
    console.log(`   [Hybrid] Combining similarity and keyword search`);

    // Get results from both retrievers
    const [similarityResults, keywordResults] = await Promise.all([
      this.similarityRetriever.retrieve(query),
      this.keywordRetriever.retrieve(query),
    ]);

    // Combine and re-rank
    const combined = this.reciprocalRankFusion(similarityResults, keywordResults);

    return this.limitResults(combined);
  }

  private reciprocalRankFusion(
    list1: RetrievalResult[],
    list2: RetrievalResult[]
  ): RetrievalResult[] {
    const k = 60; // RRF constant
    const scores = new Map<string, { result: RetrievalResult; score: number }>();

    // Score from list 1
    list1.forEach((result, rank) => {
      const rrfScore = this.alpha / (k + rank + 1);
      scores.set(result.id, { result, score: rrfScore });
    });

    // Score from list 2
    list2.forEach((result, rank) => {
      const rrfScore = (1 - this.alpha) / (k + rank + 1);
      const existing = scores.get(result.id);

      if (existing) {
        existing.score += rrfScore;
      } else {
        scores.set(result.id, { result, score: rrfScore });
      }
    });

    // Sort by combined score
    return Array.from(scores.values())
      .sort((a, b) => b.score - a.score)
      .map(({ result, score }) => ({ ...result, score, source: 'hybrid' }));
  }
}

// ============================================
// 6. MMR Retriever (Maximum Marginal Relevance)
// ============================================

class MMRRetriever extends BaseRetriever {
  private vectorStore: MockVectorStore;
  private embedder: MockEmbedder;
  private lambda: number; // Diversity parameter

  constructor(
    vectorStore: MockVectorStore,
    embedder: MockEmbedder,
    lambda: number = 0.5,
    config?: Partial<RetrievalConfig>
  ) {
    super(config);
    this.vectorStore = vectorStore;
    this.embedder = embedder;
    this.lambda = lambda;
  }

  async retrieve(query: RetrievalQuery): Promise<RetrievalResult[]> {
    console.log(`   [MMR] Retrieving with diversity (λ=${this.lambda})`);

    const embedding = query.embedding || await this.embedder.embed(query.text);

    // Get more candidates than needed
    const candidates = await this.vectorStore.search(embedding, this.config.topK * 3);

    // Apply MMR
    const selected: RetrievalResult[] = [];
    const remaining = [...candidates];

    while (selected.length < this.config.topK && remaining.length > 0) {
      let bestIdx = 0;
      let bestScore = -Infinity;

      for (let i = 0; i < remaining.length; i++) {
        const candidate = remaining[i];

        // Relevance to query
        const relevance = candidate.score;

        // Maximum similarity to already selected
        const maxSimilarity = selected.length > 0
          ? Math.max(...selected.map(s => this.similarity(candidate, s)))
          : 0;

        // MMR score
        const mmrScore = this.lambda * relevance - (1 - this.lambda) * maxSimilarity;

        if (mmrScore > bestScore) {
          bestScore = mmrScore;
          bestIdx = i;
        }
      }

      selected.push({ ...remaining[bestIdx], source: 'mmr' });
      remaining.splice(bestIdx, 1);
    }

    return selected;
  }

  private similarity(a: RetrievalResult, b: RetrievalResult): number {
    // Simplified: use content overlap
    const wordsA = new Set(a.content.toLowerCase().split(/\s+/));
    const wordsB = new Set(b.content.toLowerCase().split(/\s+/));

    const intersection = [...wordsA].filter(w => wordsB.has(w)).length;
    const union = new Set([...wordsA, ...wordsB]).size;

    return intersection / union;
  }
}

// ============================================
// 7. Multi-Query Retriever
// ============================================

class MultiQueryRetriever extends BaseRetriever {
  private baseRetriever: BaseRetriever;

  constructor(baseRetriever: BaseRetriever, config?: Partial<RetrievalConfig>) {
    super(config);
    this.baseRetriever = baseRetriever;
  }

  async retrieve(query: RetrievalQuery): Promise<RetrievalResult[]> {
    console.log(`   [MultiQuery] Expanding query`);

    // Generate query variations
    const variations = this.generateVariations(query.text);
    console.log(`   Generated ${variations.length} query variations`);

    // Retrieve for each variation
    const allResults: RetrievalResult[] = [];

    for (const variation of variations) {
      const results = await this.baseRetriever.retrieve({ ...query, text: variation });
      allResults.push(...results);
    }

    // Deduplicate and re-rank
    return this.deduplicateAndRank(allResults);
  }

  private generateVariations(text: string): string[] {
    // In real implementation, would use LLM
    const variations = [text];

    // Simple variations
    if (text.includes('test')) {
      variations.push(text.replace('test', 'verify'));
    }
    if (text.includes('login')) {
      variations.push(text.replace('login', 'authentication'));
    }

    // Add synonym-based variation
    variations.push(`How to ${text.toLowerCase()}`);

    return variations;
  }

  private deduplicateAndRank(results: RetrievalResult[]): RetrievalResult[] {
    const seen = new Map<string, RetrievalResult>();

    for (const result of results) {
      const existing = seen.get(result.id);
      if (!existing || result.score > existing.score) {
        seen.set(result.id, result);
      }
    }

    return Array.from(seen.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, this.config.topK)
      .map(r => ({ ...r, source: 'multi-query' }));
  }
}

// ============================================
// 8. Mock Implementations
// ============================================

class MockVectorStore {
  private documents: { id: string; content: string; metadata: Record<string, any>; vector: number[] }[] = [];

  add(docs: { id: string; content: string; metadata: Record<string, any>; vector: number[] }[]): void {
    this.documents.push(...docs);
  }

  async search(query: number[], topK: number): Promise<RetrievalResult[]> {
    return this.documents
      .map(doc => ({
        id: doc.id,
        content: doc.content,
        metadata: doc.metadata,
        score: this.cosineSimilarity(query, doc.vector),
        source: 'vector',
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);
  }

  private cosineSimilarity(a: number[], b: number[]): number {
    let dot = 0, magA = 0, magB = 0;
    for (let i = 0; i < Math.min(a.length, b.length); i++) {
      dot += a[i] * b[i];
      magA += a[i] * a[i];
      magB += b[i] * b[i];
    }
    return dot / (Math.sqrt(magA) * Math.sqrt(magB));
  }
}

class MockEmbedder {
  async embed(text: string): Promise<number[]> {
    const vector: number[] = [];
    for (let i = 0; i < 128; i++) {
      vector.push(Math.sin(text.charCodeAt(i % text.length) * (i + 1)) * 0.5);
    }
    const mag = Math.sqrt(vector.reduce((s, v) => s + v * v, 0));
    return vector.map(v => v / mag);
  }
}

// ============================================
// 9. Example Usage
// ============================================

async function exampleRetrievalStrategies() {
  console.log('='.repeat(50));
  console.log('🔍 RAG RETRIEVAL STRATEGIES');
  console.log('='.repeat(50));

  const embedder = new MockEmbedder();
  const vectorStore = new MockVectorStore();

  // Add test documents
  const docs = [
    { id: '1', content: 'Test login with valid credentials', metadata: { type: 'positive' } },
    { id: '2', content: 'Test login with invalid password', metadata: { type: 'negative' } },
    { id: '3', content: 'Test user registration flow', metadata: { type: 'positive' } },
    { id: '4', content: 'Verify authentication token expiry', metadata: { type: 'edge-case' } },
    { id: '5', content: 'Test password reset email', metadata: { type: 'positive' } },
  ];

  for (const doc of docs) {
    const vector = await embedder.embed(doc.content);
    vectorStore.add([{ ...doc, vector }]);
  }

  const query: RetrievalQuery = { text: 'authentication test cases' };

  // 1. Similarity retrieval
  console.log('\n1️⃣ Similarity Retrieval:');
  const simRetriever = new SimilarityRetriever(vectorStore, embedder, { topK: 3 });
  const simResults = await simRetriever.retrieve(query);
  simResults.forEach((r, i) => console.log(`   ${i + 1}. ${r.content} (${(r.score * 100).toFixed(1)}%)`));

  // 2. Keyword retrieval
  console.log('\n2️⃣ Keyword Retrieval:');
  const kwRetriever = new KeywordRetriever({ topK: 3 });
  kwRetriever.addDocuments(docs);
  const kwResults = await kwRetriever.retrieve(query);
  kwResults.forEach((r, i) => console.log(`   ${i + 1}. ${r.content} (${r.score.toFixed(2)})`));

  // 3. Hybrid retrieval
  console.log('\n3️⃣ Hybrid Retrieval:');
  const hybridRetriever = new HybridRetriever(simRetriever, kwRetriever, 0.6, { topK: 3 });
  const hybridResults = await hybridRetriever.retrieve(query);
  hybridResults.forEach((r, i) => console.log(`   ${i + 1}. ${r.content}`));

  // 4. MMR retrieval
  console.log('\n4️⃣ MMR Retrieval (diverse):');
  const mmrRetriever = new MMRRetriever(vectorStore, embedder, 0.5, { topK: 3 });
  const mmrResults = await mmrRetriever.retrieve(query);
  mmrResults.forEach((r, i) => console.log(`   ${i + 1}. ${r.content}`));
}

/**
 * EXERCISE:
 * 1. Implement contextual retrieval
 * 2. Add query expansion with LLM
 * 3. Create ensemble retriever
 * 4. Implement re-ranking with cross-encoder
 * 5. Add retrieval caching
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: When to use hybrid vs pure semantic?
 * A1: Hybrid when exact terms matter (error codes,
 *     IDs). Pure semantic when meaning matters
 *     more than exact words.
 *
 * Q2: How does MMR improve results?
 * A2: MMR balances relevance with diversity,
 *     avoiding redundant results and providing
 *     broader coverage of the topic.
 */

/**
 * LEARNING:
 * - Different strategies suit different needs
 * - Hybrid combines precision and recall
 * - MMR ensures diverse results
 * - Multi-query improves recall
 *
 * ONE LINER:
 * "Retrieval strategies: Finding the right needle in the haystack."
 */

export { SimilarityRetriever, KeywordRetriever, HybridRetriever, MMRRetriever, MultiQueryRetriever };
