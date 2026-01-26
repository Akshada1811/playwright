/**
 * Lab 1242: RabbitMQ Testing
 *
 * CONCEPT:
 * RabbitMQ is a message broker that enables asynchronous communication
 * between services. Testing RabbitMQ involves verifying message publishing,
 * consumption, routing, and error handling.
 *
 * BULLET POINTS:
 * - Publish/Subscribe: Test message routing to queues
 * - Consumer testing: Verify message processing
 * - Dead letter queues: Test failed message handling
 * - Message acknowledgment: Test ack/nack behavior
 * - Exchange types: Direct, fanout, topic, headers
 *
 * EXAMPLES:
 * - Test order placed → notification sent
 * - Test message retry on failure
 * - Test message routing with topics
 */

// ============================================
// 1. RabbitMQ Message Types
// ============================================

interface RabbitMQMessage<T = any> {
  content: T;
  properties: {
    messageId: string;
    correlationId?: string;
    replyTo?: string;
    contentType: string;
    headers?: Record<string, any>;
    timestamp: number;
    expiration?: string;
  };
  fields: {
    exchange: string;
    routingKey: string;
    deliveryTag: number;
    redelivered: boolean;
  };
}

interface QueueConfig {
  name: string;
  durable?: boolean;
  exclusive?: boolean;
  autoDelete?: boolean;
  deadLetterExchange?: string;
  messageTtl?: number;
}

interface ExchangeConfig {
  name: string;
  type: 'direct' | 'fanout' | 'topic' | 'headers';
  durable?: boolean;
}

// ============================================
// 2. RabbitMQ Test Client
// ============================================

class RabbitMQTestClient {
  private connected: boolean = false;
  private queues: Map<string, RabbitMQMessage[]> = new Map();
  private exchanges: Map<string, ExchangeConfig> = new Map();
  private bindings: Map<string, { exchange: string; routingKey: string }[]> = new Map();
  private consumers: Map<string, (msg: RabbitMQMessage) => Promise<void>> = new Map();

  // Connect to RabbitMQ
  async connect(url: string = 'amqp://localhost'): Promise<void> {
    console.log(`🐰 Connecting to RabbitMQ: ${url}`);
    this.connected = true;
  }

  // Disconnect
  async disconnect(): Promise<void> {
    console.log('🐰 Disconnecting from RabbitMQ');
    this.connected = false;
  }

  // Assert queue exists
  async assertQueue(config: QueueConfig): Promise<void> {
    if (!this.queues.has(config.name)) {
      this.queues.set(config.name, []);
    }
    console.log(`📬 Queue asserted: ${config.name}`);
  }

  // Assert exchange exists
  async assertExchange(config: ExchangeConfig): Promise<void> {
    this.exchanges.set(config.name, config);
    console.log(`📤 Exchange asserted: ${config.name} (${config.type})`);
  }

  // Bind queue to exchange
  async bindQueue(queue: string, exchange: string, routingKey: string): Promise<void> {
    const bindings = this.bindings.get(queue) || [];
    bindings.push({ exchange, routingKey });
    this.bindings.set(queue, bindings);
    console.log(`🔗 Bound ${queue} to ${exchange} with key: ${routingKey}`);
  }

  // Publish message
  async publish(
    exchange: string,
    routingKey: string,
    content: any,
    options: Partial<RabbitMQMessage['properties']> = {}
  ): Promise<void> {
    const message: RabbitMQMessage = {
      content,
      properties: {
        messageId: options.messageId || `msg-${Date.now()}`,
        contentType: 'application/json',
        timestamp: Date.now(),
        ...options,
      },
      fields: {
        exchange,
        routingKey,
        deliveryTag: Date.now(),
        redelivered: false,
      },
    };

    // Route message to queues
    for (const [queueName, queueBindings] of this.bindings) {
      for (const binding of queueBindings) {
        if (binding.exchange === exchange && this.matchRoutingKey(binding.routingKey, routingKey)) {
          const queue = this.queues.get(queueName) || [];
          queue.push(message);
          this.queues.set(queueName, queue);
          console.log(`📨 Message routed to ${queueName}`);

          // Trigger consumer if exists
          const consumer = this.consumers.get(queueName);
          if (consumer) {
            await consumer(message);
          }
        }
      }
    }
  }

  // Send to queue directly
  async sendToQueue(queue: string, content: any): Promise<void> {
    await this.publish('', queue, content);
  }

  // Consume messages
  async consume(
    queue: string,
    handler: (msg: RabbitMQMessage) => Promise<void>
  ): Promise<void> {
    this.consumers.set(queue, handler);
    console.log(`👂 Consumer registered for ${queue}`);
  }

  // Get message from queue (for testing)
  async getMessage(queue: string): Promise<RabbitMQMessage | null> {
    const messages = this.queues.get(queue) || [];
    return messages.shift() || null;
  }

  // Get queue length
  getQueueLength(queue: string): number {
    return (this.queues.get(queue) || []).length;
  }

  // Match routing key (supports wildcards)
  private matchRoutingKey(pattern: string, key: string): boolean {
    if (pattern === '#') return true;
    if (pattern === key) return true;

    const patternParts = pattern.split('.');
    const keyParts = key.split('.');

    let pi = 0, ki = 0;
    while (pi < patternParts.length && ki < keyParts.length) {
      if (patternParts[pi] === '#') return true;
      if (patternParts[pi] === '*' || patternParts[pi] === keyParts[ki]) {
        pi++;
        ki++;
      } else {
        return false;
      }
    }

    return pi === patternParts.length && ki === keyParts.length;
  }
}

// ============================================
// 3. RabbitMQ Test Helper
// ============================================

class RabbitMQTestHelper {
  private client: RabbitMQTestClient;
  private receivedMessages: RabbitMQMessage[] = [];

  constructor() {
    this.client = new RabbitMQTestClient();
  }

  async setup(): Promise<void> {
    await this.client.connect();
  }

  async teardown(): Promise<void> {
    await this.client.disconnect();
    this.receivedMessages = [];
  }

  // Set up test queue with consumer
  async setupTestQueue(
    queueName: string,
    exchange: string,
    routingKey: string
  ): Promise<void> {
    await this.client.assertExchange({ name: exchange, type: 'topic' });
    await this.client.assertQueue({ name: queueName });
    await this.client.bindQueue(queueName, exchange, routingKey);

    await this.client.consume(queueName, async (msg) => {
      this.receivedMessages.push(msg);
    });
  }

  // Publish and wait for message
  async publishAndWait(
    exchange: string,
    routingKey: string,
    content: any,
    timeoutMs: number = 5000
  ): Promise<RabbitMQMessage | null> {
    const startCount = this.receivedMessages.length;

    await this.client.publish(exchange, routingKey, content);

    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      if (this.receivedMessages.length > startCount) {
        return this.receivedMessages[this.receivedMessages.length - 1];
      }
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    return null;
  }

  // Assert message received
  assertMessageReceived(
    predicate: (msg: RabbitMQMessage) => boolean
  ): boolean {
    return this.receivedMessages.some(predicate);
  }

  // Get all received messages
  getReceivedMessages(): RabbitMQMessage[] {
    return [...this.receivedMessages];
  }

  // Clear received messages
  clearMessages(): void {
    this.receivedMessages = [];
  }
}

// ============================================
// 4. Example: Order Processing Tests
// ============================================

async function testOrderProcessing() {
  const helper = new RabbitMQTestHelper();

  try {
    await helper.setup();

    // Set up queues
    await helper.setupTestQueue('order-notifications', 'orders', 'order.created');
    await helper.setupTestQueue('inventory-updates', 'orders', 'order.*');

    // Test: Order created triggers notification
    const order = {
      orderId: 'ORD-123',
      customerId: 'CUST-456',
      items: [{ productId: 'PROD-1', quantity: 2 }],
      total: 99.99,
    };

    const message = await helper.publishAndWait('orders', 'order.created', order);

    if (message) {
      console.log('✅ Order notification received');
      console.log(`   Order ID: ${message.content.orderId}`);
    } else {
      console.log('❌ No notification received');
    }

    // Verify both queues received the message
    const messages = helper.getReceivedMessages();
    console.log(`📊 Total messages received: ${messages.length}`);

    // Test: Verify message content
    const hasCorrectOrder = helper.assertMessageReceived(
      msg => msg.content.orderId === 'ORD-123'
    );
    console.log(`✅ Correct order ID: ${hasCorrectOrder}`);

  } finally {
    await helper.teardown();
  }
}

// ============================================
// 5. Dead Letter Queue Testing
// ============================================

class DeadLetterQueueTester {
  private client: RabbitMQTestClient;
  private dlqMessages: RabbitMQMessage[] = [];

  constructor() {
    this.client = new RabbitMQTestClient();
  }

  async setup(mainQueue: string, dlqName: string): Promise<void> {
    await this.client.connect();

    // Set up DLQ
    await this.client.assertExchange({ name: 'dlx', type: 'direct' });
    await this.client.assertQueue({ name: dlqName });
    await this.client.bindQueue(dlqName, 'dlx', mainQueue);

    // Set up main queue with DLQ
    await this.client.assertQueue({
      name: mainQueue,
      deadLetterExchange: 'dlx',
    });

    // Consume DLQ
    await this.client.consume(dlqName, async (msg) => {
      this.dlqMessages.push(msg);
    });
  }

  // Simulate message rejection (sends to DLQ)
  async rejectMessage(queue: string): Promise<void> {
    const msg = await this.client.getMessage(queue);
    if (msg) {
      // In real RabbitMQ, nack with requeue=false sends to DLQ
      await this.client.publish('dlx', queue, msg.content, {
        ...msg.properties,
        headers: { ...msg.properties.headers, 'x-death-reason': 'rejected' },
      });
    }
  }

  getDLQMessages(): RabbitMQMessage[] {
    return [...this.dlqMessages];
  }
}

/**
 * EXERCISE:
 * 1. Set up RabbitMQ with Docker for testing
 * 2. Test message publishing and consumption
 * 3. Test topic routing with wildcards
 * 4. Test dead letter queue handling
 * 5. Test message acknowledgment patterns
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you test message ordering in RabbitMQ?
 * A1: Publish messages with sequence numbers, consume them,
 *     and verify they arrive in order. Note: RabbitMQ guarantees
 *     order only within a single queue with one consumer.
 *
 * Q2: How do you test message retry logic?
 * A2: Set up a consumer that fails on first attempt, verify
 *     message is redelivered (redelivered=true), then succeeds.
 *     Use dead letter queues for messages that exceed retry limit.
 */

/**
 * LEARNING:
 * - Test message routing with different exchange types
 * - Verify consumer behavior with mock handlers
 * - Test dead letter queues for failed messages
 * - Use correlation IDs for request-reply patterns
 *
 * ONE LINER:
 * "RabbitMQ testing: Verify every message finds its destination."
 */

export { RabbitMQTestClient, RabbitMQTestHelper, DeadLetterQueueTester };
