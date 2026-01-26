/**
 * Lab 1249: Complete Message Queue Testing Framework
 *
 * CONCEPT:
 * A complete MQ testing framework provides unified interfaces for
 * testing producers, consumers, and message flow across different
 * queue technologies (RabbitMQ, Kafka, SQS).
 *
 * BULLET POINTS:
 * - Unified producer/consumer interface
 * - Message flow verification
 * - End-to-end testing
 * - Performance testing
 * - Chaos testing
 *
 * EXAMPLES:
 * - Complete message lifecycle test
 * - Multi-queue workflow test
 * - Failure scenario testing
 */

// ============================================
// 1. Unified Message Interface
// ============================================

interface Message {
  id: string;
  type: string;
  payload: Record<string, any>;
  metadata: {
    timestamp: Date;
    correlationId: string;
    source: string;
  };
}

interface QueueAdapter {
  name: string;
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  publish(queue: string, message: Message): Promise<void>;
  consume(queue: string, handler: (msg: Message) => Promise<void>): Promise<void>;
  getQueueDepth(queue: string): Promise<number>;
}

// ============================================
// 2. MQ Test Framework
// ============================================

class MQTestFramework {
  private adapter: QueueAdapter;
  private publishedMessages: Message[] = [];
  private consumedMessages: Message[] = [];
  private errors: { message: Message; error: Error }[] = [];

  constructor(adapter: QueueAdapter) {
    this.adapter = adapter;
  }

  // Setup
  async setup(): Promise<void> {
    console.log(`🔗 Setting up ${this.adapter.name} test framework...`);
    await this.adapter.connect();
    console.log('   ✅ Connected');
  }

  // Publish test message
  async publishMessage(queue: string, type: string, payload: Record<string, any>): Promise<Message> {
    const message: Message = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      type,
      payload,
      metadata: {
        timestamp: new Date(),
        correlationId: `corr_${Date.now()}`,
        source: 'mq-test-framework',
      },
    };

    await this.adapter.publish(queue, message);
    this.publishedMessages.push(message);
    console.log(`📤 Published: ${type} to ${queue}`);
    return message;
  }

  // Start consuming
  async startConsumer(queue: string, handler: (msg: Message) => Promise<void>): Promise<void> {
    console.log(`📥 Starting consumer on ${queue}...`);

    await this.adapter.consume(queue, async (msg) => {
      try {
        await handler(msg);
        this.consumedMessages.push(msg);
      } catch (error: any) {
        this.errors.push({ message: msg, error });
      }
    });
  }

  // Wait for message to be consumed
  async waitForMessage(
    predicate: (msg: Message) => boolean,
    timeoutMs: number = 5000
  ): Promise<Message | null> {
    console.log('⏳ Waiting for message...');

    const startTime = Date.now();
    while (Date.now() - startTime < timeoutMs) {
      const found = this.consumedMessages.find(predicate);
      if (found) {
        console.log('   ✅ Message found');
        return found;
      }
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    console.log('   ⏰ Timeout');
    return null;
  }

  // Verify message flow
  async verifyMessageFlow(
    sourceQueue: string,
    targetQueue: string,
    messageType: string
  ): Promise<boolean> {
    console.log(`🔄 Verifying flow: ${sourceQueue} -> ${targetQueue}`);

    // Publish to source
    const message = await this.publishMessage(sourceQueue, messageType, { test: true });

    // Wait for it to appear in target
    const found = await this.waitForMessage(
      msg => msg.metadata.correlationId === message.metadata.correlationId
    );

    return found !== null;
  }

  // Test throughput
  async testThroughput(queue: string, messageCount: number): Promise<{
    publishRate: number;
    consumeRate: number;
    totalTime: number;
  }> {
    console.log(`⚡ Testing throughput: ${messageCount} messages...`);

    const startTime = Date.now();

    // Publish all messages
    const publishStart = Date.now();
    for (let i = 0; i < messageCount; i++) {
      await this.publishMessage(queue, 'throughput-test', { index: i });
    }
    const publishTime = Date.now() - publishStart;

    // Wait for all to be consumed
    const consumeStart = Date.now();
    while (this.consumedMessages.length < messageCount) {
      await new Promise(resolve => setTimeout(resolve, 100));
      if (Date.now() - consumeStart > 30000) break; // 30s timeout
    }
    const consumeTime = Date.now() - consumeStart;

    const totalTime = Date.now() - startTime;

    return {
      publishRate: messageCount / (publishTime / 1000),
      consumeRate: messageCount / (consumeTime / 1000),
      totalTime,
    };
  }

  // Get test results
  getResults(): {
    published: number;
    consumed: number;
    errors: number;
    successRate: number;
  } {
    const published = this.publishedMessages.length;
    const consumed = this.consumedMessages.length;
    const errors = this.errors.length;

    return {
      published,
      consumed,
      errors,
      successRate: published > 0 ? (consumed / published) * 100 : 0,
    };
  }

  // Teardown
  async teardown(): Promise<void> {
    console.log('🧹 Tearing down...');
    await this.adapter.disconnect();
    this.publishedMessages = [];
    this.consumedMessages = [];
    this.errors = [];
    console.log('   ✅ Cleanup complete');
  }
}

// ============================================
// 3. MQ Testing Checklist
// ============================================

const MQ_TESTING_CHECKLIST = {
  producer: [
    '[ ] Message serialization',
    '[ ] Retry on failure',
    '[ ] Idempotent publishing',
    '[ ] Message ordering (if required)',
  ],
  consumer: [
    '[ ] Message deserialization',
    '[ ] Idempotent processing',
    '[ ] Error handling',
    '[ ] Acknowledgment',
  ],
  integration: [
    '[ ] End-to-end message flow',
    '[ ] Multi-queue workflows',
    '[ ] DLQ handling',
    '[ ] Monitoring and alerting',
  ],
  performance: [
    '[ ] Throughput testing',
    '[ ] Latency testing',
    '[ ] Backpressure handling',
    '[ ] Resource usage',
  ],
};

// ============================================
// 4. Example Usage
// ============================================

async function exampleCompleteMQTesting(): Promise<void> {
  console.log('='.repeat(50));
  console.log('📬 COMPLETE MESSAGE QUEUE TESTING');
  console.log('='.repeat(50));

  // Mock adapter
  const mockAdapter: QueueAdapter = {
    name: 'MockMQ',
    connect: async () => {},
    disconnect: async () => {},
    publish: async () => {},
    consume: async () => {},
    getQueueDepth: async () => 0,
  };

  const framework = new MQTestFramework(mockAdapter);
  await framework.setup();

  // Publish messages
  console.log('\n1️⃣ Publishing Messages:\n');
  await framework.publishMessage('orders', 'order.created', { orderId: 'ORD-001' });
  await framework.publishMessage('orders', 'order.updated', { orderId: 'ORD-001' });

  // Results
  console.log('\n2️⃣ Test Results:\n');
  const results = framework.getResults();
  console.log(`   Published: ${results.published}`);
  console.log(`   Consumed: ${results.consumed}`);
  console.log(`   Success Rate: ${results.successRate}%`);

  // Checklist
  console.log('\n3️⃣ Testing Checklist:\n');
  Object.entries(MQ_TESTING_CHECKLIST).forEach(([category, items]) => {
    console.log(`   ${category.toUpperCase()}:`);
    items.slice(0, 2).forEach(item => console.log(`     ${item}`));
  });

  await framework.teardown();
}

// Run example
exampleCompleteMQTesting();

/**
 * EXERCISE:
 * 1. Set up MQ test framework
 * 2. Test producer functionality
 * 3. Test consumer functionality
 * 4. Test end-to-end message flow
 * 5. Run performance tests
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you test message ordering?
 * A1: Publish numbered messages, consume them, verify order.
 *     For Kafka, use same partition key.
 *
 * Q2: How do you test at-least-once delivery?
 * A2: Publish message, kill consumer before ack, restart,
 *     verify message is redelivered.
 */

/**
 * LEARNING:
 * - Use unified interface for different MQ systems
 * - Test both happy path and failure scenarios
 * - Verify message flow end-to-end
 * - Include performance testing
 *
 * ONE LINER:
 * "Complete MQ testing: From publish to consume, verified."
 */

export { MQTestFramework, MQ_TESTING_CHECKLIST };
