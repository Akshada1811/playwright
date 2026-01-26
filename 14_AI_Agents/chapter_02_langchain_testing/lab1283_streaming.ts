/**
 * Lab 1283: LangChain Streaming
 *
 * CONCEPT:
 * Streaming allows LLM responses to be processed token-by-token
 * as they're generated, rather than waiting for the complete response.
 * This improves UX and enables real-time processing.
 *
 * BULLET POINTS:
 * - Token streaming: Process output incrementally
 * - Event streaming: Stream chain/agent events
 * - Backpressure: Handle slow consumers
 * - Error handling: Recover from stream errors
 * - Buffering: Collect tokens into chunks
 *
 * EXAMPLES:
 * - Show test generation progress in real-time
 * - Stream test execution results
 * - Live code generation display
 */

// ============================================
// 1. Stream Types
// ============================================

interface StreamChunk {
  type: 'token' | 'event' | 'error' | 'done';
  content: string;
  metadata?: Record<string, any>;
}

type StreamCallback = (chunk: StreamChunk) => void;

interface StreamOptions {
  onToken?: (token: string) => void;
  onEvent?: (event: string, data: any) => void;
  onError?: (error: Error) => void;
  onDone?: (fullContent: string) => void;
}

// ============================================
// 2. Streaming LLM (Mock)
// ============================================

class StreamingLLM {
  private delay: number;

  constructor(delay: number = 50) {
    this.delay = delay;
  }

  // Stream tokens
  async *streamTokens(prompt: string): AsyncGenerator<string> {
    // Simulate LLM response based on prompt
    let response: string;

    if (prompt.includes('test')) {
      response = `test('user login', async ({ page }) => {
  await page.goto('/login');
  await page.fill('#email', 'test@example.com');
  await page.fill('#password', 'password123');
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL('/dashboard');
});`;
    } else {
      response = 'This is a streaming response from the LLM.';
    }

    // Stream word by word
    const words = response.split(/(\s+)/);
    for (const word of words) {
      await new Promise(r => setTimeout(r, this.delay));
      yield word;
    }
  }

  // Stream with callback
  async stream(prompt: string, options: StreamOptions): Promise<string> {
    let fullContent = '';

    try {
      for await (const token of this.streamTokens(prompt)) {
        fullContent += token;
        options.onToken?.(token);
      }

      options.onDone?.(fullContent);
      return fullContent;
    } catch (error: any) {
      options.onError?.(error);
      throw error;
    }
  }
}

// ============================================
// 3. Stream Processor
// ============================================

class StreamProcessor {
  private buffer: string = '';
  private lineCallback?: (line: string) => void;
  private codeBlockCallback?: (code: string) => void;

  constructor(options: {
    onLine?: (line: string) => void;
    onCodeBlock?: (code: string) => void;
  }) {
    this.lineCallback = options.onLine;
    this.codeBlockCallback = options.onCodeBlock;
  }

  // Process incoming token
  processToken(token: string): void {
    this.buffer += token;

    // Check for complete lines
    while (this.buffer.includes('\n')) {
      const newlineIndex = this.buffer.indexOf('\n');
      const line = this.buffer.substring(0, newlineIndex);
      this.buffer = this.buffer.substring(newlineIndex + 1);

      this.lineCallback?.(line);
    }

    // Check for code blocks
    this.checkCodeBlocks();
  }

  private checkCodeBlocks(): void {
    const codeBlockRegex = /```[\s\S]*?```/g;
    let match;

    while ((match = codeBlockRegex.exec(this.buffer)) !== null) {
      const code = match[0].replace(/```\w*\n?/g, '').trim();
      this.codeBlockCallback?.(code);
    }
  }

  // Flush remaining buffer
  flush(): string {
    const remaining = this.buffer;
    this.buffer = '';
    return remaining;
  }
}

// ============================================
// 4. Streaming Chain
// ============================================

class StreamingChain {
  private llm: StreamingLLM;
  private name: string;

  constructor(name: string, llm: StreamingLLM) {
    this.name = name;
    this.llm = llm;
  }

  // Run chain with streaming
  async *run(input: Record<string, any>): AsyncGenerator<StreamChunk> {
    yield {
      type: 'event',
      content: 'chain_start',
      metadata: { chain: this.name, input },
    };

    const prompt = this.formatPrompt(input);

    // Stream LLM response
    for await (const token of this.llm.streamTokens(prompt)) {
      yield {
        type: 'token',
        content: token,
      };
    }

    yield {
      type: 'event',
      content: 'chain_end',
      metadata: { chain: this.name },
    };

    yield { type: 'done', content: '' };
  }

  private formatPrompt(input: Record<string, any>): string {
    return `Generate a test for: ${JSON.stringify(input)}`;
  }
}

// ============================================
// 5. Stream Consumer
// ============================================

class StreamConsumer {
  private chunks: StreamChunk[] = [];
  private fullContent: string = '';

  // Consume async generator
  async consume(stream: AsyncGenerator<StreamChunk>): Promise<string> {
    for await (const chunk of stream) {
      this.chunks.push(chunk);

      if (chunk.type === 'token') {
        this.fullContent += chunk.content;
        process.stdout.write(chunk.content); // Real-time display
      } else if (chunk.type === 'event') {
        console.log(`\n[Event: ${chunk.content}]`);
      } else if (chunk.type === 'error') {
        console.error(`\n[Error: ${chunk.content}]`);
      }
    }

    return this.fullContent;
  }

  // Get all chunks
  getChunks(): StreamChunk[] {
    return [...this.chunks];
  }

  // Get full content
  getContent(): string {
    return this.fullContent;
  }
}

// ============================================
// 6. Test Generation Streamer
// ============================================

class TestGenerationStreamer {
  private llm: StreamingLLM;

  constructor() {
    this.llm = new StreamingLLM(30);
  }

  // Stream test generation with progress
  async generateTest(
    scenario: string,
    onProgress: (progress: { stage: string; content: string }) => void
  ): Promise<string> {
    onProgress({ stage: 'starting', content: 'Analyzing scenario...' });

    const processor = new StreamProcessor({
      onLine: (line) => {
        if (line.trim()) {
          onProgress({ stage: 'generating', content: line });
        }
      },
      onCodeBlock: (code) => {
        onProgress({ stage: 'code_complete', content: code });
      },
    });

    const result = await this.llm.stream(
      `Generate Playwright test for: ${scenario}`,
      {
        onToken: (token) => processor.processToken(token),
        onDone: () => {
          processor.flush();
          onProgress({ stage: 'complete', content: 'Test generation complete' });
        },
      }
    );

    return result;
  }
}

// ============================================
// 7. Example Usage
// ============================================

async function exampleStreaming() {
  console.log('=== Streaming LLM Demo ===\n');

  // Basic streaming
  const llm = new StreamingLLM(30);

  console.log('Streaming response:');
  await llm.stream('Generate a test for login', {
    onToken: (token) => process.stdout.write(token),
    onDone: () => console.log('\n\n--- Done ---'),
  });

  // Streaming chain
  console.log('\n=== Streaming Chain Demo ===\n');

  const chain = new StreamingChain('TestGenChain', llm);
  const consumer = new StreamConsumer();

  await consumer.consume(chain.run({ page: 'login', action: 'submit form' }));

  console.log('\n\nTotal chunks:', consumer.getChunks().length);
}

/**
 * EXERCISE:
 * 1. Add stream cancellation support
 * 2. Implement stream buffering with timeout
 * 3. Create stream multiplexing (multiple consumers)
 * 4. Add stream persistence (save to file)
 * 5. Implement stream replay functionality
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: When should you use streaming vs batch?
 * A1: Use streaming for long responses where you want
 *     to show progress, reduce perceived latency, or
 *     process output incrementally. Use batch for
 *     short responses or when you need complete output.
 *
 * Q2: How do you handle stream errors?
 * A2: Implement error callbacks, use try-catch around
 *     stream consumption, provide partial results when
 *     possible, and allow stream resumption.
 */

/**
 * LEARNING:
 * - Streaming improves perceived performance
 * - Async generators enable clean streaming code
 * - Processors can extract structure from streams
 * - Consumers handle stream consumption patterns
 *
 * ONE LINER:
 * "Streaming: See results as they're generated."
 */

export { StreamingLLM, StreamProcessor, StreamingChain, TestGenerationStreamer };
