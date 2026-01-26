/**
 * Lab 1247: Dead Letter Queue (DLQ) Testing
 *
 * CONCEPT:
 * Dead Letter Queues capture messages that fail processing after
 * maximum retries. Testing DLQs ensures failed messages are properly
 * captured, can be analyzed, and reprocessed when fixed.
 *
 * BULLET POINTS:
 * - DLQ configuration testing
 * - Message routing to DLQ
 * - DLQ message inspection
 * - Redrive (reprocess) testing
 * - Alerting on DLQ messages
 *
 * EXAMPLES:
 * - Poison message handling
 * - DLQ monitoring
 * - Message redrive workflow
 */

// ============================================
// 1. DLQ Configuration
// ============================================

interface DLQConfig {
  mainQueueName: string;
  dlqName: string;
  maxReceiveCount: number; // Retries before DLQ
  retentionPeriod: number; // Days to keep in DLQ
}

interface DLQMessage {
  messageId: string;
  originalQueue: string;
  body: string;
  failureReason: string;
  receiveCount: number;
  firstReceivedAt: Date;
  sentToDLQAt: Date;
}

const SAMPLE_DLQ_CONFIG: DLQConfig = {
  mainQueueName: 'orders-queue',
  dlqName: 'orders-queue-dlq',
  maxReceiveCount: 3,
  retentionPeriod: 14,
};

// ============================================
// 2. DLQ Test Helper
// ============================================

class DLQTestHelper {
  private config: DLQConfig;
  private mainQueue: { body: string; receiveCount: number }[] = [];
  private dlq: DLQMessage[] = [];

  constructor(config: DLQConfig = SAMPLE_DLQ_CONFIG) {
    this.config = config;
  }

  // Send message to main queue
  async sendMessage(body: string): Promise<string> {
    const messageId = `msg_${Date.now()}`;
    this.mainQueue.push({ body, receiveCount: 0 });
    console.log(`📤 Sent to ${this.config.mainQueueName}: ${body.slice(0, 30)}...`);
    return messageId;
  }

  // Simulate message processing failure
  async simulateProcessingFailure(messageIndex: number, failureReason: string): Promise<void> {
    const message = this.mainQueue[messageIndex];
    if (!message) return;

    message.receiveCount++;
    console.log(`❌ Processing failed (attempt ${message.receiveCount}): ${failureReason}`);

    // Check if should move to DLQ
    if (message.receiveCount >= this.config.maxReceiveCount) {
      await this.moveToDLQ(messageIndex, failureReason);
    }
  }

  // Move message to DLQ
  private async moveToDLQ(messageIndex: number, failureReason: string): Promise<void> {
    const message = this.mainQueue[messageIndex];

    const dlqMessage: DLQMessage = {
      messageId: `dlq_${Date.now()}`,
      originalQueue: this.config.mainQueueName,
      body: message.body,
      failureReason,
      receiveCount: message.receiveCount,
      firstReceivedAt: new Date(Date.now() - 60000), // Mock
      sentToDLQAt: new Date(),
    };

    this.dlq.push(dlqMessage);
    this.mainQueue.splice(messageIndex, 1);

    console.log(`☠️ Message moved to DLQ: ${this.config.dlqName}`);
  }

  // Get DLQ messages
  getDLQMessages(): DLQMessage[] {
    return [...this.dlq];
  }

  // Inspect DLQ message
  inspectDLQMessage(messageId: string): DLQMessage | undefined {
    return this.dlq.find(m => m.messageId === messageId);
  }

  // Redrive message (move back to main queue)
  async redriveMessage(messageId: string): Promise<boolean> {
    const index = this.dlq.findIndex(m => m.messageId === messageId);
    if (index === -1) return false;

    const message = this.dlq[index];
    this.mainQueue.push({ body: message.body, receiveCount: 0 });
    this.dlq.splice(index, 1);

    console.log(`🔄 Redrived message to ${this.config.mainQueueName}`);
    return true;
  }

  // Redrive all DLQ messages
  async redriveAll(): Promise<number> {
    const count = this.dlq.length;

    for (const message of this.dlq) {
      this.mainQueue.push({ body: message.body, receiveCount: 0 });
    }
    this.dlq = [];

    console.log(`🔄 Redrived ${count} messages`);
    return count;
  }

  // Get DLQ stats
  getDLQStats(): { count: number; oldestMessage: Date | null; failureReasons: Record<string, number> } {
    const failureReasons: Record<string, number> = {};

    for (const msg of this.dlq) {
      failureReasons[msg.failureReason] = (failureReasons[msg.failureReason] || 0) + 1;
    }

    return {
      count: this.dlq.length,
      oldestMessage: this.dlq.length > 0 ? this.dlq[0].sentToDLQAt : null,
      failureReasons,
    };
  }
}

// ============================================
// 3. DLQ Test Scenarios
// ============================================

interface DLQTestScenario {
  name: string;
  description: string;
  steps: string[];
}

const DLQ_TEST_SCENARIOS: DLQTestScenario[] = [
  {
    name: 'Message Routing to DLQ',
    description: 'Verify message moves to DLQ after max retries',
    steps: ['Send message', 'Fail processing 3 times', 'Verify in DLQ'],
  },
  {
    name: 'DLQ Message Inspection',
    description: 'Verify DLQ message contains failure info',
    steps: ['Get DLQ message', 'Check failure reason', 'Check receive count'],
  },
  {
    name: 'Message Redrive',
    description: 'Verify message can be reprocessed',
    steps: ['Redrive from DLQ', 'Verify in main queue', 'Process successfully'],
  },
  {
    name: 'DLQ Alerting',
    description: 'Verify alerts when DLQ has messages',
    steps: ['Configure alert', 'Add message to DLQ', 'Verify alert triggered'],
  },
];

// ============================================
// 4. Example Usage
// ============================================

async function exampleDLQTesting(): Promise<void> {
  console.log('='.repeat(50));
  console.log('☠️ DEAD LETTER QUEUE TESTING');
  console.log('='.repeat(50));

  const dlq = new DLQTestHelper();

  // Simulate failure scenario
  console.log('\n1️⃣ Simulating Processing Failures:\n');
  await dlq.sendMessage(JSON.stringify({ orderId: 'ORD-001', action: 'process' }));

  for (let i = 0; i < 3; i++) {
    await dlq.simulateProcessingFailure(0, 'Invalid order format');
  }

  // Check DLQ
  console.log('\n2️⃣ DLQ Contents:\n');
  const messages = dlq.getDLQMessages();
  messages.forEach(msg => {
    console.log(`   ID: ${msg.messageId}`);
    console.log(`   Reason: ${msg.failureReason}`);
    console.log(`   Attempts: ${msg.receiveCount}`);
  });

  // Stats
  console.log('\n3️⃣ DLQ Stats:\n');
  const stats = dlq.getDLQStats();
  console.log(`   Count: ${stats.count}`);
  console.log(`   Failure reasons: ${JSON.stringify(stats.failureReasons)}`);

  // Test scenarios
  console.log('\n4️⃣ Test Scenarios:\n');
  DLQ_TEST_SCENARIOS.slice(0, 2).forEach(scenario => {
    console.log(`   ${scenario.name}`);
    console.log(`     ${scenario.description}`);
  });
}

// Run example
exampleDLQTesting();

/**
 * EXERCISE:
 * 1. Test message routing to DLQ
 * 2. Inspect DLQ message metadata
 * 3. Test redrive functionality
 * 4. Set up DLQ monitoring
 * 5. Test alerting on DLQ messages
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: When should messages go to DLQ?
 * A1: After max retry attempts, for poison messages that
 *     consistently fail. Preserves them for analysis.
 *
 * Q2: How do you handle DLQ messages?
 * A2: Monitor DLQ count, alert on new messages, analyze
 *     failure reasons, fix issues, redrive messages.
 */

/**
 * LEARNING:
 * - DLQs prevent message loss on failures
 * - Always monitor DLQ message count
 * - Include failure reason in DLQ metadata
 * - Test redrive workflow regularly
 *
 * ONE LINER:
 * "DLQ: Where failed messages get a second chance."
 */

export { DLQTestHelper, DLQ_TEST_SCENARIOS, SAMPLE_DLQ_CONFIG };
