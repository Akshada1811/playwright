/**
 * Lab 1305: RAG Document Loading for Test Knowledge
 *
 * CONCEPT:
 * Document loading is the first step in RAG (Retrieval-Augmented Generation).
 * For test automation, we load test documentation, requirements, and
 * existing test code to build a knowledge base for AI-assisted testing.
 *
 * BULLET POINTS:
 * - File formats: PDF, Markdown, HTML, code files
 * - Metadata extraction: Title, date, source
 * - Content cleaning: Remove noise, normalize text
 * - Batch loading: Process multiple documents
 * - Incremental updates: Handle new/changed docs
 *
 * EXAMPLES:
 * - Load test specifications
 * - Parse existing test files
 * - Import API documentation
 */

// ============================================
// 1. Document Types
// ============================================

interface Document {
  id: string;
  content: string;
  metadata: DocumentMetadata;
  source: string;
  loadedAt: Date;
}

interface DocumentMetadata {
  title?: string;
  author?: string;
  date?: Date;
  type: DocumentType;
  tags?: string[];
  language?: string;
  [key: string]: any;
}

type DocumentType =
  | 'test-spec'
  | 'requirement'
  | 'test-code'
  | 'api-doc'
  | 'user-story'
  | 'bug-report'
  | 'general';

// ============================================
// 2. Document Loaders
// ============================================

interface DocumentLoader {
  canLoad(source: string): boolean;
  load(source: string): Promise<Document[]>;
}

// Markdown loader
class MarkdownLoader implements DocumentLoader {
  canLoad(source: string): boolean {
    return source.endsWith('.md') || source.endsWith('.markdown');
  }

  async load(source: string): Promise<Document[]> {
    // In real implementation, would read file
    const content = await this.readFile(source);
    const metadata = this.extractMetadata(content);

    return [{
      id: this.generateId(source),
      content: this.cleanContent(content),
      metadata: {
        ...metadata,
        type: this.detectType(source, content),
      },
      source,
      loadedAt: new Date(),
    }];
  }

  private async readFile(source: string): Promise<string> {
    // Mock file reading
    return `# Test Specification\n\n## Login Tests\n\n- Test valid login\n- Test invalid password\n- Test empty fields`;
  }

  private extractMetadata(content: string): Partial<DocumentMetadata> {
    const metadata: Partial<DocumentMetadata> = {};

    // Extract title from first heading
    const titleMatch = content.match(/^#\s+(.+)$/m);
    if (titleMatch) {
      metadata.title = titleMatch[1];
    }

    // Extract tags from content
    const tagMatch = content.match(/tags:\s*\[([^\]]+)\]/i);
    if (tagMatch) {
      metadata.tags = tagMatch[1].split(',').map(t => t.trim());
    }

    return metadata;
  }

  private cleanContent(content: string): string {
    // Remove front matter
    let cleaned = content.replace(/^---[\s\S]*?---\n/, '');

    // Normalize whitespace
    cleaned = cleaned.replace(/\n{3,}/g, '\n\n');

    return cleaned.trim();
  }

  private detectType(source: string, content: string): DocumentType {
    const lowerSource = source.toLowerCase();
    const lowerContent = content.toLowerCase();

    if (lowerSource.includes('spec') || lowerContent.includes('test specification')) {
      return 'test-spec';
    }
    if (lowerSource.includes('requirement') || lowerContent.includes('requirement')) {
      return 'requirement';
    }
    if (lowerSource.includes('api') || lowerContent.includes('endpoint')) {
      return 'api-doc';
    }

    return 'general';
  }

  private generateId(source: string): string {
    return `doc-${source.replace(/[^a-z0-9]/gi, '-')}-${Date.now()}`;
  }
}

// TypeScript/JavaScript test file loader
class TestCodeLoader implements DocumentLoader {
  canLoad(source: string): boolean {
    return source.endsWith('.spec.ts') ||
           source.endsWith('.test.ts') ||
           source.endsWith('.spec.js') ||
           source.endsWith('.test.js');
  }

  async load(source: string): Promise<Document[]> {
    const content = await this.readFile(source);
    const tests = this.extractTests(content);

    return tests.map((test, index) => ({
      id: `test-${source}-${index}`,
      content: test.code,
      metadata: {
        title: test.name,
        type: 'test-code' as DocumentType,
        tags: test.tags,
        language: source.endsWith('.ts') ? 'typescript' : 'javascript',
      },
      source,
      loadedAt: new Date(),
    }));
  }

  private async readFile(source: string): Promise<string> {
    // Mock file reading
    return `
test('should login successfully', async ({ page }) => {
  await page.goto('/login');
  await page.fill('#username', 'admin');
  await page.fill('#password', 'secret');
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL('/dashboard');
});

test('should show error for invalid password', async ({ page }) => {
  await page.goto('/login');
  await page.fill('#username', 'admin');
  await page.fill('#password', 'wrong');
  await page.click('button[type="submit"]');
  await expect(page.locator('.error')).toBeVisible();
});
`;
  }

  private extractTests(content: string): { name: string; code: string; tags: string[] }[] {
    const tests: { name: string; code: string; tags: string[] }[] = [];

    // Match test blocks
    const testRegex = /test\(['"](.+?)['"]/g;
    let match;

    while ((match = testRegex.exec(content)) !== null) {
      const name = match[1];
      const startIndex = match.index;

      // Find the closing brace (simplified)
      let braceCount = 0;
      let endIndex = startIndex;
      let inBlock = false;

      for (let i = startIndex; i < content.length; i++) {
        if (content[i] === '{') {
          braceCount++;
          inBlock = true;
        } else if (content[i] === '}') {
          braceCount--;
          if (inBlock && braceCount === 0) {
            endIndex = i + 1;
            break;
          }
        }
      }

      const code = content.substring(startIndex, endIndex);
      const tags = this.extractTags(name, code);

      tests.push({ name, code, tags });
    }

    return tests;
  }

  private extractTags(name: string, code: string): string[] {
    const tags: string[] = [];

    if (name.includes('login') || code.includes('login')) tags.push('login');
    if (name.includes('error') || code.includes('error')) tags.push('error-handling');
    if (code.includes('expect')) tags.push('assertion');

    return tags;
  }
}

// JSON/YAML loader for test data
class TestDataLoader implements DocumentLoader {
  canLoad(source: string): boolean {
    return source.endsWith('.json') || source.endsWith('.yaml') || source.endsWith('.yml');
  }

  async load(source: string): Promise<Document[]> {
    const content = await this.readFile(source);
    const data = JSON.parse(content);

    return [{
      id: `data-${source}-${Date.now()}`,
      content: JSON.stringify(data, null, 2),
      metadata: {
        title: data.name || source,
        type: 'test-spec' as DocumentType,
        tags: ['test-data'],
      },
      source,
      loadedAt: new Date(),
    }];
  }

  private async readFile(source: string): Promise<string> {
    return JSON.stringify({
      name: 'Login Test Data',
      testCases: [
        { username: 'admin', password: 'secret', expected: 'success' },
        { username: 'admin', password: 'wrong', expected: 'error' },
      ],
    });
  }
}

// ============================================
// 3. Document Loader Manager
// ============================================

class DocumentLoaderManager {
  private loaders: DocumentLoader[] = [];

  constructor() {
    // Register default loaders
    this.loaders = [
      new MarkdownLoader(),
      new TestCodeLoader(),
      new TestDataLoader(),
    ];
  }

  addLoader(loader: DocumentLoader): void {
    this.loaders.unshift(loader); // Add to front for priority
  }

  async load(source: string): Promise<Document[]> {
    const loader = this.loaders.find(l => l.canLoad(source));

    if (!loader) {
      throw new Error(`No loader found for: ${source}`);
    }

    console.log(`   Loading: ${source}`);
    return loader.load(source);
  }

  async loadBatch(sources: string[]): Promise<Document[]> {
    const allDocs: Document[] = [];

    for (const source of sources) {
      try {
        const docs = await this.load(source);
        allDocs.push(...docs);
      } catch (error: any) {
        console.log(`   ⚠️ Failed to load ${source}: ${error.message}`);
      }
    }

    return allDocs;
  }

  async loadDirectory(dir: string, pattern: string = '*'): Promise<Document[]> {
    // In real implementation, would scan directory
    const mockFiles = [
      `${dir}/login.spec.ts`,
      `${dir}/README.md`,
      `${dir}/test-data.json`,
    ];

    return this.loadBatch(mockFiles);
  }
}

// ============================================
// 4. Document Store
// ============================================

class DocumentStore {
  private documents: Map<string, Document> = new Map();

  add(doc: Document): void {
    this.documents.set(doc.id, doc);
  }

  addBatch(docs: Document[]): void {
    docs.forEach(doc => this.add(doc));
  }

  get(id: string): Document | undefined {
    return this.documents.get(id);
  }

  getAll(): Document[] {
    return Array.from(this.documents.values());
  }

  search(query: string): Document[] {
    const lowerQuery = query.toLowerCase();
    return this.getAll().filter(doc =>
      doc.content.toLowerCase().includes(lowerQuery) ||
      doc.metadata.title?.toLowerCase().includes(lowerQuery)
    );
  }

  getByType(type: DocumentType): Document[] {
    return this.getAll().filter(doc => doc.metadata.type === type);
  }

  getByTag(tag: string): Document[] {
    return this.getAll().filter(doc =>
      doc.metadata.tags?.includes(tag)
    );
  }

  getStats(): DocumentStats {
    const docs = this.getAll();
    const byType = new Map<DocumentType, number>();

    docs.forEach(doc => {
      byType.set(doc.metadata.type, (byType.get(doc.metadata.type) || 0) + 1);
    });

    return {
      total: docs.length,
      byType: Object.fromEntries(byType),
      totalCharacters: docs.reduce((sum, doc) => sum + doc.content.length, 0),
    };
  }
}

interface DocumentStats {
  total: number;
  byType: Record<string, number>;
  totalCharacters: number;
}

// ============================================
// 5. Example Usage
// ============================================

async function exampleDocumentLoading() {
  console.log('='.repeat(50));
  console.log('📄 RAG DOCUMENT LOADING');
  console.log('='.repeat(50));

  const manager = new DocumentLoaderManager();
  const store = new DocumentStore();

  console.log('\n📥 Loading Documents:');

  // Load individual files
  const mdDocs = await manager.load('specs/login.md');
  const testDocs = await manager.load('tests/login.spec.ts');
  const dataDocs = await manager.load('data/test-data.json');

  store.addBatch([...mdDocs, ...testDocs, ...dataDocs]);

  console.log('\n📊 Document Store Stats:');
  const stats = store.getStats();
  console.log(`   Total documents: ${stats.total}`);
  console.log(`   Total characters: ${stats.totalCharacters}`);
  console.log(`   By type:`);
  Object.entries(stats.byType).forEach(([type, count]) => {
    console.log(`      - ${type}: ${count}`);
  });

  console.log('\n🔍 Search Results for "login":');
  const results = store.search('login');
  results.forEach(doc => {
    console.log(`   - ${doc.metadata.title || doc.id} (${doc.metadata.type})`);
  });

  console.log('\n📋 Test Code Documents:');
  const testCodeDocs = store.getByType('test-code');
  testCodeDocs.forEach(doc => {
    console.log(`   - ${doc.metadata.title}`);
  });
}

/**
 * EXERCISE:
 * 1. Add PDF document loader
 * 2. Implement HTML page loader
 * 3. Add document versioning
 * 4. Implement incremental loading
 * 5. Add document validation
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you handle large documents?
 * A1: Stream content, implement chunking during load,
 *     use lazy loading, and consider memory limits.
 *
 * Q2: How do you keep documents up to date?
 * A2: Track file modification times, implement
 *     file watchers, and use incremental updates.
 */

/**
 * LEARNING:
 * - Document loading is the foundation of RAG
 * - Different formats need specialized loaders
 * - Metadata enables better retrieval
 * - Batch loading improves efficiency
 *
 * ONE LINER:
 * "Document loading: Feeding knowledge to AI."
 */

export { DocumentLoaderManager, DocumentStore, MarkdownLoader, TestCodeLoader };
