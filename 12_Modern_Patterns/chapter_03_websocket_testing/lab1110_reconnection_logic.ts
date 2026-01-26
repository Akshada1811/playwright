/**
 * Lab 1110: WebSocket Reconnection Logic
 *
 * CONCEPT:
 * Network connections fail. Robust WebSocket applications need automatic
 * reconnection with exponential backoff, state recovery, and graceful
 * degradation. Learn to test reconnection scenarios.
 *
 * BULLET POINTS:
 * - Exponential backoff
 * - Connection state management
 * - Message queue during disconnect
 * - State recovery
 * - Testing reconnection
 *
 * EXAMPLES:
 * - Reconnection manager
 * - Backoff strategies
 * - State recovery
 */

// ============================================
// 1. Reconnection Configuration
// ============================================

interface ReconnectionConfig {
  maxAttempts: number;
  initialDelay: number;
  maxDelay: number;
  backoffMultiplier: number;
  jitter: boolean;
}

const DEFAULT_CONFIG: ReconnectionConfig = {
  maxAttempts: 10,
  initialDelay: 1000,
  maxDelay: 30000,
  backoffMultiplier: 2,
  jitter: true,
};

// ============================================
// 2. Backoff Calculator
// ============================================

class BackoffCalculator {
  private config: ReconnectionConfig;

  constructor(config: Partial<ReconnectionConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  calculateDelay(attempt: number): number {
    // Exponential backoff
    let delay = this.config.initialDelay * Math.pow(this.config.backoffMultiplier, attempt);

    // Cap at max delay
    delay = Math.min(delay, this.config.maxDelay);

    // Add jitter to prevent thundering herd
    if (this.config.jitter) {
      const jitterRange = delay * 0.2;
      delay += Math.random() * jitterRange - jitterRange / 2;
    }

    return Math.floor(delay);
  }

  shouldRetry(attempt: number): boolean {
    return attempt < this.config.maxAttempts;
  }

  getConfig(): ReconnectionConfig {
    return { ...this.config };
  }
}

// ============================================
// 3. Connection State Manager
// ============================================

type ConnectionState = 'disconnected' | 'connecting' | 'connected' | 'reconnecting' | 'failed';

interface StateChangeEvent {
  previousState: ConnectionState;
  currentState: ConnectionState;
  timestamp: number;
  attempt?: number;
}

class ConnectionStateManager {
  private state: ConnectionState = 'disconnected';
  private stateHistory: StateChangeEvent[] = [];
  private listeners: ((event: StateChangeEvent) => void)[] = [];

  getState(): ConnectionState {
    return this.state;
  }

  setState(newState: ConnectionState, attempt?: number): void {
    const event: StateChangeEvent = {
      previousState: this.state,
      currentState: newState,
      timestamp: Date.now(),
      attempt,
    };

    this.state = newState;
    this.stateHistory.push(event);
    this.listeners.forEach(listener => listener(event));
  }

  onStateChange(listener: (event: StateChangeEvent) => void): void {
    this.listeners.push(listener);
  }

  getHistory(): StateChangeEvent[] {
    return [...this.stateHistory];
  }

  isConnected(): boolean {
    return this.state === 'connected';
  }
}

// ============================================
// 4. Message Queue
// ============================================

interface QueuedMessage {
  id: string;
  data: string;
  timestamp: number;
  retries: number;
}

class MessageQueue {
  private queue: QueuedMessage[] = [];
  private maxSize: number;
  private maxAge: number;

  constructor(maxSize: number = 100, maxAge: number = 60000) {
    this.maxSize = maxSize;
    this.maxAge = maxAge;
  }

  enqueue(data: string): string {
    const id = Math.random().toString(36).substring(2, 11);

    // Remove old messages
    this.cleanup();

    // Check size limit
    if (this.queue.length >= this.maxSize) {
      this.queue.shift(); // Remove oldest
    }

    this.queue.push({
      id,
      data,
      timestamp: Date.now(),
      retries: 0,
    });

    return id;
  }

  dequeue(): QueuedMessage | undefined {
    return this.queue.shift();
  }

  peek(): QueuedMessage | undefined {
    return this.queue[0];
  }

  size(): number {
    return this.queue.length;
  }

  clear(): void {
    this.queue = [];
  }

  private cleanup(): void {
    const now = Date.now();
    this.queue = this.queue.filter(msg => now - msg.timestamp < this.maxAge);
  }

  getAll(): QueuedMessage[] {
    this.cleanup();
    return [...this.queue];
  }
}

// ============================================
// 5. Reconnection Manager
// ============================================

class WebSocketReconnectionManager {
  private backoff: BackoffCalculator;
  private stateManager: ConnectionStateManager;
  private messageQueue: MessageQueue;
  private currentAttempt: number = 0;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(config?: Partial<ReconnectionConfig>) {
    this.backoff = new BackoffCalculator(config);
    this.stateManager = new ConnectionStateManager();
    this.messageQueue = new MessageQueue();
  }

  async connect(): Promise<boolean> {
    this.stateManager.setState('connecting');

    // Simulate connection attempt
    const success = Math.random() > 0.3; // 70% success rate for demo

    if (success) {
      this.stateManager.setState('connected');
      this.currentAttempt = 0;
      await this.flushQueue();
      return true;
    }

    return false;
  }

  async handleDisconnect(): Promise<void> {
    this.stateManager.setState('reconnecting', this.currentAttempt);

    while (this.backoff.shouldRetry(this.currentAttempt)) {
      const delay = this.backoff.calculateDelay(this.currentAttempt);
      console.log(`Reconnect attempt ${this.currentAttempt + 1} in ${delay}ms`);

      await this.wait(delay);

      const connected = await this.connect();
      if (connected) {
        return;
      }

      this.currentAttempt++;
    }

    this.stateManager.setState('failed');
  }

  send(data: string): boolean {
    if (this.stateManager.isConnected()) {
      // Send immediately
      console.log(`Sending: ${data}`);
      return true;
    }

    // Queue for later
    this.messageQueue.enqueue(data);
    return false;
  }

  private async flushQueue(): Promise<void> {
    while (this.messageQueue.size() > 0) {
      const msg = this.messageQueue.dequeue();
      if (msg) {
        console.log(`Flushing queued message: ${msg.data}`);
      }
    }
  }

  private wait(ms: number): Promise<void> {
    return new Promise(resolve => {
      this.reconnectTimer = setTimeout(resolve, ms);
    });
  }

  getState(): ConnectionState {
    return this.stateManager.getState();
  }

  getQueueSize(): number {
    return this.messageQueue.size();
  }
}

// ============================================
// 6. Example Usage
// ============================================

function exampleReconnectionLogic(): void {
  console.log('='.repeat(60));
  console.log('🔄 WEBSOCKET RECONNECTION LOGIC');
  console.log('='.repeat(60));

  // 1. Backoff calculator
  console.log('\n1️⃣ Exponential Backoff:\n');
  const backoff = new BackoffCalculator();
  for (let i = 0; i < 5; i++) {
    console.log(`   Attempt ${i + 1}: ${backoff.calculateDelay(i)}ms`);
  }

  // 2. State manager
  console.log('\n2️⃣ Connection States:\n');
  const stateManager = new ConnectionStateManager();
  stateManager.onStateChange((event) => {
    console.log(`   ${event.previousState} -> ${event.currentState}`);
  });
  stateManager.setState('connecting');
  stateManager.setState('connected');

  // 3. Message queue
  console.log('\n3️⃣ Message Queue:\n');
  const queue = new MessageQueue();
  queue.enqueue('Message 1');
  queue.enqueue('Message 2');
  console.log(`   Queued messages: ${queue.size()}`);

  // 4. Reconnection manager
  console.log('\n4️⃣ Reconnection Manager:\n');
  const manager = new WebSocketReconnectionManager({
    maxAttempts: 5,
    initialDelay: 500,
  });
  console.log(`   Initial state: ${manager.getState()}`);
  manager.send('Test message');
  console.log(`   Queue size: ${manager.getQueueSize()}`);

  // 5. Configuration
  console.log('\n5️⃣ Default Configuration:\n');
  const config = backoff.getConfig();
  console.log(`   Max attempts: ${config.maxAttempts}`);
  console.log(`   Initial delay: ${config.initialDelay}ms`);
  console.log(`   Max delay: ${config.maxDelay}ms`);
}

// Run example
exampleReconnectionLogic();

/**
 * EXERCISE:
 * 1. Implement exponential backoff
 * 2. Manage connection state
 * 3. Queue messages during disconnect
 * 4. Test reconnection scenarios
 * 5. Handle max retries exceeded
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: Why use exponential backoff?
 * A1: Prevents overwhelming the server with
 *     rapid reconnection attempts. Gives the
 *     server time to recover from issues.
 *
 * Q2: How to handle queued messages?
 * A2: Store messages during disconnect, flush
 *     on reconnect. Consider message expiry
 *     and queue size limits.
 */

/**
 * LEARNING:
 * - Use exponential backoff
 * - Track connection state
 * - Queue messages during disconnect
 * - Set reasonable retry limits
 *
 * ONE LINER:
 * "Good reconnection logic makes apps resilient to network issues."
 */

export { BackoffCalculator, ConnectionStateManager, WebSocketReconnectionManager };
