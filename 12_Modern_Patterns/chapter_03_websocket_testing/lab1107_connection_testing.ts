/**
 * Lab 1107: WebSocket Connection Testing
 *
 * CONCEPT:
 * WebSocket connection testing verifies that clients can establish,
 * maintain, and properly close WebSocket connections. This includes
 * testing handshake, authentication, and connection lifecycle.
 *
 * BULLET POINTS:
 * - Connection establishment: Verify handshake succeeds
 * - Authentication: Test token-based WS auth
 * - Connection states: CONNECTING, OPEN, CLOSING, CLOSED
 * - Timeout handling: Test connection timeouts
 * - Error scenarios: Invalid URLs, server unavailable
 *
 * EXAMPLES:
 * - Test successful connection to chat server
 * - Verify authentication failure handling
 * - Test connection timeout behavior
 */

import { test, expect, Page } from '@playwright/test';

// ============================================
// 1. WebSocket Connection States
// ============================================

/*
WebSocket Connection Lifecycle:
┌─────────────────────────────────────────────────────────┐
│ Client                          Server                  │
│   │                               │                     │
│   │──── HTTP Upgrade Request ────▶│                     │
│   │                               │                     │
│   │◀─── 101 Switching Protocols ──│                     │
│   │                               │                     │
│   │◀════════ OPEN ════════════════│                     │
│   │                               │                     │
│   │◀──── Messages (bidirectional) │                     │
│   │                               │                     │
│   │──── Close Frame ─────────────▶│                     │
│   │◀─── Close Frame ──────────────│                     │
│   │                               │                     │
│   │◀════════ CLOSED ══════════════│                     │
└─────────────────────────────────────────────────────────┘
*/

enum WebSocketState {
  CONNECTING = 0,
  OPEN = 1,
  CLOSING = 2,
  CLOSED = 3,
}

interface ConnectionTestResult {
  connected: boolean;
  state: WebSocketState;
  latency?: number;
  error?: string;
  closeCode?: number;
  closeReason?: string;
}

// ============================================
// 2. WebSocket Connection Tester
// ============================================

class WebSocketConnectionTester {
  private url: string;
  private protocols?: string[];
  private headers?: Record<string, string>;

  constructor(
    url: string,
    options?: {
      protocols?: string[];
      headers?: Record<string, string>;
    }
  ) {
    this.url = url;
    this.protocols = options?.protocols;
    this.headers = options?.headers;
  }

  // Test basic connection
  async testConnection(timeoutMs: number = 5000): Promise<ConnectionTestResult> {
    return new Promise((resolve) => {
      const startTime = Date.now();
      let ws: WebSocket;

      const timeout = setTimeout(() => {
        if (ws && ws.readyState !== WebSocketState.CLOSED) {
          ws.close();
        }
        resolve({
          connected: false,
          state: WebSocketState.CLOSED,
          error: 'Connection timeout',
        });
      }, timeoutMs);

      try {
        ws = new WebSocket(this.url, this.protocols);

        ws.onopen = () => {
          clearTimeout(timeout);
          const latency = Date.now() - startTime;
          resolve({
            connected: true,
            state: WebSocketState.OPEN,
            latency,
          });
          ws.close();
        };

        ws.onerror = () => {
          clearTimeout(timeout);
          resolve({
            connected: false,
            state: ws.readyState as WebSocketState,
            error: 'Connection error',
          });
        };

        ws.onclose = (event) => {
          clearTimeout(timeout);
          if (!event.wasClean) {
            resolve({
              connected: false,
              state: WebSocketState.CLOSED,
              closeCode: event.code,
              closeReason: event.reason || 'Connection closed unexpectedly',
            });
          }
        };
      } catch (error: any) {
        clearTimeout(timeout);
        resolve({
          connected: false,
          state: WebSocketState.CLOSED,
          error: error.message,
        });
      }
    });
  }

  // Test connection with authentication
  async testAuthenticatedConnection(
    token: string,
    timeoutMs: number = 5000
  ): Promise<ConnectionTestResult & { authenticated?: boolean }> {
    return new Promise((resolve) => {
      const startTime = Date.now();
      let ws: WebSocket;
      let authenticated = false;

      const timeout = setTimeout(() => {
        if (ws && ws.readyState !== WebSocketState.CLOSED) {
          ws.close();
        }
        resolve({
          connected: false,
          authenticated: false,
          state: WebSocketState.CLOSED,
          error: 'Authentication timeout',
        });
      }, timeoutMs);

      try {
        // Some servers accept token in URL
        const urlWithToken = `${this.url}?token=${token}`;
        ws = new WebSocket(urlWithToken);

        ws.onopen = () => {
          // Send auth message
          ws.send(JSON.stringify({ type: 'auth', token }));
        };

        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            if (data.type === 'auth_success') {
              clearTimeout(timeout);
              authenticated = true;
              resolve({
                connected: true,
                authenticated: true,
                state: WebSocketState.OPEN,
                latency: Date.now() - startTime,
              });
              ws.close();
            } else if (data.type === 'auth_failed') {
              clearTimeout(timeout);
              resolve({
                connected: true,
                authenticated: false,
                state: WebSocketState.OPEN,
                error: data.message || 'Authentication failed',
              });
              ws.close();
            }
          } catch {
            // Non-JSON message, ignore
          }
        };

        ws.onerror = () => {
          clearTimeout(timeout);
          resolve({
            connected: false,
            authenticated: false,
            state: ws.readyState as WebSocketState,
            error: 'Connection error',
          });
        };
      } catch (error: any) {
        clearTimeout(timeout);
        resolve({
          connected: false,
          authenticated: false,
          state: WebSocketState.CLOSED,
          error: error.message,
        });
      }
    });
  }

  // Test reconnection behavior
  async testReconnection(
    maxAttempts: number = 3,
    delayMs: number = 1000
  ): Promise<{ attempts: number; finallyConnected: boolean }> {
    let attempts = 0;

    while (attempts < maxAttempts) {
      attempts++;
      const result = await this.testConnection(3000);

      if (result.connected) {
        return { attempts, finallyConnected: true };
      }

      if (attempts < maxAttempts) {
        await new Promise(r => setTimeout(r, delayMs));
      }
    }

    return { attempts, finallyConnected: false };
  }
}

// ============================================
// 3. Playwright WebSocket Testing
// ============================================

class PlaywrightWebSocketTester {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // Test WebSocket connection from browser context
  async testBrowserConnection(url: string): Promise<ConnectionTestResult> {
    return this.page.evaluate(async (wsUrl) => {
      return new Promise<ConnectionTestResult>((resolve) => {
        const startTime = Date.now();
        const ws = new WebSocket(wsUrl);

        const timeout = setTimeout(() => {
          ws.close();
          resolve({
            connected: false,
            state: 3, // CLOSED
            error: 'Connection timeout',
          });
        }, 5000);

        ws.onopen = () => {
          clearTimeout(timeout);
          resolve({
            connected: true,
            state: 1, // OPEN
            latency: Date.now() - startTime,
          });
          ws.close();
        };

        ws.onerror = () => {
          clearTimeout(timeout);
          resolve({
            connected: false,
            state: ws.readyState,
            error: 'Connection error',
          });
        };
      });
    }, url);
  }

  // Monitor WebSocket connections on page
  async monitorConnections(
    action: () => Promise<void>
  ): Promise<{ url: string; messages: string[] }[]> {
    const connections: { url: string; messages: string[] }[] = [];

    // Listen for WebSocket connections
    this.page.on('websocket', (ws) => {
      const connection = { url: ws.url(), messages: [] as string[] };
      connections.push(connection);

      ws.on('framereceived', (frame) => {
        if (frame.payload) {
          connection.messages.push(frame.payload.toString());
        }
      });
    });

    await action();

    return connections;
  }
}

// ============================================
// 4. Playwright Tests
// ============================================

test.describe('WebSocket Connection Tests', () => {
  test('should establish connection successfully', async ({ page }) => {
    const tester = new PlaywrightWebSocketTester(page);

    // Navigate to page that uses WebSocket
    await page.goto('https://example.com');

    const result = await tester.testBrowserConnection('wss://echo.websocket.org');

    expect(result.connected).toBe(true);
    expect(result.state).toBe(WebSocketState.OPEN);
    expect(result.latency).toBeLessThan(5000);
  });

  test('should handle connection failure gracefully', async ({ page }) => {
    const tester = new PlaywrightWebSocketTester(page);
    await page.goto('https://example.com');

    const result = await tester.testBrowserConnection('wss://invalid.example.com');

    expect(result.connected).toBe(false);
    expect(result.error).toBeDefined();
  });

  test('should monitor WebSocket traffic', async ({ page }) => {
    const tester = new PlaywrightWebSocketTester(page);

    const connections = await tester.monitorConnections(async () => {
      await page.goto('https://example-chat-app.com');
      await page.waitForTimeout(2000);
    });

    // Verify WebSocket was established
    expect(connections.length).toBeGreaterThan(0);
  });
});

/**
 * EXERCISE:
 * 1. Test WebSocket connection with different protocols
 * 2. Implement connection retry with exponential backoff
 * 3. Test authentication flow over WebSocket
 * 4. Monitor and assert on WebSocket messages
 * 5. Test connection behavior under network conditions
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you test WebSocket authentication?
 * A1: Connect, send auth message, wait for auth response.
 *     Test both success and failure scenarios.
 *     Verify connection closes on auth failure.
 *
 * Q2: How do you handle WebSocket reconnection testing?
 * A2: Implement retry logic with configurable attempts and delay.
 *     Test that app reconnects after server restart.
 *     Verify state is restored after reconnection.
 */

/**
 * LEARNING:
 * - WebSocket has 4 states: CONNECTING, OPEN, CLOSING, CLOSED
 * - Test connection establishment, auth, and error handling
 * - Playwright can monitor WebSocket traffic on pages
 * - Always test timeout and reconnection scenarios
 *
 * ONE LINER:
 * "WebSocket connection testing: Verify the handshake before the conversation."
 */

export { WebSocketConnectionTester, PlaywrightWebSocketTester, WebSocketState };
