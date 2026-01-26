/**
 * Lab 1113: WebSocket Debugging Techniques
 *
 * CONCEPT:
 * Debugging WebSocket connections requires specialized tools and techniques.
 * Unlike HTTP, WebSocket is a persistent bidirectional connection, making
 * traditional debugging approaches insufficient.
 *
 * BULLET POINTS:
 * - Chrome DevTools WebSocket inspection
 * - Playwright WebSocket interception
 * - Message logging and filtering
 * - Connection state debugging
 * - Timing and latency analysis
 *
 * EXAMPLES:
 * - Real-time message logging
 * - Connection state machines
 * - Replay debugging
 */

import { Page, test } from '@playwright/test';

// ============================================
// 1. WebSocket Debug Logger
// ============================================

interface WebSocketLogEntry {
  timestamp: Date;
  direction: 'sent' | 'received';
  type: 'message' | 'open' | 'close' | 'error';
  data?: any;
  metadata?: Record<string, any>;
}

class WebSocketDebugLogger {
  private logs: WebSocketLogEntry[] = [];
  private filters: ((entry: WebSocketLogEntry) => boolean)[] = [];
  private maxLogs: number = 1000;

  // Log a WebSocket event
  log(
    direction: 'sent' | 'received',
    type: 'message' | 'open' | 'close' | 'error',
    data?: any,
    metadata?: Record<string, any>
  ): void {
    const entry: WebSocketLogEntry = {
      timestamp: new Date(),
      direction,
      type,
      data,
      metadata,
    };

    this.logs.push(entry);

    // Trim if exceeds max
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }

    // Console output
    this.printLog(entry);
  }

  // Print formatted log
  private printLog(entry: WebSocketLogEntry): void {
    const time = entry.timestamp.toISOString().slice(11, 23);
    const arrow = entry.direction === 'sent' ? '→' : '←';
    const icon = this.getTypeIcon(entry.type);

    let dataStr = '';
    if (entry.data) {
      if (typeof entry.data === 'string') {
        dataStr = entry.data.length > 100
          ? entry.data.slice(0, 100) + '...'
          : entry.data;
      } else {
        dataStr = JSON.stringify(entry.data).slice(0, 100);
      }
    }

    console.log(`[${time}] ${icon} ${arrow} ${entry.type.toUpperCase()} ${dataStr}`);
  }

  private getTypeIcon(type: string): string {
    switch (type) {
      case 'message': return '📨';
      case 'open': return '🟢';
      case 'close': return '🔴';
      case 'error': return '❌';
      default: return '📝';
    }
  }

  // Add filter
  addFilter(filter: (entry: WebSocketLogEntry) => boolean): void {
    this.filters.push(filter);
  }

  // Get filtered logs
  getFilteredLogs(): WebSocketLogEntry[] {
    if (this.filters.length === 0) return this.logs;

    return this.logs.filter(entry =>
      this.filters.every(filter => filter(entry))
    );
  }

  // Search logs
  searchLogs(query: string): WebSocketLogEntry[] {
    return this.logs.filter(entry => {
      if (!entry.data) return false;
      const dataStr = typeof entry.data === 'string'
        ? entry.data
        : JSON.stringify(entry.data);
      return dataStr.toLowerCase().includes(query.toLowerCase());
    });
  }

  // Export logs
  exportLogs(format: 'json' | 'har' = 'json'): string {
    if (format === 'json') {
      return JSON.stringify(this.logs, null, 2);
    }

    // HAR-like format
    return JSON.stringify({
      log: {
        version: '1.2',
        entries: this.logs.map(entry => ({
          startedDateTime: entry.timestamp.toISOString(),
          direction: entry.direction,
          type: entry.type,
          data: entry.data,
        })),
      },
    }, null, 2);
  }

  // Clear logs
  clear(): void {
    this.logs = [];
  }

  // Get stats
  getStats(): {
    total: number;
    sent: number;
    received: number;
    errors: number;
  } {
    return {
      total: this.logs.length,
      sent: this.logs.filter(l => l.direction === 'sent').length,
      received: this.logs.filter(l => l.direction === 'received').length,
      errors: this.logs.filter(l => l.type === 'error').length,
    };
  }
}

// ============================================
// 2. Playwright WebSocket Debugger
// ============================================

class PlaywrightWSDebugger {
  private page: Page;
  private logger: WebSocketDebugLogger;

  constructor(page: Page) {
    this.page = page;
    this.logger = new WebSocketDebugLogger();
  }

  // Setup WebSocket interception
  async setupInterception(): Promise<void> {
    // Intercept all WebSocket connections
    this.page.on('websocket', ws => {
      const url = ws.url();
      this.logger.log('received', 'open', null, { url });

      ws.on('framesent', event => {
        this.logger.log('sent', 'message', event.payload);
      });

      ws.on('framereceived', event => {
        this.logger.log('received', 'message', event.payload);
      });

      ws.on('close', () => {
        this.logger.log('received', 'close', null, { url });
      });
    });

    console.log('🔧 WebSocket debugging enabled');
  }

  // Get logger
  getLogger(): WebSocketDebugLogger {
    return this.logger;
  }

  // Print summary
  printSummary(): void {
    const stats = this.logger.getStats();
    console.log('\n📊 WebSocket Debug Summary:');
    console.log(`   Total messages: ${stats.total}`);
    console.log(`   Sent: ${stats.sent}`);
    console.log(`   Received: ${stats.received}`);
    console.log(`   Errors: ${stats.errors}`);
  }
}

// ============================================
// 3. Common WebSocket Issues
// ============================================

interface DebugIssue {
  symptom: string;
  possibleCauses: string[];
  debugSteps: string[];
  fix: string;
}

const WS_DEBUG_ISSUES: DebugIssue[] = [
  {
    symptom: 'Connection fails immediately',
    possibleCauses: [
      'Invalid URL',
      'CORS/CSP blocking',
      'Server not running',
      'Auth token missing',
    ],
    debugSteps: [
      'Check URL format (ws:// or wss://)',
      'Check browser console for errors',
      'Verify server is running',
      'Check Network tab for upgrade request',
    ],
    fix: 'Fix URL, add auth token, or update CORS settings',
  },
  {
    symptom: 'Messages not received',
    possibleCauses: [
      'Message format mismatch',
      'Subscription not active',
      'Server-side error',
      'Message filtering',
    ],
    debugSteps: [
      'Log all incoming messages',
      'Check subscription status',
      'Verify message format matches expected',
      'Check server logs',
    ],
    fix: 'Subscribe to correct channel, fix message format',
  },
  {
    symptom: 'Connection drops randomly',
    possibleCauses: [
      'Ping/pong timeout',
      'Server restart',
      'Network issues',
      'Idle timeout',
    ],
    debugSteps: [
      'Check close code and reason',
      'Monitor ping/pong frames',
      'Check server logs for errors',
      'Test with keepalive messages',
    ],
    fix: 'Implement reconnection logic, add keepalive',
  },
];

// ============================================
// 4. Example Usage
// ============================================

function exampleWSDebugging(): void {
  console.log('='.repeat(50));
  console.log('🔧 WEBSOCKET DEBUGGING');
  console.log('='.repeat(50));

  // Logger demo
  console.log('\n1️⃣ Debug Logger Demo:\n');
  const logger = new WebSocketDebugLogger();
  logger.log('received', 'open', null, { url: 'wss://example.com/ws' });
  logger.log('sent', 'message', { type: 'subscribe', channel: 'orders' });
  logger.log('received', 'message', { type: 'subscribed', channel: 'orders' });
  logger.log('received', 'message', { type: 'order', id: 123 });

  console.log('\n📊 Stats:', logger.getStats());

  // Common issues
  console.log('\n2️⃣ Common Issues:\n');
  WS_DEBUG_ISSUES.forEach(issue => {
    console.log(`   Symptom: ${issue.symptom}`);
    console.log(`   Fix: ${issue.fix}\n`);
  });
}

// Run example
exampleWSDebugging();

/**
 * EXERCISE:
 * 1. Set up WebSocket debug logging
 * 2. Intercept messages with Playwright
 * 3. Filter logs by message type
 * 4. Export logs for analysis
 * 5. Debug a connection failure
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you debug WebSocket in Chrome DevTools?
 * A1: Network tab → WS filter → Select connection → Messages tab.
 *     Shows all sent/received frames with timing.
 *
 * Q2: How do you capture WebSocket traffic in Playwright?
 * A2: page.on('websocket', ws => ...) event listener.
 *     Use ws.on('framesent/framereceived') for messages.
 */

/**
 * LEARNING:
 * - WebSocket debugging requires specialized tools
 * - Log all messages with timestamps
 * - Check close codes for disconnect reasons
 * - Use Playwright's WebSocket events for interception
 *
 * ONE LINER:
 * "Debug WebSockets: Log everything, filter what matters."
 */

export { WebSocketDebugLogger, PlaywrightWSDebugger, WS_DEBUG_ISSUES };
