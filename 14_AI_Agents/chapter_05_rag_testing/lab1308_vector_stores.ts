/**
 * Lab 1308: RAG Vector Stores for Test Knowledge
 *
 * CONCEPT:
 * Vector stores persist embeddings and enable fast similarity search.
 * For test automation RAG, they store test knowledge and enable
 * finding relevant tests, requirements, and documentation.
 *
 * BULLET POINTS:
 * - Storage: Persist vectors with metadata
 * - Indexing: Enable fast similarity search
 * - Filtering: Query by metadata
 * - Scaling: Handle large collections
 * - Persistence: Save and load stores
 *
 * EXAMPLES:
 * - In-memory store for development
 * - File-based store for persistence
 * - Integration with Pinecone/Chroma
 */

// ============================================
// 1. Vector Store Types
// ============================================

interface VectorDocument {
  id: string;
  vector: number[];
  content: string;
  metadata: Record<string, any>;
}

interface SearchResult {
  id: string;
  content: string;
  metadata: Record<string, any>;
  score: number;
}

interface SearchOptions {
  topK?: number;
  minScore?: number;
  filter?: MetadataFilter;
}

interface MetadataFilter {
  field: string;
  operator: 'eq' | 'ne' | 'gt' | 'lt' | 'in' | 'contains';
  value: any;
}

// ============================================
// 2. Vector Store Interface
// ============================================

interface VectorStore {
  add(documents: VectorDocument[]): Promise<void>;
  search(query: number[], options?: SearchOptions): Promise<SearchResult[]>;
  delete(ids: string[]): Promise<void>;
  get(id: string): Promise<VectorDocument | null>;
  count(): Promise<number>;
  clear(): Promise<void>;
}

// ============================================
// 3. In-Memory Vector Store
// ============================================

class InMemoryVectorStore implements VectorStore {
  private documents: Map<string, VectorDocument> = new Map();

  async add(documents: VectorDocument[]): Promise<void> {
    for (const doc of documents) {
      this.documents.set(doc.id, doc);
    }
    console.log(`   Added ${documents.length} documents to store`);
  }

  async search(query: number[], options: SearchOptions = {}): Promise<SearchResult[]> {
    const { topK = 5, minScore = 0, filter } = options;

    let candidates = Array.from(this.documents.values());

    // Apply metadata filter
    if (filter) {
      candidates = candidates.filter(doc => this.matchesFilter(doc, filter));
    }

    // Calculate similarities
    const results: SearchResult[] = candidates.map(doc => ({
      id: doc.id,
      content: doc.content,
      metadata: doc.metadata,
      score: this.cosineSimilarity(query, doc.vector),
    }));

    // Sort by score and filter
    return results
      .filter(r => r.score >= minScore)
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);
  }

  async delete(ids: string[]): Promise<void> {
    for (const id of ids) {
      this.documents.delete(id);
    }
  }

  async get(id: string): Promise<VectorDocument | null> {
    return this.documents.get(id) || null;
  }

  async count(): Promise<number> {
    return this.documents.size;
  }

  async clear(): Promise<void> {
    this.documents.clear();
  }

  private cosineSimilarity(a: number[], b: number[]): number {
    let dotProduct = 0;
    let magnitudeA = 0;
    let magnitudeB = 0;

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      magnitudeA += a[i] * a[i];
      magnitudeB += b[i] * b[i];
    }

    return dotProduct / (Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB));
  }

  private matchesFilter(doc: VectorDocument, filter: MetadataFilter): boolean {
    const value = doc.metadata[filter.field];

    switch (filter.operator) {
      case 'eq':
        return value === filter.value;
      case 'ne':
        return value !== filter.value;
      case 'gt':
        return value > filter.value;
      case 'lt':
        return value < filter.value;
      case 'in':
        return Array.isArray(filter.value) && filter.value.includes(value);
      case 'contains':
        return String(value).includes(String(filter.value));
      default:
        return true;
    }
  }
}

// ============================================
// 4. File-Based Vector Store
// ============================================

class FileVectorStore implements VectorStore {
  private memoryStore: InMemoryVectorStore;
  private filePath: string;
  private dirty = false;

  constructor(filePath: string) {
    this.filePath = filePath;
    this.memoryStore = new InMemoryVectorStore();
  }

  async load(): Promise<void> {
    // In real implementation, would read from file
    console.log(`   Loading vector store from ${this.filePath}`);
    // const data = JSON.parse(fs.readFileSync(this.filePath, 'utf-8'));
    // await this.memoryStore.add(data.documents);
  }

  async save(): Promise<void> {
    if (!this.dirty) return;

    console.log(`   Saving vector store to ${this.filePath}`);
    // In real implementation, would write to file
    // const documents = await this.getAllDocuments();
    // fs.writeFileSync(this.filePath, JSON.stringify({ documents }));
    this.dirty = false;
  }

  async add(documents: VectorDocument[]): Promise<void> {
    await this.memoryStore.add(documents);
    this.dirty = true;
  }

  async search(query: number[], options?: SearchOptions): Promise<SearchResult[]> {
    return this.memoryStore.search(query, options);
  }

  async delete(ids: string[]): Promise<void> {
    await this.memoryStore.delete(ids);
    this.dirty = true;
  }

  async get(id: string): Promise<VectorDocument | null> {
    return this.memoryStore.get(id);
  }

  async count(): Promise<number> {
    return this.memoryStore.count();
  }

  async clear(): Promise<void> {
    await this.memoryStore.clear();
    this.dirty = true;
  }
}

// ============================================
// 5. Indexed Vector Store (with ANN)
// ============================================

class IndexedVectorStore implements VectorStore {
  private documents: Map<string, VectorDocument> = new Map();
  private index: VectorIndex;

  constructor(dimensions: number) {
    this.index = new VectorIndex(dimensions);
  }

  async add(documents: VectorDocument[]): Promise<void> {
    for (const doc of documents) {
      this.documents.set(doc.id, doc);
      this.index.add(doc.id, doc.vector);
    }
    console.log(`   Added ${documents.length} documents with indexing`);
  }

  async search(query: number[], options: SearchOptions = {}): Promise<SearchResult[]> {
    const { topK = 5, minScore = 0, filter } = options;

    // Use index for approximate nearest neighbors
    const candidates = this.index.search(query, topK * 2); // Get more for filtering

    const results: SearchResult[] = [];

    for (const { id, score } of candidates) {
      if (score < minScore) continue;

      const doc = this.documents.get(id);
      if (!doc) continue;

      if (filter && !this.matchesFilter(doc, filter)) continue;

      results.push({
        id: doc.id,
        content: doc.content,
        metadata: doc.metadata,
        score,
      });

      if (results.length >= topK) break;
    }

    return results;
  }

  async delete(ids: string[]): Promise<void> {
    for (const id of ids) {
      this.documents.delete(id);
      this.index.remove(id);
    }
  }

  async get(id: string): Promise<VectorDocument | null> {
    return this.documents.get(id) || null;
  }

  async count(): Promise<number> {
    return this.documents.size;
  }

  async clear(): Promise<void> {
    this.documents.clear();
    this.index.clear();
  }

  private matchesFilter(doc: VectorDocument, filter: MetadataFilter): boolean {
    const value = doc.metadata[filter.field];
    switch (filter.operator) {
      case 'eq': return value === filter.value;
      case 'ne': return value !== filter.value;
      default: return true;
    }
  }
}

// Simple vector index (in production, use HNSW or similar)
class VectorIndex {
  private vectors: Map<string, number[]> = new Map();
  private dimensions: number;

  constructor(dimensions: number) {
    this.dimensions = dimensions;
  }

  add(id: string, vector: number[]): void {
    this.vectors.set(id, vector);
  }

  remove(id: string): void {
    this.vectors.delete(id);
  }

  search(query: number[], topK: number): { id: string; score: number }[] {
    const results: { id: string; score: number }[] = [];

    for (const [id, vector] of this.vectors) {
      const score = this.cosineSimilarity(query, vector);
      results.push({ id, score });
    }

    return results.sort((a, b) => b.score - a.score).slice(0, topK);
  }

  clear(): void {
    this.vectors.clear();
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
}

// ============================================
// 6. Vector Store Manager
// ============================================

class VectorStoreManager {
  private stores: Map<string, VectorStore> = new Map();

  createInMemory(name: string): VectorStore {
    const store = new InMemoryVectorStore();
    this.stores.set(name, store);
    return store;
  }

  createFileBased(name: string, filePath: string): FileVectorStore {
    const store = new FileVectorStore(filePath);
    this.stores.set(name, store);
    return store;
  }

  createIndexed(name: string, dimensions: number): IndexedVectorStore {
    const store = new IndexedVectorStore(dimensions);
    this.stores.set(name, store);
    return store;
  }

  get(name: string): VectorStore | undefined {
    return this.stores.get(name);
  }

  async getStats(): Promise<Record<string, number>> {
    const stats: Record<string, number> = {};
    for (const [name, store] of this.stores) {
      stats[name] = await store.count();
    }
    return stats;
  }
}

// ============================================
// 7. Example Usage
// ============================================

async function exampleVectorStores() {
  console.log('='.repeat(50));
  console.log('🗄️ RAG VECTOR STORES');
  console.log('='.repeat(50));

  const store = new InMemoryVectorStore();

  // Add test documents
  console.log('\n📥 Adding Documents:');

  const documents: VectorDocument[] = [
    {
      id: 'test-1',
      vector: generateMockVector('login test'),
      content: 'Test login with valid credentials',
      metadata: { type: 'positive', feature: 'auth' },
    },
    {
      id: 'test-2',
      vector: generateMockVector('login error'),
      content: 'Test login with invalid password',
      metadata: { type: 'negative', feature: 'auth' },
    },
    {
      id: 'test-3',
      vector: generateMockVector('registration'),
      content: 'Test user registration flow',
      metadata: { type: 'positive', feature: 'auth' },
    },
    {
      id: 'test-4',
      vector: generateMockVector('dashboard'),
      content: 'Test dashboard loading',
      metadata: { type: 'positive', feature: 'dashboard' },
    },
  ];

  await store.add(documents);

  console.log('\n🔍 Searching:');

  // Search without filter
  const query = generateMockVector('authentication test');
  const results = await store.search(query, { topK: 3 });

  console.log('   Query: "authentication test"');
  console.log('   Results:');
  results.forEach((r, i) => {
    console.log(`   ${i + 1}. ${r.content} (score: ${(r.score * 100).toFixed(1)}%)`);
  });

  // Search with filter
  console.log('\n🔍 Searching with Filter (feature=auth):');

  const filteredResults = await store.search(query, {
    topK: 3,
    filter: { field: 'feature', operator: 'eq', value: 'auth' },
  });

  filteredResults.forEach((r, i) => {
    console.log(`   ${i + 1}. ${r.content} (${r.metadata.type})`);
  });

  console.log('\n📊 Store Stats:');
  console.log(`   Total documents: ${await store.count()}`);
}

// Helper to generate mock vectors
function generateMockVector(text: string): number[] {
  const vector: number[] = [];
  for (let i = 0; i < 384; i++) {
    const charIndex = i % text.length;
    vector.push(Math.sin(text.charCodeAt(charIndex) * (i + 1)) * 0.5);
  }
  const mag = Math.sqrt(vector.reduce((s, v) => s + v * v, 0));
  return vector.map(v => v / mag);
}

/**
 * EXERCISE:
 * 1. Implement HNSW index for faster search
 * 2. Add batch operations
 * 3. Implement sharding for large stores
 * 4. Add backup and restore
 * 5. Create store monitoring
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you scale vector stores?
 * A1: Use approximate nearest neighbor (ANN) indexes,
 *     shard data across nodes, and implement
 *     caching for frequent queries.
 *
 * Q2: How do you handle updates?
 * A2: Delete old vector, add new one. For frequent
 *     updates, use stores that support in-place
 *     updates like Pinecone.
 */

/**
 * LEARNING:
 * - Vector stores enable semantic search
 * - Indexing improves search performance
 * - Metadata filtering adds precision
 * - Persistence ensures durability
 *
 * ONE LINER:
 * "Vector stores: Where knowledge meets retrieval."
 */

export { InMemoryVectorStore, FileVectorStore, IndexedVectorStore, VectorStoreManager };
