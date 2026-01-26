/**
 * Lab 1246: Message Consumer Testing
 *
 * CONCEPT:
 * Consumer testing verifies that message handlers process messages
 * correctly, handle errors gracefully, and maintain idempotency.
 * This is critical for reliable event-driven systems.
 *
 * BULLET POINTS:
 * - Handler function testing
 * - Error handling verification
 * - Idempotency testing
 * - Retry behavior testing
 * - Side effect verification
 *
 * EXAMPLES:
 * - Order event consumer
 * - Notification consumer
 * - Data sync consumer
 */

// ============================================
// 1. Consumer Handler Interface
// ============================================

interface Message {
  id: string;
  type: string;
  payload: Record<string, any>;
  timestamp: Date;
  retryCount?: number;
}

interface ConsumerResult {
  success: boolean;
  error?: Error;
  shouldRetry?: boolean;
}

type MessageHandler = (message: Message) => Promise<ConsumerResult>;

// ============================================
// 2. Sample Consumer Handlers
// ============================================

class OrderEventConsumer {
  private processedIds: Set<string> = new Set();
  private orders: Map<string, any> = new Map();

  // Handle order created event
  async handleOrderCreated(message: Message): Promise<ConsumerResult> {
    console.log(`📦 Processing order created: ${message.payload.orderId}`);

    // Idempotency check
    if (this.processedIds.has(message.id)) {
      console.log('   ⏭️ Already processed (idempotent)');
      return { success: true };
    }

    try {
      // Process order
      const order = {
        id: message.payload.orderId,
        status: 'created',
        total: message.payload.total,
        createdAt: message.timestamp,
      };

      this.orders.set(order.id, order);
      this.processedIds.add(message.id);

      console.log('   ✅ Order created');
      return { success: true };
    } catch (error: any) {
      console.log(`   ❌ Error: ${error.message}`);
      return { success: false, error, shouldRetry: true };
    }
  }

  // Handle order shipped event
  async handleOrderShipped(message: Message): Promise<ConsumerResult> {
    console.log(`🚚 Processing order shipped: ${message.payload.orderId}`);

    if (this.processedIds.has(message.id)) {
      return { success: true };
    }

    const order = this.orders.get(message.payload.orderId);
    if (!order) {
      console.log('   ⚠️ Order not found');
      return { success: false, shouldRetry: true };
    }

    order.status = 'shipped';
    order.shippedAt = message.timestamp;
    this.processedIds.add(message.id);

    console.log('   ✅ Order marked as shipped');
    return { success: true };
  }

  getOrder(orderId: string): any {
    return this.orders.get(orderId);
  }
}

// ============================================
// 3. Consumer Test Helper
// ============================================

interface ConsumerTestResult {
  message: Message;
  result: ConsumerResult;
  duration: number;
}

class ConsumerTestHelper {
  private results: ConsumerTestResult[] = [];

  // Test handler with message
  async testHandler(handler: MessageHandler, message: Message): Promise<ConsumerTestResult> {
    console.log(`\n🧪 Testing handler with message: ${message.type}`);

    const startTime = Date.now();
    const result = await handler(message);
    const duration = Date.now() - startTime;

    const testResult: ConsumerTestResult = { message, result, duration };
    this.results.push(testResult);

    console.log(`   Duration: ${duration}ms`);
    console.log(`   Success: ${result.success}`);

    return testResult;
  }

  // Test idempotency
  async testIdempotency(handler: MessageHandler, message: Message): Promise<boolean> {
    console.log('\n🔄 Testing idempotency...');

    const result1 = await handler(message);
    const result2 = await handler(message);

    const isIdempotent = result1.success && result2.success;
    console.log(`   ${isIdempotent ? '✅' : '❌'} Idempotency: ${isIdempotent ? 'PASS' : 'FAIL'}`);

    return isIdempotent;
  }

  // Test retry behavior
  async testRetryBehavior(
    handler: MessageHandler,
    message: Message,
    maxRetries: number
  ): Promise<{ attempts: number; finalSuccess: boolean }> {
    console.log(`\n🔁 Testing retry behavior (max ${maxRetries})...`);

    let attempts = 0;
    let result: ConsumerResult;

    do {
      attempts++;
      message.retryCount = attempts - 1;
      result = await handler(message);

      if (!result.success && result.shouldRetry && attempts < maxRetries) {
        console.log(`   Retry ${attempts}...`);
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    } while (!result.success && result.shouldRetry && attempts < maxRetries);

    console.log(`   Attempts: ${attempts}, Final success: ${result.success}`);
    return { attempts, finalSuccess: result.success };
  }

  // Generate report
  generateReport(): string {
    let report = '\n' + '='.repeat(50) + '\n';
    report += '📊 CONSUMER TEST REPORT\n';
    report += '='.repeat(50) + '\n\n';

    const passed = this.results.filter(r => r.result.success).length;
    report += `Summary: ${passed}/${this.results.length} passed\n\n`;

    for (const result of this.results) {
      const icon = result.result.success ? '✅' : '❌';
      report += `${icon} ${result.message.type} (${result.duration}ms)\n`;
      if (result.result.error) {
        report += `   Error: ${result.result.error.message}\n`;
      }
    }

    return report;
  }
}

// ============================================
// 4. Example Usage
// ============================================

async function exampleConsumerTesting(): Promise<void> {
  console.log('='.repeat(50));
  console.log('🔄 MESSAGE CONSUMER TESTING');
  console.log('='.repeat(50));

  const consumer = new OrderEventConsumer();
  const tester = new ConsumerTestHelper();

  // Test order created
  const createMessage: Message = {
    id: 'msg-001',
    type: 'order.created',
    payload: { orderId: 'ORD-123', total: 99.99 },
    timestamp: new Date(),
  };

  await tester.testHandler(
    (msg) => consumer.handleOrderCreated(msg),
    createMessage
  );

  // Test idempotency
  await tester.testIdempotency(
    (msg) => consumer.handleOrderCreated(msg),
    createMessage
  );

  // Test order shipped
  const shipMessage: Message = {
    id: 'msg-002',
    type: 'order.shipped',
    payload: { orderId: 'ORD-123' },
    timestamp: new Date(),
  };

  await tester.testHandler(
    (msg) => consumer.handleOrderShipped(msg),
    shipMessage
  );

  // Verify state
  console.log('\n📋 Final Order State:');
  const order = consumer.getOrder('ORD-123');
  console.log(`   ${JSON.stringify(order)}`);

  console.log(tester.generateReport());
}

// Run example
exampleConsumerTesting();

/**
 * EXERCISE:
 * 1. Test consumer handler logic
 * 2. Verify idempotency
 * 3. Test error handling
 * 4. Test retry behavior
 * 5. Verify side effects
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: Why is idempotency important for consumers?
 * A1: Messages may be delivered multiple times (at-least-once).
 *     Idempotent handlers ensure processing twice has same effect.
 *
 * Q2: How do you test consumer side effects?
 * A2: Mock external dependencies, verify calls were made,
 *     check database state, verify events published.
 */

/**
 * LEARNING:
 * - Always test idempotency
 * - Verify error handling and retry logic
 * - Test with realistic message payloads
 * - Verify side effects (DB, events, notifications)
 *
 * ONE LINER:
 * "Consumer testing: Process once, verify twice."
 */

export { OrderEventConsumer, ConsumerTestHelper };
