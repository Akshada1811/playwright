/**
 * Lab 1307: RAG Embeddings for Test Knowledge
 *
 * CONCEPT:
 * Embeddings convert text into numerical vectors that capture semantic
 * meaning. For test automation RAG, embeddings enable finding similar
 * tests, requirements, and documentation based on meaning, not keywords.
 *
 * BULLET POINTS:
 * - Vector representation: Text → numbers
 * - Semantic similarity: Compare meanings
 * - Embedding models: OpenAI, Cohere, local
 * - Batch processing: Efficient embedding
 * - Caching: Avoid re-embedding
 *
 * EXAMPLES:
 * - Embed test descriptions
 * - Find similar test cases
 * - Match requirements to tests
 */

// ============================================
// 1. Embedding Types
// ============================================

interface Embedding {
  id: string;
  vector: number[];
  text: string;
  metadata: Record<string, any>;
  model: string;
  createdAt: Date;
}

interface EmbeddingConfig {
  model: string;
  dimensions: number;
  batchSize: number;
  cacheEnabled: boolean;
}

// ============================================
// 2. Embedding Provider Interface
// ============================================

interface EmbeddingProvider {
  name: string;
  dimensions: number;
  embed(text: string): Promise<number[]>;
  embedBatch(texts: string[]): Promise<number[][]>;
}

// ============================================
// 3. Mock Embedding Provider (for demo)
// ============================================

class MockEmbeddingProvider implements EmbeddingProvider {
  name = 'mock-embeddings';
  dimensions = 384;

  // Generate deterministic mock embeddings
  async embed(text: string): Promise<number[]> {
    return this.generateMockEmbedding(text);
  }

  async embedBatch(texts: string[]): Promise<number[][]> {
    return texts.map(text => this.generateMockEmbedding(text));
  }

  private generateMockEmbedding(text: string): number[] {
    // Create deterministic embedding based on text
    const vector: number[] = [];
    const normalized = text.toLowerCase();

    for (let i = 0; i < this.dimensions; i++) {
      // Use character codes to generate values
      const charIndex = i % normalized.length;
      const charCode = normalized.charCodeAt(charIndex);
      const value = Math.sin(charCode * (i + 1)) * 0.5;
      vector.push(value);
    }

    // Normalize the vector
    return this.normalize(vector);
  }

  private normalize(vector: number[]): number[] {
    const magnitude = Math.sqrt(vector.reduce((sum, v) => sum + v * v, 0));
    return vector.map(v => v / magnitude);
  }
}

// ============================================
// 4. OpenAI-style Embedding Provider
// ============================================

class OpenAIEmbeddingProvider implements EmbeddingProvider {
  name = 'openai-ada-002';
  dimensions = 1536;
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async embed(text: string): Promise<number[]> {
    // In real implementation, would call OpenAI API
    // const response = await fetch('https://api.openai.com/v1/embeddings', {
    //   method: 'POST',
    //   headers: {
    //     'Authorization': `Bearer ${this.apiKey}`,
    //     'Content-Type': 'application/json',
    //   },
    //   body: JSON.stringify({
    //     model: 'text-embedding-ada-002',
    //     input: text,
    //   }),
    // });
    // const data = await response.json();
    // return data.data[0].embedding;

    // Mock for demo
    return new MockEmbeddingProvider().embed(text);
  }

  async embedBatch(texts: string[]): Promise<number[][]> {
    // OpenAI supports batch embedding
    return Promise.all(texts.map(t => this.embed(t)));
  }
}

// ============================================
// 5. Embedding Manager
// ============================================

class EmbeddingManager {
  private provider: EmbeddingProvider;
  private cache: Map<string, number[]> = new Map();
  private config: EmbeddingConfig;

  constructor(provider: EmbeddingProvider, config: Partial<EmbeddingConfig> = {}) {
    this.provider = provider;
    this.config = {
      model: provider.name,
      dimensions: provider.dimensions,
      batchSize: 100,
      cacheEnabled: true,
      ...config,
    };
  }

  // Embed single text
  async embed(text: string, metadata: Record<string, any> = {}): Promise<Embedding> {
    const cacheKey = this.getCacheKey(text);

    // Check cache
    if (this.config.cacheEnabled && this.cache.has(cacheKey)) {
      console.log(`   [Cache hit] ${text.substring(0, 30)}...`);
      return {
        id: cacheKey,
        vector: this.cache.get(cacheKey)!,
        text,
        metadata,
        model: this.config.model,
        createdAt: new Date(),
      };
    }

    // Generate embedding
    console.log(`   [Embedding] ${text.substring(0, 30)}...`);
    const vector = await this.provider.embed(text);

    // Cache result
    if (this.config.cacheEnabled) {
      this.cache.set(cacheKey, vector);
    }

    return {
      id: cacheKey,
      vector,
      text,
      metadata,
      model: this.config.model,
      createdAt: new Date(),
    };
  }

  // Embed multiple texts
  async embedBatch(
    items: { text: string; metadata?: Record<string, any> }[]
  ): Promise<Embedding[]> {
    const results: Embedding[] = [];
    const toEmbed: { index: number; text: string; metadata: Record<string, any> }[] = [];

    // Check cache first
    for (let i = 0; i < items.length; i++) {
      const { text, metadata = {} } = items[i];
      const cacheKey = this.getCacheKey(text);

      if (this.config.cacheEnabled && this.cache.has(cacheKey)) {
        results[i] = {
          id: cacheKey,
          vector: this.cache.get(cacheKey)!,
          text,
          metadata,
          model: this.config.model,
          createdAt: new Date(),
        };
      } else {
        toEmbed.push({ index: i, text, metadata });
      }
    }

    // Batch embed remaining
    if (toEmbed.length > 0) {
      console.log(`   [Batch embedding] ${toEmbed.length} items`);

      for (let i = 0; i < toEmbed.length; i += this.config.batchSize) {
        const batch = toEmbed.slice(i, i + this.config.batchSize);
        const texts = batch.map(b => b.text);
        const vectors = await this.provider.embedBatch(texts);

        for (let j = 0; j < batch.length; j++) {
          const { index, text, metadata } = batch[j];
          const vector = vectors[j];
          const cacheKey = this.getCacheKey(text);

          if (this.config.cacheEnabled) {
            this.cache.set(cacheKey, vector);
          }

          results[index] = {
            id: cacheKey,
            vector,
            text,
            metadata,
            model: this.config.model,
            createdAt: new Date(),
          };
        }
      }
    }

    return results;
  }

  private getCacheKey(text: string): string {
    // Simple hash for cache key
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      const char = text.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return `emb-${Math.abs(hash).toString(16)}`;
  }

  // Get cache stats
  getCacheStats(): { size: number; hits: number } {
    return {
      size: this.cache.size,
      hits: 0, // Would track in real implementation
    };
  }

  // Clear cache
  clearCache(): void {
    this.cache.clear();
  }
}

// ============================================
// 6. Similarity Calculator
// ============================================

class SimilarityCalculator {
  // Cosine similarity
  cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) {
      throw new Error('Vectors must have same dimensions');
    }

    let dotProduct = 0;
    let magnitudeA = 0;
    let magnitudeB = 0;

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      magnitudeA += a[i] * a[i];
      magnitudeB += b[i] * b[i];
    }

    magnitudeA = Math.sqrt(magnitudeA);
    magnitudeB = Math.sqrt(magnitudeB);

    if (magnitudeA === 0 || magnitudeB === 0) {
      return 0;
    }

    return dotProduct / (magnitudeA * magnitudeB);
  }

  // Euclidean distance
  euclideanDistance(a: number[], b: number[]): number {
    if (a.length !== b.length) {
      throw new Error('Vectors must have same dimensions');
    }

    let sum = 0;
    for (let i = 0; i < a.length; i++) {
      sum += Math.pow(a[i] - b[i], 2);
    }

    return Math.sqrt(sum);
  }

  // Find most similar
  findMostSimilar(
    query: number[],
    candidates: { id: string; vector: number[] }[],
    topK: number = 5
  ): { id: string; similarity: number }[] {
    const similarities = candidates.map(candidate => ({
      id: candidate.id,
      similarity: this.cosineSimilarity(query, candidate.vector),
    }));

    return similarities
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, topK);
  }
}

// ============================================
// 7. Example Usage
// ============================================

async function exampleEmbeddings() {
  console.log('='.repeat(50));
  console.log('🔢 RAG EMBEDDINGS');
  console.log('='.repeat(50));

  const provider = new MockEmbeddingProvider();
  const manager = new EmbeddingManager(provider);
  const similarity = new SimilarityCalculator();

  console.log('\n📝 Embedding Test Descriptions:');

  const testDescriptions = [
    { text: 'Test login with valid credentials', metadata: { type: 'positive' } },
    { text: 'Test login with invalid password', metadata: { type: 'negative' } },
    { text: 'Test user registration flow', metadata: { type: 'positive' } },
    { text: 'Test password reset functionality', metadata: { type: 'positive' } },
    { text: 'Test logout from dashboard', metadata: { type: 'positive' } },
  ];

  const embeddings = await manager.embedBatch(testDescriptions);

  console.log(`\n   Created ${embeddings.length} embeddings`);
  console.log(`   Dimensions: ${embeddings[0].vector.length}`);

  console.log('\n🔍 Finding Similar Tests:');

  const query = await manager.embed('Test authentication with wrong password');
  console.log(`   Query: "Test authentication with wrong password"`);

  const candidates = embeddings.map(e => ({ id: e.text, vector: e.vector }));
  const similar = similarity.findMostSimilar(query.vector, candidates, 3);

  console.log('\n   Most similar:');
  similar.forEach((result, i) => {
    console.log(`   ${i + 1}. ${result.id.substring(0, 40)}... (${(result.similarity * 100).toFixed(1)}%)`);
  });

  console.log('\n📊 Similarity Matrix:');
  console.log('   Comparing first 3 embeddings:');

  for (let i = 0; i < 3; i++) {
    const row: string[] = [];
    for (let j = 0; j < 3; j++) {
      const sim = similarity.cosineSimilarity(embeddings[i].vector, embeddings[j].vector);
      row.push((sim * 100).toFixed(0).padStart(4) + '%');
    }
    console.log(`   [${row.join(', ')}]`);
  }

  console.log('\n💾 Cache Stats:');
  const stats = manager.getCacheStats();
  console.log(`   Cached embeddings: ${stats.size}`);

  // Test cache hit
  console.log('\n🔄 Testing Cache:');
  await manager.embed('Test login with valid credentials');
}

/**
 * EXERCISE:
 * 1. Implement local embedding model
 * 2. Add embedding compression
 * 3. Create embedding visualization
 * 4. Implement incremental embedding
 * 5. Add embedding quality metrics
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you choose an embedding model?
 * A1: Consider: domain (code vs text), dimensions
 *     (accuracy vs storage), speed, and cost.
 *     Test with your specific use case.
 *
 * Q2: How do you handle embedding updates?
 * A2: Track document versions, re-embed on change,
 *     use incremental updates, and maintain
 *     embedding versioning.
 */

/**
 * LEARNING:
 * - Embeddings capture semantic meaning
 * - Cosine similarity measures relatedness
 * - Caching improves performance
 * - Batch processing is more efficient
 *
 * ONE LINER:
 * "Embeddings: Turning words into wisdom."
 */

export { EmbeddingManager, MockEmbeddingProvider, SimilarityCalculator };
