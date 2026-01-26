/**
 * Lab 1244: AWS SQS Testing
 *
 * CONCEPT:
 * Amazon SQS (Simple Queue Service) is a managed message queue.
 * Testing SQS involves verifying message sending, receiving,
 * visibility timeout, and dead letter queue behavior.
 *
 * BULLET POINTS:
 * - Send and receive messages
 * - Visibility timeout testing
 * - FIFO queue ordering
 * - Dead letter queue testing
 * - Message attributes
 *
 * EXAMPLES:
 * - Standard queue testing
 * - FIFO queue deduplication
 * - DLQ redrive testing
 */

// ============================================
// 1. SQS Configuration
// ============================================

interface SQSConfig {
  region: string;
  endpoint?: string; // For LocalStack
  queueUrl: string;
}

interface SQSMessage {
  messageId: string;
  body: string;
  receiptHandle?: string;
  attributes?: Record<string, string>;
  messageAttributes?: Record<string, { dataType: string; stringValue: string }>;
}

const TEST_SQS_CONFIG: SQSConfig = {
  region: 'us-east-1',
  endpoint: 'http://localhost:4566', // LocalStack
  queueUrl: 'http://localhost:4566/000000000000/test-queue',
};

// ============================================
// 2. SQS Test Helper
// ============================================

class SQSTestHelper {
  private config: SQSConfig;
  private messages: SQSMessage[] = [];
  private inFlight: Map<string, SQSMessage> = new Map();

  constructor(config: SQSConfig = TEST_SQS_CONFIG) {
    this.config = config;
  }

  // Send message
  async sendMessage(body: string, attributes?: Record<string, string>): Promise<{ messageId: string }> {
    const messageId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const message: SQSMessage = {
      messageId,
      body,
      attributes,
    };

    this.messages.push(message);
    console.log(`📤 Sent message: ${messageId}`);
    console.log(`   Body: ${body.slice(0, 40)}...`);

    return { messageId };
  }

  // Send batch
  async sendMessageBatch(messages: { body: string; id: string }[]): Promise<{ successful: string[]; failed: string[] }> {
    console.log(`📤 Sending batch of ${messages.length} messages...`);

    const successful: string[] = [];
    for (const msg of messages) {
      await this.sendMessage(msg.body);
      successful.push(msg.id);
    }

    console.log(`   ✅ ${successful.length} sent`);
    return { successful, failed: [] };
  }

  // Receive messages
  async receiveMessages(maxMessages: number = 10, visibilityTimeout: number = 30): Promise<SQSMessage[]> {
    const available = this.messages.splice(0, maxMessages);

    // Simulate visibility timeout
    for (const msg of available) {
      msg.receiptHandle = `receipt_${Date.now()}`;
      this.inFlight.set(msg.receiptHandle, msg);

      // Auto-return to queue after visibility timeout (simplified)
      setTimeout(() => {
        if (this.inFlight.has(msg.receiptHandle!)) {
          this.messages.push(msg);
          this.inFlight.delete(msg.receiptHandle!);
        }
      }, visibilityTimeout * 1000);
    }

    console.log(`📥 Received ${available.length} messages`);
    return available;
  }

  // Delete message
  async deleteMessage(receiptHandle: string): Promise<void> {
    if (this.inFlight.has(receiptHandle)) {
      this.inFlight.delete(receiptHandle);
      console.log(`🗑️ Deleted message: ${receiptHandle.slice(0, 20)}...`);
    }
  }

  // Change visibility timeout
  async changeMessageVisibility(receiptHandle: string, visibilityTimeout: number): Promise<void> {
    console.log(`⏱️ Changed visibility timeout to ${visibilityTimeout}s`);
  }

  // Get queue attributes
  async getQueueAttributes(): Promise<{
    approximateMessages: number;
    approximateMessagesNotVisible: number;
  }> {
    return {
      approximateMessages: this.messages.length,
      approximateMessagesNotVisible: this.inFlight.size,
    };
  }

  // Purge queue
  async purgeQueue(): Promise<void> {
    this.messages = [];
    this.inFlight.clear();
    console.log('🧹 Queue purged');
  }

  // Wait for message
  async waitForMessage(
    predicate: (msg: SQSMessage) => boolean,
    timeoutMs: number = 10000
  ): Promise<SQSMessage | null> {
    console.log('⏳ Waiting for message...');

    const startTime = Date.now();
    while (Date.now() - startTime < timeoutMs) {
      const messages = await this.receiveMessages(10);
      const found = messages.find(predicate);

      if (found) {
        console.log('   ✅ Message found');
        return found;
      }

      // Return unfound messages to queue
      this.messages.push(...messages);
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    console.log('   ⏰ Timeout');
    return null;
  }
}

// ============================================
// 3. SQS Test Scenarios
// ============================================

interface SQSTestScenario {
  name: string;
  queueType: 'standard' | 'fifo';
  description: string;
}

const SQS_TEST_SCENARIOS: SQSTestScenario[] = [
  {
    name: 'Basic Send/Receive',
    queueType: 'standard',
    description: 'Send message, receive, delete',
  },
  {
    name: 'Visibility Timeout',
    queueType: 'standard',
    description: 'Message returns to queue after timeout',
  },
  {
    name: 'FIFO Ordering',
    queueType: 'fifo',
    description: 'Messages received in order sent',
  },
  {
    name: 'Deduplication',
    queueType: 'fifo',
    description: 'Duplicate messages rejected',
  },
  {
    name: 'Dead Letter Queue',
    queueType: 'standard',
    description: 'Failed messages moved to DLQ',
  },
];

// ============================================
// 4. Example Usage
// ============================================

async function exampleSQSTesting(): Promise<void> {
  console.log('='.repeat(50));
  console.log('📬 AWS SQS TESTING');
  console.log('='.repeat(50));

  // Helper demo
  console.log('\n1️⃣ SQS Test Demo:\n');
  const sqs = new SQSTestHelper();

  await sqs.sendMessage(JSON.stringify({ event: 'order_created', orderId: '123' }));
  await sqs.sendMessage(JSON.stringify({ event: 'order_shipped', orderId: '123' }));

  const messages = await sqs.receiveMessages(10);
  for (const msg of messages) {
    console.log(`   Processing: ${msg.body.slice(0, 30)}...`);
    await sqs.deleteMessage(msg.receiptHandle!);
  }

  // Queue attributes
  const attrs = await sqs.getQueueAttributes();
  console.log(`\n   Queue: ${attrs.approximateMessages} available, ${attrs.approximateMessagesNotVisible} in-flight`);

  // Test scenarios
  console.log('\n2️⃣ Test Scenarios:\n');
  SQS_TEST_SCENARIOS.slice(0, 3).forEach(scenario => {
    console.log(`   ${scenario.name} [${scenario.queueType}]`);
    console.log(`     ${scenario.description}`);
  });
}

// Run example
exampleSQSTesting();

/**
 * EXERCISE:
 * 1. Test send/receive cycle
 * 2. Test visibility timeout behavior
 * 3. Test FIFO queue ordering
 * 4. Test dead letter queue
 * 5. Use LocalStack for local testing
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you test visibility timeout?
 * A1: Receive message, don't delete, wait for timeout,
 *     verify message becomes available again.
 *
 * Q2: How do you test locally without AWS?
 * A2: Use LocalStack - a local AWS cloud stack.
 *     Set endpoint to http://localhost:4566.
 */

/**
 * LEARNING:
 * - Use LocalStack for local SQS testing
 * - Test visibility timeout behavior
 * - Verify FIFO ordering and deduplication
 * - Test DLQ for failed message handling
 *
 * ONE LINER:
 * "SQS testing: Queue it, test it, trust it."
 */

export { SQSTestHelper, SQS_TEST_SCENARIOS, TEST_SQS_CONFIG };
