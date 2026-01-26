/**
 * Lab 1282: LangChain Callbacks
 *
 * CONCEPT:
 * Callbacks in LangChain allow you to hook into various stages of
 * chain/agent execution. For test automation, callbacks enable
 * logging, monitoring, progress tracking, and custom integrations.
 *
 * BULLET POINTS:
 * - onLLMStart/End: Track LLM calls
 * - onChainStart/End: Monitor chain execution
 * - onToolStart/End: Track tool usage
 * - onAgentAction: Monitor agent decisions
 * - Custom callbacks: Build your own handlers
 *
 * EXAMPLES:
 * - Log all LLM calls for debugging
 * - Track test generation progress
 * - Send notifications on completion
 */

// ============================================
// 1. Callback Handler Interface
// ============================================

interface CallbackHandler {
  name: string;

  // LLM events
  onLLMStart?(llmName: string, prompts: string[]): void;
  onLLMEnd?(output: string, duration: number): void;
  onLLMError?(error: Error): void;

  // Chain events
  onChainStart?(chainName: string, inputs: Record<string, any>): void;
  onChainEnd?(outputs: Record<string, any>, duration: number): void;
  onChainError?(error: Error): void;

  // Tool events
  onToolStart?(toolName: string, input: string): void;
  onToolEnd?(output: string, duration: number): void;
  onToolError?(error: Error): void;

  // Agent events
  onAgentAction?(action: string, thought: string): void;
  onAgentFinish?(output: string): void;
}

// ============================================
// 2. Callback Manager
// ============================================

class CallbackManager {
  private handlers: CallbackHandler[] = [];

  addHandler(handler: CallbackHandler): void {
    this.handlers.push(handler);
    console.log(`📌 Added callback handler: ${handler.name}`);
  }

  removeHandler(name: string): void {
    this.handlers = this.handlers.filter(h => h.name !== name);
  }

  // Emit events to all handlers
  emit<K extends keyof CallbackHandler>(
    event: K,
    ...args: CallbackHandler[K] extends (...args: infer P) => any ? P : never
  ): void {
    for (const handler of this.handlers) {
      const fn = handler[event];
      if (typeof fn === 'function') {
        try {
          (fn as Function).apply(handler, args);
        } catch (error) {
          console.error(`Callback error in ${handler.name}.${event}:`, error);
        }
      }
    }
  }
}

// ============================================
// 3. Built-in Callback Handlers
// ============================================

// Console Logger
class ConsoleCallbackHandler implements CallbackHandler {
  name = 'ConsoleLogger';

  onLLMStart(llmName: string, prompts: string[]): void {
    console.log(`\n🤖 LLM Start: ${llmName}`);
    console.log(`   Prompts: ${prompts.length}`);
  }

  onLLMEnd(output: string, duration: number): void {
    console.log(`✅ LLM End (${duration}ms)`);
    console.log(`   Output: ${output.substring(0, 50)}...`);
  }

  onLLMError(error: Error): void {
    console.error(`❌ LLM Error: ${error.message}`);
  }

  onChainStart(chainName: string, inputs: Record<string, any>): void {
    console.log(`\n🔗 Chain Start: ${chainName}`);
    console.log(`   Inputs: ${Object.keys(inputs).join(', ')}`);
  }

  onChainEnd(outputs: Record<string, any>, duration: number): void {
    console.log(`✅ Chain End (${duration}ms)`);
  }

  onToolStart(toolName: string, input: string): void {
    console.log(`\n🔧 Tool Start: ${toolName}`);
    console.log(`   Input: ${input.substring(0, 50)}...`);
  }

  onToolEnd(output: string, duration: number): void {
    console.log(`✅ Tool End (${duration}ms)`);
  }

  onAgentAction(action: string, thought: string): void {
    console.log(`\n💭 Agent Action: ${action}`);
    console.log(`   Thought: ${thought}`);
  }

  onAgentFinish(output: string): void {
    console.log(`\n🎯 Agent Finished: ${output}`);
  }
}

// Metrics Collector
class MetricsCallbackHandler implements CallbackHandler {
  name = 'MetricsCollector';

  private metrics = {
    llmCalls: 0,
    llmTotalDuration: 0,
    chainCalls: 0,
    toolCalls: 0,
    errors: 0,
  };

  onLLMStart(): void {
    this.metrics.llmCalls++;
  }

  onLLMEnd(_output: string, duration: number): void {
    this.metrics.llmTotalDuration += duration;
  }

  onLLMError(): void {
    this.metrics.errors++;
  }

  onChainStart(): void {
    this.metrics.chainCalls++;
  }

  onChainError(): void {
    this.metrics.errors++;
  }

  onToolStart(): void {
    this.metrics.toolCalls++;
  }

  onToolError(): void {
    this.metrics.errors++;
  }

  getMetrics() {
    return {
      ...this.metrics,
      avgLLMDuration: this.metrics.llmCalls > 0
        ? this.metrics.llmTotalDuration / this.metrics.llmCalls
        : 0,
    };
  }

  reset(): void {
    this.metrics = {
      llmCalls: 0,
      llmTotalDuration: 0,
      chainCalls: 0,
      toolCalls: 0,
      errors: 0,
    };
  }
}

// Progress Tracker
class ProgressCallbackHandler implements CallbackHandler {
  name = 'ProgressTracker';

  private steps: string[] = [];
  private startTime: number = Date.now();

  onChainStart(chainName: string): void {
    this.steps.push(`Started: ${chainName}`);
    this.logProgress();
  }

  onChainEnd(): void {
    this.steps.push('Chain completed');
    this.logProgress();
  }

  onToolStart(toolName: string): void {
    this.steps.push(`Using tool: ${toolName}`);
    this.logProgress();
  }

  onAgentAction(action: string): void {
    this.steps.push(`Agent action: ${action}`);
    this.logProgress();
  }

  onAgentFinish(): void {
    this.steps.push('Agent finished');
    this.logProgress();
  }

  private logProgress(): void {
    const elapsed = ((Date.now() - this.startTime) / 1000).toFixed(1);
    console.log(`📊 Progress [${elapsed}s]: ${this.steps.length} steps completed`);
  }

  getSteps(): string[] {
    return [...this.steps];
  }
}

// ============================================
// 4. Test Automation Callback
// ============================================

interface TestGenerationEvent {
  type: 'scenario' | 'test' | 'assertion';
  name: string;
  timestamp: Date;
}

class TestGenerationCallbackHandler implements CallbackHandler {
  name = 'TestGenerationTracker';

  private events: TestGenerationEvent[] = [];
  private onProgress?: (event: TestGenerationEvent) => void;

  constructor(onProgress?: (event: TestGenerationEvent) => void) {
    this.onProgress = onProgress;
  }

  onChainEnd(outputs: Record<string, any>): void {
    // Track generated scenarios
    if (outputs.scenarios) {
      const scenarios = Array.isArray(outputs.scenarios)
        ? outputs.scenarios
        : [outputs.scenarios];

      scenarios.forEach((s: string) => {
        this.recordEvent('scenario', s);
      });
    }

    // Track generated tests
    if (outputs.test_code) {
      this.recordEvent('test', 'Generated test code');
    }
  }

  onToolEnd(output: string): void {
    // Track test-related tool outputs
    if (output.includes('test(')) {
      this.recordEvent('test', 'Test generated via tool');
    }
  }

  private recordEvent(type: TestGenerationEvent['type'], name: string): void {
    const event: TestGenerationEvent = {
      type,
      name,
      timestamp: new Date(),
    };

    this.events.push(event);

    if (this.onProgress) {
      this.onProgress(event);
    }
  }

  getEvents(): TestGenerationEvent[] {
    return [...this.events];
  }

  getSummary(): Record<string, number> {
    return this.events.reduce((acc, e) => {
      acc[e.type] = (acc[e.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  }
}

// ============================================
// 5. Example Usage
// ============================================

function exampleCallbacks() {
  const manager = new CallbackManager();

  // Add handlers
  manager.addHandler(new ConsoleCallbackHandler());

  const metrics = new MetricsCallbackHandler();
  manager.addHandler(metrics);

  const testTracker = new TestGenerationCallbackHandler((event) => {
    console.log(`🎯 Test Event: ${event.type} - ${event.name}`);
  });
  manager.addHandler(testTracker);

  // Simulate chain execution
  manager.emit('onChainStart', 'TestGenerationChain', { url: 'https://example.com' });
  manager.emit('onLLMStart', 'GPT-4', ['Analyze this page...']);
  manager.emit('onLLMEnd', 'Found 3 test scenarios', 1500);
  manager.emit('onToolStart', 'write_test', 'scenario: login');
  manager.emit('onToolEnd', 'test("login", async () => {...})', 200);
  manager.emit('onChainEnd', { scenarios: ['login', 'signup'], test_code: 'test(...)' }, 2000);

  // Get metrics
  console.log('\n📊 Metrics:', metrics.getMetrics());
  console.log('📊 Test Summary:', testTracker.getSummary());
}

/**
 * EXERCISE:
 * 1. Create a file logging callback
 * 2. Add webhook notification callback
 * 3. Implement cost tracking callback
 * 4. Create visualization callback
 * 5. Add error alerting callback
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: When should you use callbacks vs direct logging?
 * A1: Use callbacks for decoupled, reusable monitoring
 *     that can be added/removed without changing core
 *     logic. Use direct logging for simple debugging.
 *
 * Q2: How do you handle callback errors?
 * A2: Wrap callback execution in try-catch, log errors
 *     but don't let them break the main execution,
 *     and consider callback priority/ordering.
 */

/**
 * LEARNING:
 * - Callbacks hook into execution stages
 * - Multiple handlers can run simultaneously
 * - Callbacks enable monitoring without code changes
 * - Custom callbacks extend functionality
 *
 * ONE LINER:
 * "Callbacks: Observe and react to every step."
 */

export { CallbackManager, ConsoleCallbackHandler, MetricsCallbackHandler };
