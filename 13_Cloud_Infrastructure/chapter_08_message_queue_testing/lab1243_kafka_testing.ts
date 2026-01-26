/**
 * Lab 1243: Apache Kafka Testing
 *
 * CONCEPT:
 * Apache Kafka is a distributed streaming platform for high-throughput
 * messaging. Testing Kafka involves verifying producers, consumers,
 * topics, partitions, and message ordering.
 *
 * BULLET POINTS:
 * - Producer testing
 * - Consumer testing
 * - Topic and partition management
 * - Message ordering verification
 * - Consumer group testing
 *
 * EXAMPLES:
 * - Produce and consume messages
 * - Test consumer group rebalancing
 * - Verify message ordering
 */

// ============================================
// 1. Kafka Configuration
// ============================================

interface KafkaConfig {
  brokers: string[];
  clientId: string;
  groupId?: string;
}

interface KafkaMessage {
  key?: string;
  value: string;
  partition?: number;
  timestamp?: number;
  headers?: Record<string, string>;
}

const TEST_KAFKA_CONFIG: KafkaConfig = {
  brokers: ['localhost:9092'],
  clientId: 'test-client',
  groupId: 'test-group',
};

// ============================================
// 2. Kafka Test Helper
// ============================================

class KafkaTestHelper {
  private config: KafkaConfig;
  private connected: boolean = false;
  private messages: Map<string, KafkaMessage[]> = new Map();

  constructor(config: KafkaConfig = TEST_KAFKA_CONFIG) {
    this.config = config;
  }

  // Connect to Kafka
  async connect(): Promise<void> {
    console.log(`🔗 Connecting to Kafka brokers: ${this.config.brokers.join(', ')}...`);
    this.connected = true;
    console.log('   ✅ Connected');
  }

  // Create topic
  async createTopic(topic: string, partitions: number = 1): Promise<void> {
    console.log(`📁 Creating topic: ${topic} (${partitions} partitions)...`);
    this.messages.set(topic, []);
    console.log('   ✅ Topic created');
  }

  // Produce message
  async produce(topic: string, message: KafkaMessage): Promise<{ partition: number; offset: number }> {
    if (!this.connected) throw new Error('Not connected');

    const topicMessages = this.messages.get(topic) || [];
    const offset = topicMessages.length;
    const partition = message.partition || 0;

    topicMessages.push({
      ...message,
      timestamp: Date.now(),
      partition,
    });
    this.messages.set(topic, topicMessages);

    console.log(`📤 Produced to ${topic}[${partition}]: ${message.value.slice(0, 30)}...`);
    return { partition, offset };
  }

  // Consume messages
  async consume(
    topic: string,
    options: { fromBeginning?: boolean; maxMessages?: number } = {}
  ): Promise<KafkaMessage[]> {
    const topicMessages = this.messages.get(topic) || [];
    const maxMessages = options.maxMessages || topicMessages.length;

    const consumed = topicMessages.slice(0, maxMessages);
    console.log(`📥 Consumed ${consumed.length} messages from ${topic}`);
    return consumed;
  }

  // Wait for message
  async waitForMessage(
    topic: string,
    predicate: (msg: KafkaMessage) => boolean,
    timeoutMs: number = 5000
  ): Promise<KafkaMessage | null> {
    console.log(`⏳ Waiting for message on ${topic}...`);

    const startTime = Date.now();
    while (Date.now() - startTime < timeoutMs) {
      const messages = this.messages.get(topic) || [];
      const found = messages.find(predicate);
      if (found) {
        console.log('   ✅ Message found');
        return found;
      }
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    console.log('   ⏰ Timeout');
    return null;
  }

  // Delete topic
  async deleteTopic(topic: string): Promise<void> {
    console.log(`🗑️ Deleting topic: ${topic}...`);
    this.messages.delete(topic);
    console.log('   ✅ Topic deleted');
  }

  // Get topic info
  getTopicInfo(topic: string): { messageCount: number; partitions: number } {
    const messages = this.messages.get(topic) || [];
    return {
      messageCount: messages.length,
      partitions: 1, // Mock
    };
  }

  // Disconnect
  async disconnect(): Promise<void> {
    console.log('🔌 Disconnecting from Kafka...');
    this.connected = false;
    console.log('   ✅ Disconnected');
  }
}

// ============================================
// 3. Kafka Test Scenarios
// ============================================

interface KafkaTestScenario {
  name: string;
  description: string;
  steps: string[];
}

const KAFKA_TEST_SCENARIOS: KafkaTestScenario[] = [
  {
    name: 'Basic Produce/Consume',
    description: 'Verify message delivery',
    steps: ['Create topic', 'Produce message', 'Consume message', 'Verify content'],
  },
  {
    name: 'Message Ordering',
    description: 'Verify messages are ordered within partition',
    steps: ['Produce multiple messages', 'Consume all', 'Verify order matches'],
  },
  {
    name: 'Consumer Group',
    description: 'Test consumer group rebalancing',
    steps: ['Start consumer 1', 'Start consumer 2', 'Verify partition assignment'],
  },
  {
    name: 'Idempotent Producer',
    description: 'Test exactly-once semantics',
    steps: ['Enable idempotence', 'Produce with retries', 'Verify no duplicates'],
  },
];

// ============================================
// 4. Example Usage
// ============================================

async function exampleKafkaTesting(): Promise<void> {
  console.log('='.repeat(50));
  console.log('📊 APACHE KAFKA TESTING');
  console.log('='.repeat(50));

  // Helper demo
  console.log('\n1️⃣ Kafka Test Demo:\n');
  const kafka = new KafkaTestHelper();
  await kafka.connect();

  await kafka.createTopic('test-events', 3);
  await kafka.produce('test-events', { key: 'user-1', value: JSON.stringify({ event: 'login' }) });
  await kafka.produce('test-events', { key: 'user-1', value: JSON.stringify({ event: 'purchase' }) });

  const messages = await kafka.consume('test-events');
  console.log(`   Received: ${messages.length} messages`);

  // Test scenarios
  console.log('\n2️⃣ Test Scenarios:\n');
  KAFKA_TEST_SCENARIOS.slice(0, 3).forEach(scenario => {
    console.log(`   ${scenario.name}`);
    console.log(`     ${scenario.description}`);
  });

  await kafka.deleteTopic('test-events');
  await kafka.disconnect();
}

// Run example
exampleKafkaTesting();

/**
 * EXERCISE:
 * 1. Set up Kafka test connection
 * 2. Test produce/consume cycle
 * 3. Verify message ordering
 * 4. Test consumer groups
 * 5. Test error handling
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you test message ordering in Kafka?
 * A1: Messages are ordered within a partition. Use same key
 *     to ensure same partition, then verify consume order.
 *
 * Q2: How do you test consumer group rebalancing?
 * A2: Start multiple consumers, verify partition assignment,
 *     stop one consumer, verify rebalancing occurs.
 */

/**
 * LEARNING:
 * - Use testcontainers for isolated Kafka testing
 * - Test message ordering within partitions
 * - Verify consumer group behavior
 * - Test error handling and retries
 *
 * ONE LINER:
 * "Kafka testing: Stream with confidence."
 */

export { KafkaTestHelper, KAFKA_TEST_SCENARIOS, TEST_KAFKA_CONFIG };
