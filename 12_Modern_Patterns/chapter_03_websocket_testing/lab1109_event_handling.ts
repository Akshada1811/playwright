/**
 * Lab 1109: WebSocket Event Handling
 *
 * CONCEPT:
 * WebSocket connections emit various events: open, message, close, error.
 * Learn to handle these events properly, implement event-driven testing,
 * and ensure robust real-time communication.
 *
 * BULLET POINTS:
 * - Connection lifecycle events
 * - Message event handling
 * - Error event handling
 * - Event-driven testing
 * - Event ordering
 *
 * EXAMPLES:
 * - Event handlers
 * - Event emitter
 * - Test patterns
 */

// ============================================
// 1. WebSocket Event Types
// ============================================

type WebSocketEventType = 'open' | 'message' | 'close' | 'error' | 'ping' | 'pong';

interface WebSocketEvent {
  type: WebSocketEventType;
  timestamp: number;
  data?: unknown;
}

interface OpenEvent extends WebSocketEvent {
  type: 'open';
}

interface MessageEvent extends WebSocketEvent {
  type: 'message';
  data: string | ArrayBuffer;
}

interface CloseEvent extends WebSocketEvent {
  type: 'close';
  data: { code: number; reason: string };
}

interface ErrorEvent extends WebSocketEvent {
  type: 'error';
  data: { message: string };
}

// ============================================
// 2. Event Emitter
// ============================================

type EventHandler<T = unknown> = (event: T) => void;

class WebSocketEventEmitter {
  private handlers: Map<WebSocketEventType, EventHandler[]> = new Map();
  private eventLog: WebSocketEvent[] = [];

  on<T extends WebSocketEvent>(type: T['type'], handler: EventHandler<T>): void {
    const handlers = this.handlers.get(type) || [];
    handlers.push(handler as EventHandler);
    this.handlers.set(type, handlers);
  }

  off(type: WebSocketEventType, handler: EventHandler): void {
    const handlers = this.handlers.get(type) || [];
    const index = handlers.indexOf(handler);
    if (index > -1) {
      handlers.splice(index, 1);
    }
  }

  once<T extends WebSocketEvent>(type: T['type'], handler: EventHandler<T>): void {
    const onceHandler: EventHandler<T> = (event) => {
      handler(event);
      this.off(type, onceHandler as EventHandler);
    };
    this.on(type, onceHandler);
  }

  emit(event: WebSocketEvent): void {
    this.eventLog.push(event);
    const handlers = this.handlers.get(event.type) || [];
    handlers.forEach(handler => {
      try {
        handler(event);
      } catch (e) {
        console.error(`Error in ${event.type} handler:`, e);
      }
    });
  }

  getEventLog(): WebSocketEvent[] {
    return [...this.eventLog];
  }

  clearEventLog(): void {
    this.eventLog = [];
  }
}

// ============================================
// 3. Event Handler Manager
// ============================================

interface EventHandlerConfig {
  onOpen?: () => void;
  onMessage?: (data: string) => void;
  onClose?: (code: number, reason: string) => void;
  onError?: (error: string) => void;
}

class WebSocketEventManager {
  private emitter: WebSocketEventEmitter;
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 5;

  constructor(config: EventHandlerConfig) {
    this.emitter = new WebSocketEventEmitter();
    this.setupHandlers(config);
  }

  private setupHandlers(config: EventHandlerConfig): void {
    if (config.onOpen) {
      this.emitter.on<OpenEvent>('open', () => {
        this.reconnectAttempts = 0;
        config.onOpen!();
      });
    }

    if (config.onMessage) {
      this.emitter.on<MessageEvent>('message', (event) => {
        config.onMessage!(event.data as string);
      });
    }

    if (config.onClose) {
      this.emitter.on<CloseEvent>('close', (event) => {
        config.onClose!(event.data.code, event.data.reason);
      });
    }

    if (config.onError) {
      this.emitter.on<ErrorEvent>('error', (event) => {
        config.onError!(event.data.message);
      });
    }
  }

  handleEvent(event: WebSocketEvent): void {
    this.emitter.emit(event);
  }

  getEmitter(): WebSocketEventEmitter {
    return this.emitter;
  }
}

// ============================================
// 4. Event Testing Utilities
// ============================================

class WebSocketEventTester {
  private events: WebSocketEvent[] = [];
  private waiters: Map<WebSocketEventType, (event: WebSocketEvent) => void> = new Map();

  recordEvent(event: WebSocketEvent): void {
    this.events.push(event);

    const waiter = this.waiters.get(event.type);
    if (waiter) {
      waiter(event);
      this.waiters.delete(event.type);
    }
  }

  async waitForEvent(type: WebSocketEventType, timeout: number = 5000): Promise<WebSocketEvent> {
    // Check if event already received
    const existing = this.events.find(e => e.type === type);
    if (existing) return existing;

    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.waiters.delete(type);
        reject(new Error(`Timeout waiting for ${type} event`));
      }, timeout);

      this.waiters.set(type, (event) => {
        clearTimeout(timer);
        resolve(event);
      });
    });
  }

  assertEventOrder(expectedOrder: WebSocketEventType[]): boolean {
    const actualOrder = this.events.map(e => e.type);

    for (let i = 0; i < expectedOrder.length; i++) {
      if (actualOrder[i] !== expectedOrder[i]) {
        console.error(`Event order mismatch at index ${i}: expected ${expectedOrder[i]}, got ${actualOrder[i]}`);
        return false;
      }
    }

    return true;
  }

  assertEventCount(type: WebSocketEventType, count: number): boolean {
    const actual = this.events.filter(e => e.type === type).length;
    return actual === count;
  }

  getEvents(): WebSocketEvent[] {
    return [...this.events];
  }

  clear(): void {
    this.events = [];
    this.waiters.clear();
  }
}

// ============================================
// 5. Playwright Event Testing
// ============================================

const PLAYWRIGHT_EVENT_TESTS = `
import { test, expect, Page } from '@playwright/test';

test.describe('WebSocket Event Handling', () => {
  test('should handle connection lifecycle', async ({ page }) => {
    const events: string[] = [];

    // Listen for WebSocket events
    page.on('websocket', ws => {
      ws.on('open', () => events.push('open'));
      ws.on('close', () => events.push('close'));
      ws.on('framereceived', () => events.push('message'));
      ws.on('framesent', () => events.push('sent'));
    });

    await page.goto('/chat');
    await page.waitForTimeout(1000);

    expect(events).toContain('open');
  });

  test('should receive messages in order', async ({ page }) => {
    const messages: string[] = [];

    page.on('websocket', ws => {
      ws.on('framereceived', frame => {
        messages.push(frame.payload as string);
      });
    });

    await page.goto('/chat');
    await page.fill('[data-testid="message-input"]', 'Hello');
    await page.click('[data-testid="send-button"]');

    await expect.poll(() => messages.length).toBeGreaterThan(0);
  });
});
`;

// ============================================
// 6. Example Usage
// ============================================

function exampleEventHandling(): void {
  console.log('='.repeat(60));
  console.log('📡 WEBSOCKET EVENT HANDLING');
  console.log('='.repeat(60));

  // 1. Event emitter
  console.log('\n1️⃣ Event Emitter:\n');
  const emitter = new WebSocketEventEmitter();
  emitter.on<OpenEvent>('open', () => console.log('   Connection opened'));
  emitter.emit({ type: 'open', timestamp: Date.now() });

  // 2. Event manager
  console.log('\n2️⃣ Event Manager:\n');
  const manager = new WebSocketEventManager({
    onOpen: () => console.log('   Manager: Connected'),
    onMessage: (data) => console.log(`   Manager: ${data}`),
    onClose: (code) => console.log(`   Manager: Closed (${code})`),
  });
  manager.handleEvent({ type: 'open', timestamp: Date.now() });
  manager.handleEvent({ type: 'message', timestamp: Date.now(), data: 'Hello!' });

  // 3. Event tester
  console.log('\n3️⃣ Event Tester:\n');
  const tester = new WebSocketEventTester();
  tester.recordEvent({ type: 'open', timestamp: Date.now() });
  tester.recordEvent({ type: 'message', timestamp: Date.now(), data: 'test' });
  console.log(`   Events recorded: ${tester.getEvents().length}`);
  console.log(`   Order correct: ${tester.assertEventOrder(['open', 'message'])}`);

  // 4. Event types
  console.log('\n4️⃣ Event Types:\n');
  const eventTypes: WebSocketEventType[] = ['open', 'message', 'close', 'error', 'ping', 'pong'];
  eventTypes.forEach(t => console.log(`   - ${t}`));

  // 5. Once handler
  console.log('\n5️⃣ Once Handler:\n');
  emitter.once<MessageEvent>('message', () => console.log('   First message only'));
  emitter.emit({ type: 'message', timestamp: Date.now(), data: 'msg1' });
  emitter.emit({ type: 'message', timestamp: Date.now(), data: 'msg2' });
}

// Run example
exampleEventHandling();

/**
 * EXERCISE:
 * 1. Implement event handlers
 * 2. Test event ordering
 * 3. Handle connection lifecycle
 * 4. Test error events
 * 5. Verify event data
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How to test event ordering?
 * A1: Record events in an array and compare
 *     against expected order. Use timestamps
 *     to verify timing requirements.
 *
 * Q2: How to handle missed events?
 * A2: Use event buffering, implement replay
 *     mechanisms, and add sequence numbers
 *     to detect gaps.
 */

/**
 * LEARNING:
 * - Handle all lifecycle events
 * - Test event ordering
 * - Use event emitter pattern
 * - Buffer events for testing
 *
 * ONE LINER:
 * "Events are the heartbeat of WebSocket communication."
 */

export { WebSocketEventEmitter, WebSocketEventManager, WebSocketEventTester };
