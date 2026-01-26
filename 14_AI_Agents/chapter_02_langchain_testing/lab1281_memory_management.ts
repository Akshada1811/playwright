/**
 * Lab 1281: LangChain Memory Management
 *
 * CONCEPT:
 * Memory allows LLM agents to remember previous interactions and
 * context. For test automation, memory helps agents track what
 * tests were generated, what failed, and what was learned.
 *
 * BULLET POINTS:
 * - Buffer Memory: Store recent conversation history
 * - Summary Memory: Summarize long conversations
 * - Entity Memory: Track specific entities (tests, pages)
 * - Vector Memory: Semantic search over history
 * - Persistent Memory: Save/load across sessions
 *
 * EXAMPLES:
 * - Remember which tests were already generated
 * - Track test failures and their fixes
 * - Maintain context across test sessions
 */

// ============================================
// 1. Memory Types
// ============================================

interface MemoryMessage {
  role: 'human' | 'ai' | 'system';
  content: string;
  timestamp: Date;
  metadata?: Record<string, any>;
}

interface Memory {
  add(message: MemoryMessage): void;
  get(): MemoryMessage[];
  clear(): void;
  getContext(): string;
}

// ============================================
// 2. Buffer Memory
// ============================================

class BufferMemory implements Memory {
  private messages: MemoryMessage[] = [];
  private maxMessages: number;

  constructor(maxMessages: number = 10) {
    this.maxMessages = maxMessages;
  }

  add(message: MemoryMessage): void {
    this.messages.push(message);

    // Trim if exceeds max
    if (this.messages.length > this.maxMessages) {
      this.messages = this.messages.slice(-this.maxMessages);
    }
  }

  get(): MemoryMessage[] {
    return [...this.messages];
  }

  clear(): void {
    this.messages = [];
  }

  getContext(): string {
    return this.messages
      .map(m => `${m.role}: ${m.content}`)
      .join('\n');
  }
}

// ============================================
// 3. Summary Memory
// ============================================

class SummaryMemory implements Memory {
  private messages: MemoryMessage[] = [];
  private summary: string = '';
  private summaryThreshold: number;

  constructor(summaryThreshold: number = 5) {
    this.summaryThreshold = summaryThreshold;
  }

  add(message: MemoryMessage): void {
    this.messages.push(message);

    // Summarize when threshold reached
    if (this.messages.length >= this.summaryThreshold) {
      this.summarize();
    }
  }

  private summarize(): void {
    // In real implementation, use LLM to summarize
    const recentContent = this.messages
      .map(m => m.content)
      .join(' ')
      .substring(0, 200);

    this.summary = `Previous context: ${recentContent}...`;
    this.messages = []; // Clear after summarizing
  }

  get(): MemoryMessage[] {
    return [...this.messages];
  }

  clear(): void {
    this.messages = [];
    this.summary = '';
  }

  getContext(): string {
    const recent = this.messages
      .map(m => `${m.role}: ${m.content}`)
      .join('\n');

    return this.summary ? `${this.summary}\n\nRecent:\n${recent}` : recent;
  }
}

// ============================================
// 4. Entity Memory
// ============================================

interface Entity {
  name: string;
  type: string;
  attributes: Record<string, any>;
  lastUpdated: Date;
}

class EntityMemory implements Memory {
  private messages: MemoryMessage[] = [];
  private entities: Map<string, Entity> = new Map();

  add(message: MemoryMessage): void {
    this.messages.push(message);

    // Extract entities from message
    this.extractEntities(message);
  }

  private extractEntities(message: MemoryMessage): void {
    // Simple entity extraction (in real impl, use NER)
    const content = message.content;

    // Extract test names
    const testMatches = content.matchAll(/test[:\s]+['"]([^'"]+)['"]/gi);
    for (const match of testMatches) {
      this.updateEntity(match[1], 'test', { mentioned: true });
    }

    // Extract page URLs
    const urlMatches = content.matchAll(/(https?:\/\/[^\s]+)/g);
    for (const match of urlMatches) {
      this.updateEntity(match[1], 'page', { url: match[1] });
    }

    // Extract selectors
    const selectorMatches = content.matchAll(/selector[:\s]+['"]([^'"]+)['"]/gi);
    for (const match of selectorMatches) {
      this.updateEntity(match[1], 'selector', { value: match[1] });
    }
  }

  updateEntity(name: string, type: string, attributes: Record<string, any>): void {
    const existing = this.entities.get(name);

    if (existing) {
      existing.attributes = { ...existing.attributes, ...attributes };
      existing.lastUpdated = new Date();
    } else {
      this.entities.set(name, {
        name,
        type,
        attributes,
        lastUpdated: new Date(),
      });
    }
  }

  getEntity(name: string): Entity | undefined {
    return this.entities.get(name);
  }

  getEntitiesByType(type: string): Entity[] {
    return Array.from(this.entities.values()).filter(e => e.type === type);
  }

  get(): MemoryMessage[] {
    return [...this.messages];
  }

  clear(): void {
    this.messages = [];
    this.entities.clear();
  }

  getContext(): string {
    const entitySummary = Array.from(this.entities.values())
      .map(e => `- ${e.type}: ${e.name}`)
      .join('\n');

    const recent = this.messages.slice(-5)
      .map(m => `${m.role}: ${m.content}`)
      .join('\n');

    return `Known entities:\n${entitySummary}\n\nRecent:\n${recent}`;
  }
}

// ============================================
// 5. Test Automation Memory
// ============================================

interface TestMemoryEntry {
  testName: string;
  status: 'generated' | 'passed' | 'failed' | 'fixed';
  code?: string;
  error?: string;
  fix?: string;
  timestamp: Date;
}

class TestAutomationMemory {
  private buffer: BufferMemory;
  private entities: EntityMemory;
  private testHistory: Map<string, TestMemoryEntry> = new Map();

  constructor() {
    this.buffer = new BufferMemory(20);
    this.entities = new EntityMemory();
  }

  // Record a conversation message
  addMessage(role: 'human' | 'ai', content: string): void {
    const message: MemoryMessage = {
      role,
      content,
      timestamp: new Date(),
    };

    this.buffer.add(message);
    this.entities.add(message);
  }

  // Record test generation
  recordTestGenerated(testName: string, code: string): void {
    this.testHistory.set(testName, {
      testName,
      status: 'generated',
      code,
      timestamp: new Date(),
    });
  }

  // Record test result
  recordTestResult(testName: string, passed: boolean, error?: string): void {
    const entry = this.testHistory.get(testName);
    if (entry) {
      entry.status = passed ? 'passed' : 'failed';
      entry.error = error;
      entry.timestamp = new Date();
    }
  }

  // Record test fix
  recordTestFix(testName: string, fix: string): void {
    const entry = this.testHistory.get(testName);
    if (entry) {
      entry.status = 'fixed';
      entry.fix = fix;
      entry.timestamp = new Date();
    }
  }

  // Get context for LLM
  getContext(): string {
    const conversationContext = this.buffer.getContext();

    const testSummary = Array.from(this.testHistory.values())
      .map(t => `- ${t.testName}: ${t.status}${t.error ? ` (${t.error})` : ''}`)
      .join('\n');

    return `
Test History:
${testSummary || 'No tests recorded yet'}

Recent Conversation:
${conversationContext}
    `.trim();
  }

  // Get failed tests
  getFailedTests(): TestMemoryEntry[] {
    return Array.from(this.testHistory.values())
      .filter(t => t.status === 'failed');
  }

  // Check if test exists
  hasTest(testName: string): boolean {
    return this.testHistory.has(testName);
  }
}

// ============================================
// 6. Example Usage
// ============================================

function exampleMemoryManagement() {
  const memory = new TestAutomationMemory();

  // Simulate conversation
  memory.addMessage('human', 'Generate tests for https://example.com/login');
  memory.addMessage('ai', 'I will analyze the login page and generate tests.');

  // Record test generation
  memory.recordTestGenerated('login success test', 'test("login", ...)');
  memory.recordTestGenerated('login failure test', 'test("invalid login", ...)');

  // Record results
  memory.recordTestResult('login success test', true);
  memory.recordTestResult('login failure test', false, 'Element not found');

  // Get context for next LLM call
  console.log('Memory Context:');
  console.log(memory.getContext());

  // Get failed tests
  console.log('\nFailed Tests:');
  memory.getFailedTests().forEach(t => {
    console.log(`- ${t.testName}: ${t.error}`);
  });
}

/**
 * EXERCISE:
 * 1. Implement vector memory with embeddings
 * 2. Add persistent storage (file/database)
 * 3. Create memory compression for long sessions
 * 4. Implement memory search functionality
 * 5. Add memory export/import
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: When should you use summary vs buffer memory?
 * A1: Use buffer for short conversations where detail
 *     matters. Use summary for long sessions where
 *     you need to preserve context without token limits.
 *
 * Q2: How do you handle memory in multi-agent systems?
 * A2: Use shared memory for collaboration, private
 *     memory for agent-specific context, and implement
 *     memory synchronization protocols.
 */

/**
 * LEARNING:
 * - Memory enables context across interactions
 * - Different memory types suit different needs
 * - Entity memory tracks specific objects
 * - Test memory tracks automation history
 *
 * ONE LINER:
 * "Memory: Give your agents the ability to remember."
 */

export { BufferMemory, SummaryMemory, EntityMemory, TestAutomationMemory };
