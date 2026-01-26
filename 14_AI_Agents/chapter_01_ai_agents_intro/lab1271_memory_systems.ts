/**
 * Lab 1271: Memory Systems for AI Agents
 *
 * CONCEPT:
 * Memory systems allow AI agents to remember context across interactions.
 * Different memory types serve different purposes: short-term for current
 * conversation, long-term for persistent knowledge, and episodic for
 * specific experiences.
 *
 * BULLET POINTS:
 * - Short-term Memory: Current conversation context
 * - Long-term Memory: Persistent facts and knowledge
 * - Episodic Memory: Specific past experiences
 * - Working Memory: Active processing buffer
 * - Vector Memory: Semantic search over memories
 *
 * EXAMPLES:
 * - Remember test results from previous runs
 * - Store learned patterns about the application
 * - Recall similar past failures for debugging
 */

// ============================================
// 1. Memory Types Overview
// ============================================

/*
Memory System Architecture:
┌─────────────────────────────────────────────────────────┐
│                    MEMORY SYSTEM                        │
│                                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │              SHORT-TERM MEMORY                   │   │
│  │  - Current conversation                          │   │
│  │  - Recent actions and results                    │   │
│  │  - Limited capacity (sliding window)             │   │
│  └─────────────────────────────────────────────────┘   │
│                         │                               │
│                         ▼                               │
│  ┌─────────────────────────────────────────────────┐   │
│  │              WORKING MEMORY                      │   │
│  │  - Active task context                           │   │
│  │  - Current goals and plans                       │   │
│  │  - Intermediate results                          │   │
│  └─────────────────────────────────────────────────┘   │
│                         │                               │
│           ┌─────────────┴─────────────┐                │
│           ▼                           ▼                │
│  ┌─────────────────┐      ┌─────────────────┐         │
│  │  LONG-TERM      │      │   EPISODIC      │         │
│  │  MEMORY         │      │   MEMORY        │         │
│  │  - Facts        │      │  - Experiences  │         │
│  │  - Patterns     │      │  - Test runs    │         │
│  │  - Preferences  │      │  - Failures     │         │
│  └─────────────────┘      └─────────────────┘         │
└─────────────────────────────────────────────────────────┘
*/

// ============================================
// 2. Memory Interfaces
// ============================================

interface MemoryEntry {
  id: string;
  content: string;
  metadata: Record<string, any>;
  timestamp: Date;
  importance: number; // 0-1, used for pruning
}

interface ConversationMessage {
  role: 'user' | 'assistant' | 'system' | 'tool';
  content: string;
  timestamp: Date;
}

interface Episode {
  id: string;
  description: string;
  actions: string[];
  outcome: 'success' | 'failure' | 'partial';
  lessons: string[];
  timestamp: Date;
}

// ============================================
// 3. Short-Term Memory (Conversation Buffer)
// ============================================

class ShortTermMemory {
  private messages: ConversationMessage[] = [];
  private maxMessages: number;

  constructor(maxMessages: number = 20) {
    this.maxMessages = maxMessages;
  }

  add(message: ConversationMessage): void {
    this.messages.push(message);

    // Sliding window - remove oldest messages
    if (this.messages.length > this.maxMessages) {
      this.messages = this.messages.slice(-this.maxMessages);
    }
  }

  getRecent(count?: number): ConversationMessage[] {
    const n = count || this.maxMessages;
    return this.messages.slice(-n);
  }

  getContext(): string {
    return this.messages
      .map(m => `${m.role}: ${m.content}`)
      .join('\n');
  }

  clear(): void {
    this.messages = [];
  }

  // Summarize old messages to save tokens
  summarize(): string {
    if (this.messages.length < 5) {
      return this.getContext();
    }

    const oldMessages = this.messages.slice(0, -5);
    const recentMessages = this.messages.slice(-5);

    // In real implementation, use LLM to summarize
    const summary = `[Summary of ${oldMessages.length} earlier messages]`;

    return summary + '\n' + recentMessages.map(m => `${m.role}: ${m.content}`).join('\n');
  }
}

// ============================================
// 4. Long-Term Memory (Persistent Storage)
// ============================================

class LongTermMemory {
  private memories: Map<string, MemoryEntry> = new Map();
  private maxMemories: number;

  constructor(maxMemories: number = 1000) {
    this.maxMemories = maxMemories;
  }

  store(content: string, metadata: Record<string, any> = {}, importance: number = 0.5): string {
    const id = `mem_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    const entry: MemoryEntry = {
      id,
      content,
      metadata,
      timestamp: new Date(),
      importance,
    };

    this.memories.set(id, entry);

    // Prune if over capacity
    if (this.memories.size > this.maxMemories) {
      this.prune();
    }

    return id;
  }

  retrieve(id: string): MemoryEntry | undefined {
    return this.memories.get(id);
  }

  // Search memories by keyword
  search(query: string): MemoryEntry[] {
    const queryLower = query.toLowerCase();
    return Array.from(this.memories.values())
      .filter(m => m.content.toLowerCase().includes(queryLower))
      .sort((a, b) => b.importance - a.importance);
  }

  // Search by metadata
  searchByMetadata(key: string, value: any): MemoryEntry[] {
    return Array.from(this.memories.values())
      .filter(m => m.metadata[key] === value);
  }

  // Remove least important memories
  private prune(): void {
    const sorted = Array.from(this.memories.entries())
      .sort(([, a], [, b]) => a.importance - b.importance);

    const toRemove = sorted.slice(0, Math.floor(this.maxMemories * 0.2));
    for (const [id] of toRemove) {
      this.memories.delete(id);
    }
  }

  // Update importance based on access
  access(id: string): void {
    const memory = this.memories.get(id);
    if (memory) {
      memory.importance = Math.min(1, memory.importance + 0.1);
    }
  }

  getAll(): MemoryEntry[] {
    return Array.from(this.memories.values());
  }
}

// ============================================
// 5. Episodic Memory (Experience Storage)
// ============================================

class EpisodicMemory {
  private episodes: Episode[] = [];
  private maxEpisodes: number;

  constructor(maxEpisodes: number = 100) {
    this.maxEpisodes = maxEpisodes;
  }

  recordEpisode(
    description: string,
    actions: string[],
    outcome: 'success' | 'failure' | 'partial',
    lessons: string[] = []
  ): string {
    const id = `ep_${Date.now()}`;

    const episode: Episode = {
      id,
      description,
      actions,
      outcome,
      lessons,
      timestamp: new Date(),
    };

    this.episodes.push(episode);

    // Keep only recent episodes
    if (this.episodes.length > this.maxEpisodes) {
      this.episodes = this.episodes.slice(-this.maxEpisodes);
    }

    return id;
  }

  // Find similar past experiences
  findSimilar(description: string): Episode[] {
    const descLower = description.toLowerCase();
    const words = descLower.split(/\s+/);

    return this.episodes
      .map(ep => {
        const epWords = ep.description.toLowerCase().split(/\s+/);
        const overlap = words.filter(w => epWords.includes(w)).length;
        return { episode: ep, score: overlap / words.length };
      })
      .filter(({ score }) => score > 0.3)
      .sort((a, b) => b.score - a.score)
      .map(({ episode }) => episode);
  }

  // Get lessons from failures
  getFailureLessons(): string[] {
    return this.episodes
      .filter(ep => ep.outcome === 'failure')
      .flatMap(ep => ep.lessons);
  }

  // Get successful patterns
  getSuccessPatterns(): string[][] {
    return this.episodes
      .filter(ep => ep.outcome === 'success')
      .map(ep => ep.actions);
  }
}

// ============================================
// 6. Unified Memory System
// ============================================

class AgentMemorySystem {
  public shortTerm: ShortTermMemory;
  public longTerm: LongTermMemory;
  public episodic: EpisodicMemory;

  constructor() {
    this.shortTerm = new ShortTermMemory(20);
    this.longTerm = new LongTermMemory(1000);
    this.episodic = new EpisodicMemory(100);
  }

  // Add conversation message
  addMessage(role: 'user' | 'assistant' | 'system' | 'tool', content: string): void {
    this.shortTerm.add({ role, content, timestamp: new Date() });
  }

  // Store important fact
  remember(fact: string, metadata: Record<string, any> = {}): string {
    return this.longTerm.store(fact, metadata, 0.7);
  }

  // Record test experience
  recordTestRun(
    testName: string,
    steps: string[],
    passed: boolean,
    lessons: string[] = []
  ): void {
    this.episodic.recordEpisode(
      `Test: ${testName}`,
      steps,
      passed ? 'success' : 'failure',
      lessons
    );

    // Also store in long-term if important
    if (!passed) {
      this.longTerm.store(
        `Test "${testName}" failed. Lessons: ${lessons.join(', ')}`,
        { type: 'test_failure', testName },
        0.8
      );
    }
  }

  // Get context for LLM
  getContext(): string {
    const conversation = this.shortTerm.getContext();
    const relevantMemories = this.longTerm.search('').slice(0, 5);
    const recentFailures = this.episodic.getFailureLessons().slice(0, 3);

    return `
## Conversation History
${conversation}

## Relevant Knowledge
${relevantMemories.map(m => `- ${m.content}`).join('\n')}

## Lessons from Past Failures
${recentFailures.map(l => `- ${l}`).join('\n')}
`.trim();
  }

  // Clear all memory
  reset(): void {
    this.shortTerm.clear();
  }
}

// ============================================
// 7. Example Usage
// ============================================

async function demonstrateMemorySystem() {
  const memory = new AgentMemorySystem();

  // Simulate conversation
  memory.addMessage('user', 'Run the login test');
  memory.addMessage('assistant', 'Starting login test...');
  memory.addMessage('tool', 'Test failed: Element not found');
  memory.addMessage('assistant', 'The login test failed because the submit button selector changed.');

  // Store learned fact
  memory.remember('Login button selector changed from #submit to .btn-primary', {
    type: 'selector_change',
    page: 'login',
  });

  // Record test experience
  memory.recordTestRun(
    'login_test',
    ['Navigate to /login', 'Fill email', 'Fill password', 'Click submit'],
    false,
    ['Submit button selector changed', 'Need to update Page Object']
  );

  // Get context for next LLM call
  console.log('Context for LLM:');
  console.log(memory.getContext());

  // Find similar past experiences
  const similar = memory.episodic.findSimilar('login test failing');
  console.log('\nSimilar past experiences:', similar.length);
}

/**
 * EXERCISE:
 * 1. Implement vector-based semantic search for memories
 * 2. Add memory persistence to file/database
 * 3. Implement memory consolidation (merge similar memories)
 * 4. Add time-based decay for memory importance
 * 5. Create memory visualization dashboard
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What's the difference between short-term and long-term memory?
 * A1: Short-term holds current conversation (limited, temporary).
 *     Long-term stores persistent facts and knowledge.
 *     Short-term is like RAM, long-term is like disk storage.
 *
 * Q2: How do you prevent memory from growing unbounded?
 * A2: Use sliding windows for short-term, importance-based
 *     pruning for long-term, and recency limits for episodic.
 */

/**
 * LEARNING:
 * - Memory enables agents to learn from experience
 * - Different memory types serve different purposes
 * - Importance scoring helps prioritize what to remember
 * - Context window limits require smart summarization
 *
 * ONE LINER:
 * "Memory systems: Giving AI agents the ability to learn from the past."
 */

export { ShortTermMemory, LongTermMemory, EpisodicMemory, AgentMemorySystem };
