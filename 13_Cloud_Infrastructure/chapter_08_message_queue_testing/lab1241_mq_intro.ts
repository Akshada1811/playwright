/**
 * Lab 1241: Message Queue Testing Introduction
 *
 * CONCEPT:
 * Message queues (RabbitMQ, Kafka, SQS) enable asynchronous communication
 * between services. Testing requires verifying message publishing, consumption,
 * ordering, and error handling.
 *
 * BULLET POINTS:
 * - Producers: Services that publish messages
 * - Consumers: Services that process messages
 * - Queues/Topics: Where messages are stored
 * - Acknowledgment: Confirming message processing
 * - Dead Letter Queues: Where failed messages go
 *
 * EXAMPLES:
 * - Test order processing via message queue
 * - Verify message format and schema
 * - Test consumer error handling
 */

// ============================================
// 1. Message Queue Interfaces
// ============================================

interface Message<T = any> {
  id: string;
  type: string;
  payload: T;
  timestamp: Date;
  headers?: Record<string, string>;
}

interface PublishOptions {
  exchange?: string;
  routingKey?: string;
  persistent?: boolean;
  priority?: number;
}

interface ConsumeOptions {
  queue: string;
  prefetch?: number;
  autoAck?: boolean;
}

interface MessageQueueClient {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  publish<T>(message: Message<T>, options: PublishOptions): Promise<void>;
  consume<T>(options: ConsumeOptions, handler: (msg: Message<T>) => Promise<void>): Promise<void>;
  ack(messageId: string): Promise<void>;
  nack(messageId: string, requeue?: boolean): Promise<void>;
}

// ============================================
// 2. Mock Message Queue for Testing
// ============================================

class MockMessageQueue implements MessageQueueClient {
  private queues: Map<string, Message[]> = new Map();
  private consumers: Map<string, (msg: Message) => Promise<void>> = new Map();
  private deadLetterQueue: Message[] = [];
  private connected: boolean = false;

  async connect(): Promise<void> {
    this.connected = true;
    console.log('🔌 Connected to mock message queue');
  }

  async disconnect(): Promise<void> {
    this.connected = false;
    console.log('🔌 Disconnected from mock message queue');
  }

  async publish<T>(message: Message<T>, options: PublishOptions): Promise<void> {
    if (!this.connected) throw new Error('Not connected');

    const queue = options.routingKey || 'default';

    if (!this.queues.has(queue)) {
      this.queues.set(queue, []);
    }

    this.queues.get(queue)!.push(message);
    console.log(`📤 Published to ${queue}: ${message.type}`);

    // Trigger consumer if registered
    const consumer = this.consumers.get(queue);
    if (consumer) {
      await this.processMessage(queue, consumer);
    }
  }

  async consume<T>(
    options: ConsumeOptions,
    handler: (msg: Message<T>) => Promise<void>
  ): Promise<void> {
    this.consumers.set(options.queue, handler as any);
    console.log(`👂 Consumer registered for ${options.queue}`);

    // Process existing messages
    const messages = this.queues.get(options.queue) || [];
    for (const msg of messages) {
      await this.processMessage(options.queue, handler as any);
    }
  }

  private async processMessage(
    queue: string,
    handler: (msg: Message) => Promise<void>
  ): Promise<void> {
    const messages = this.queues.get(queue);
    if (!messages || messages.length === 0) return;

    const message = messages.shift()!;

    try {
      await handler(message);
      console.log(`✅ Processed: ${message.type}`);
    } catch (error: any) {
      console.log(`❌ Failed: ${message.type} - ${error.message}`);
      this.deadLetterQueue.push(message);
    }
  }

  async ack(messageId: string): Promise<void> {
    console.log(`✓ Acknowledged: ${messageId}`);
  }

  async nack(messageId: string, requeue: boolean = false): Promise<void> {
    console.log(`✗ Negative ack: ${messageId}, requeue: ${requeue}`);
  }

  // Test helpers
  getQueueLength(queue: string): number {
    return this.queues.get(queue)?.length || 0;
  }

  getDeadLetterQueue(): Message[] {
    return this.deadLetterQueue;
  }

  clearAll(): void {
    this.queues.clear();
    this.consumers.clear();
    this.deadLetterQueue = [];
  }
}

// ============================================
// 3. Message Queue Test Helper
// ============================================

class MessageQueueTestHelper {
  private client: MessageQueueClient;
  private receivedMessages: Message[] = [];

  constructor(client: MessageQueueClient) {
    this.client = client;
  }

  // Publish and wait for processing
  async publishAndWait<T>(
    message: Message<T>,
    options: PublishOptions,
    timeoutMs: number = 5000
  ): Promise<void> {
    await this.client.publish(message, options);

    // Wait for message to be processed
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  // Set up message capture
  async captureMessages(queue: string): Promise<void> {
    await this.client.consume({ queue }, async (msg) => {
      this.receivedMessages.push(msg);
    });
  }

  // Assert message was received
  assertMessageReceived(type: string): Message | undefined {
    const msg = this.receivedMessages.find(m => m.type === type);
    if (!msg) {
      throw new Error(`Expected message of type ${type} but none received`);
    }
    return msg;
  }

  // Assert message payload
  assertPayload<T>(type: string, expected: Partial<T>): void {
    const msg = this.assertMessageReceived(type);

    for (const [key, value] of Object.entries(expected)) {
      if ((msg?.payload as any)[key] !== value) {
        throw new Error(
          `Expected ${key} to be ${value} but was ${(msg?.payload as any)[key]}`
        );
      }
    }
  }

  // Get all received messages
  getReceivedMessages(): Message[] {
    return this.receivedMessages;
  }

  // Clear captured messages
  clear(): void {
    this.receivedMessages = [];
  }
}

// ============================================
// 4. Example: Order Processing Test
// ============================================

interface OrderMessage {
  orderId: string;
  customerId: string;
  items: Array<{ productId: string; quantity: number }>;
  total: number;
}

async function testOrderProcessing() {
  const mq = new MockMessageQueue();
  const helper = new MessageQueueTestHelper(mq);

  await mq.connect();

  // Set up consumer
  await mq.consume<OrderMessage>(
    { queue: 'orders' },
    async (msg) => {
      console.log(`Processing order: ${msg.payload.orderId}`);
      // Simulate order processing
      if (msg.payload.total <= 0) {
        throw new Error('Invalid order total');
      }
    }
  );

  // Test 1: Valid order
  const validOrder: Message<OrderMessage> = {
    id: 'msg-1',
    type: 'order.created',
    payload: {
      orderId: 'ORD-123',
      customerId: 'CUST-456',
      items: [{ productId: 'PROD-1', quantity: 2 }],
      total: 99.99,
    },
    timestamp: new Date(),
  };

  await helper.publishAndWait(validOrder, { routingKey: 'orders' });
  console.log('✅ Test 1: Valid order processed');

  // Test 2: Invalid order (should go to DLQ)
  const invalidOrder: Message<OrderMessage> = {
    id: 'msg-2',
    type: 'order.created',
    payload: {
      orderId: 'ORD-124',
      customerId: 'CUST-456',
      items: [],
      total: -10, // Invalid!
    },
    timestamp: new Date(),
  };

  await helper.publishAndWait(invalidOrder, { routingKey: 'orders' });

  const dlq = mq.getDeadLetterQueue();
  if (dlq.length === 1) {
    console.log('✅ Test 2: Invalid order sent to DLQ');
  }

  await mq.disconnect();
}

/**
 * EXERCISE:
 * 1. Set up RabbitMQ or Kafka locally with Docker
 * 2. Write tests for message publishing
 * 3. Test consumer error handling
 * 4. Verify message ordering
 * 5. Test dead letter queue processing
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you test message ordering?
 * A1: Publish messages with sequence numbers, consume them,
 *     and verify they arrive in the expected order.
 *
 * Q2: How do you test idempotency?
 * A2: Publish the same message twice and verify the consumer
 *     handles it correctly (e.g., doesn't create duplicate records).
 */

/**
 * LEARNING:
 * - Message queue testing requires mock or real queue setup
 * - Test both happy path and error scenarios
 * - Verify dead letter queue handling
 * - Test message ordering and idempotency
 *
 * ONE LINER:
 * "Message queue testing: Verify async communication works reliably."
 */

export { MockMessageQueue, MessageQueueTestHelper, testOrderProcessing };
