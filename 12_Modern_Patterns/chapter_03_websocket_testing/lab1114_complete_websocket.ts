/**
 * Lab 1114: Complete WebSocket Testing Framework
 *
 * CONCEPT:
 * This lab brings together all WebSocket testing concepts into a unified
 * framework. It combines connection management, message testing, security,
 * and debugging into a complete testing solution.
 *
 * BULLET POINTS:
 * - Unified WebSocket test framework
 * - Connection lifecycle management
 * - Message validation and assertions
 * - Security and performance testing
 * - CI/CD integration
 *
 * EXAMPLES:
 * - Complete WebSocket test suite
 * - Real-time application testing
 * - Chat/notification system tests
 */

import { test, expect, Page } from '@playwright/test';

// ============================================
// 1. Complete WebSocket Test Framework
// ============================================

interface WSTestConfig {
  url: string;
  protocols?: string[];
  timeout: number;
  reconnect: boolean;
  maxReconnectAttempts: number;
  auth?: {
    type: 'token' | 'cookie' | 'header';
    value: string;
  };
}

const DEFAULT_CONFIG: WSTestConfig = {
  url: 'wss://localhost:8080/ws',
  timeout: 10000,
  reconnect: true,
  maxReconnectAttempts: 3,
};

class WebSocketTestFramework {
  private config: WSTestConfig;
  private ws: WebSocket | null = null;
  private messageQueue: any[] = [];
  private eventLog: { type: string; data: any; time: Date }[] = [];

  constructor(config: Partial<WSTestConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  // Connect to WebSocket
  async connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      const url = this.buildUrl();
      this.ws = new WebSocket(url, this.config.protocols);

      const timeout = setTimeout(() => {
        reject(new Error('Connection timeout'));
      }, this.config.timeout);

      this.ws.onopen = () => {
        clearTimeout(timeout);
        this.logEvent('open', { url });
        resolve();
      };

      this.ws.onerror = (error) => {
        clearTimeout(timeout);
        this.logEvent('error', { error });
        reject(error);
      };

      this.ws.onmessage = (event) => {
        const data = this.parseMessage(event.data);
        this.messageQueue.push(data);
        this.logEvent('message', data);
      };

      this.ws.onclose = (event) => {
        this.logEvent('close', { code: event.code, reason: event.reason });
      };
    });
  }

  // Build URL with auth if needed
  private buildUrl(): string {
    let url = this.config.url;
    if (this.config.auth?.type === 'token') {
      url += `?token=${this.config.auth.value}`;
    }
    return url;
  }

  // Parse message
  private parseMessage(data: any): any {
    try {
      return JSON.parse(data);
    } catch {
      return data;
    }
  }

  // Log event
  private logEvent(type: string, data: any): void {
    this.eventLog.push({ type, data, time: new Date() });
  }

  // Send message
  async send(data: any): Promise<void> {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error('WebSocket not connected');
    }

    const message = typeof data === 'string' ? data : JSON.stringify(data);
    this.ws.send(message);
    this.logEvent('sent', data);
  }

  // Wait for message matching condition
  async waitForMessage(
    condition: (msg: any) => boolean,
    timeout: number = 5000
  ): Promise<any> {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        reject(new Error('Timeout waiting for message'));
      }, timeout);

      // Check existing messages
      const existing = this.messageQueue.find(condition);
      if (existing) {
        clearTimeout(timer);
        resolve(existing);
        return;
      }

      // Wait for new messages
      const checkInterval = setInterval(() => {
        const found = this.messageQueue.find(condition);
        if (found) {
          clearInterval(checkInterval);
          clearTimeout(timer);
          resolve(found);
        }
      }, 50);
    });
  }

  // Disconnect
  async disconnect(code: number = 1000, reason: string = 'Test complete'): Promise<void> {
    if (this.ws) {
      this.ws.close(code, reason);
      this.ws = null;
    }
  }

  // Get all messages
  getMessages(): any[] {
    return [...this.messageQueue];
  }

  // Clear message queue
  clearMessages(): void {
    this.messageQueue = [];
  }

  // Get event log
  getEventLog(): typeof this.eventLog {
    return [...this.eventLog];
  }

  // Get connection state
  getState(): string {
    if (!this.ws) return 'CLOSED';
    const states = ['CONNECTING', 'OPEN', 'CLOSING', 'CLOSED'];
    return states[this.ws.readyState];
  }
}

// ============================================
// 2. WebSocket Test Scenarios
// ============================================

interface WSTestScenario {
  name: string;
  category: string;
  steps: string[];
  assertions: string[];
}

const WS_TEST_SCENARIOS: WSTestScenario[] = [
  {
    name: 'Connection Lifecycle',
    category: 'Connection',
    steps: [
      'Connect to WebSocket server',
      'Verify connection is open',
      'Send ping message',
      'Receive pong response',
      'Close connection gracefully',
    ],
    assertions: [
      'Connection state is OPEN',
      'Pong received within timeout',
      'Close code is 1000 (normal)',
    ],
  },
  {
    name: 'Message Round-Trip',
    category: 'Messaging',
    steps: [
      'Connect to server',
      'Send JSON message',
      'Wait for response',
      'Validate response format',
    ],
    assertions: [
      'Response received',
      'Response matches expected schema',
      'Latency within threshold',
    ],
  },
  {
    name: 'Subscription Flow',
    category: 'Pub/Sub',
    steps: [
      'Connect to server',
      'Subscribe to channel',
      'Receive subscription confirmation',
      'Receive channel messages',
      'Unsubscribe',
    ],
    assertions: [
      'Subscription confirmed',
      'Messages received for subscribed channel',
      'No messages after unsubscribe',
    ],
  },
  {
    name: 'Error Handling',
    category: 'Resilience',
    steps: [
      'Send invalid message',
      'Receive error response',
      'Verify connection still open',
      'Send valid message',
      'Receive normal response',
    ],
    assertions: [
      'Error response received',
      'Connection not closed on error',
      'Subsequent messages work',
    ],
  },
];

// ============================================
// 3. WebSocket Testing Checklist
// ============================================

const WS_TESTING_CHECKLIST = {
  connection: [
    '[ ] Connection with valid credentials',
    '[ ] Connection rejection without auth',
    '[ ] Connection timeout handling',
    '[ ] Reconnection after disconnect',
    '[ ] Multiple concurrent connections',
  ],
  messaging: [
    '[ ] Send and receive JSON messages',
    '[ ] Binary message handling',
    '[ ] Large message handling',
    '[ ] Message ordering',
    '[ ] Message acknowledgment',
  ],
  pubsub: [
    '[ ] Subscribe to channel',
    '[ ] Unsubscribe from channel',
    '[ ] Broadcast messages',
    '[ ] Private messages',
    '[ ] Channel permissions',
  ],
  resilience: [
    '[ ] Server disconnect handling',
    '[ ] Network interruption recovery',
    '[ ] Message queue during reconnect',
    '[ ] Heartbeat/ping-pong',
    '[ ] Graceful degradation',
  ],
  security: [
    '[ ] WSS encryption',
    '[ ] Token validation',
    '[ ] Input sanitization',
    '[ ] Rate limiting',
    '[ ] Origin validation',
  ],
};

// ============================================
// 4. Example Usage
// ============================================

function exampleCompleteWS(): void {
  console.log('='.repeat(50));
  console.log('🌐 COMPLETE WEBSOCKET TESTING FRAMEWORK');
  console.log('='.repeat(50));

  // Test scenarios
  console.log('\n1️⃣ Test Scenarios:\n');
  WS_TEST_SCENARIOS.forEach(scenario => {
    console.log(`   ${scenario.name} [${scenario.category}]`);
  });

  // Checklist
  console.log('\n2️⃣ Testing Checklist:\n');
  console.log('   Connection Tests:');
  WS_TESTING_CHECKLIST.connection.slice(0, 3).forEach(item => {
    console.log(`     ${item}`);
  });

  // Best practices
  console.log('\n3️⃣ Best Practices:\n');
  console.log('   • Always test connection lifecycle');
  console.log('   • Verify message round-trip times');
  console.log('   • Test reconnection logic');
  console.log('   • Validate security controls');
  console.log('   • Monitor for memory leaks');
}

// Run example
exampleCompleteWS();

/**
 * EXERCISE:
 * 1. Set up complete WebSocket test framework
 * 2. Implement all connection lifecycle tests
 * 3. Test subscription/pub-sub flows
 * 4. Add security testing
 * 5. Integrate with CI/CD
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you test WebSocket reconnection?
 * A1: 1) Connect, 2) Force disconnect (server-side or network),
 *     3) Verify client attempts reconnect, 4) Verify messages
 *     queued during disconnect are sent after reconnect.
 *
 * Q2: What's the most important WebSocket test?
 * A2: Connection lifecycle - ensures app handles connect,
 *     disconnect, and reconnect properly. Users depend on this.
 */

/**
 * LEARNING:
 * - Complete WebSocket testing covers connection, messaging, security
 * - Use a framework for consistent test patterns
 * - Always test error and edge cases
 * - Monitor performance and memory
 *
 * ONE LINER:
 * "Complete WebSocket testing: From handshake to goodbye."
 */

export { WebSocketTestFramework, WS_TEST_SCENARIOS, WS_TESTING_CHECKLIST };
