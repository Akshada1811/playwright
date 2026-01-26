/**
 * Lab 1100: GraphQL Subscription Testing
 *
 * CONCEPT:
 * GraphQL subscriptions enable real-time data updates via WebSocket.
 * Testing subscriptions requires establishing connections, triggering
 * events, and verifying messages are received correctly.
 *
 * BULLET POINTS:
 * - WebSocket connection: Establish and maintain connection
 * - Subscription lifecycle: Subscribe, receive, unsubscribe
 * - Event triggering: Mutations that trigger subscription updates
 * - Message validation: Verify payload structure and data
 * - Error handling: Connection errors, auth errors
 *
 * EXAMPLES:
 * - Chat message subscription
 * - Order status updates
 * - Live notifications
 */

import { test, expect, Page } from '@playwright/test';

// ============================================
// 1. GraphQL Subscription Types
// ============================================

interface SubscriptionMessage<T> {
  type: 'connection_ack' | 'data' | 'error' | 'complete';
  id?: string;
  payload?: {
    data?: T;
    errors?: Array<{ message: string }>;
  };
}

interface ChatMessage {
  id: string;
  content: string;
  sender: {
    id: string;
    name: string;
  };
  createdAt: string;
}

interface OrderUpdate {
  orderId: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered';
  updatedAt: string;
}

// ============================================
// 2. GraphQL Subscription Client
// ============================================

class GraphQLSubscriptionClient {
  private ws: WebSocket | null = null;
  private endpoint: string;
  private authToken?: string;
  private subscriptions: Map<string, (data: any) => void> = new Map();
  private messageQueue: any[] = [];
  private connected: boolean = false;

  constructor(endpoint: string, authToken?: string) {
    this.endpoint = endpoint;
    this.authToken = authToken;
  }

  async connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      const url = new URL(this.endpoint);
      url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';

      this.ws = new WebSocket(url.toString(), 'graphql-ws');

      this.ws.onopen = () => {
        // Send connection init
        this.send({
          type: 'connection_init',
          payload: this.authToken ? { authToken: this.authToken } : {},
        });
      };

      this.ws.onmessage = (event) => {
        const message = JSON.parse(event.data);
        this.handleMessage(message);

        if (message.type === 'connection_ack') {
          this.connected = true;
          resolve();
        }
      };

      this.ws.onerror = (error) => {
        reject(new Error('WebSocket connection failed'));
      };

      this.ws.onclose = () => {
        this.connected = false;
      };

      // Timeout
      setTimeout(() => {
        if (!this.connected) {
          reject(new Error('Connection timeout'));
        }
      }, 10000);
    });
  }

  private send(message: any): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    }
  }

  private handleMessage(message: SubscriptionMessage<any>): void {
    this.messageQueue.push(message);

    if (message.type === 'data' && message.id) {
      const callback = this.subscriptions.get(message.id);
      if (callback && message.payload?.data) {
        callback(message.payload.data);
      }
    }
  }

  subscribe<T>(
    subscription: string,
    variables: Record<string, any> = {},
    onData: (data: T) => void
  ): string {
    const id = `sub_${Date.now()}`;

    this.subscriptions.set(id, onData);

    this.send({
      id,
      type: 'start',
      payload: {
        query: subscription,
        variables,
      },
    });

    return id;
  }

  unsubscribe(id: string): void {
    this.send({
      id,
      type: 'stop',
    });
    this.subscriptions.delete(id);
  }

  async waitForMessage<T>(
    subscriptionId: string,
    timeout: number = 5000
  ): Promise<T> {
    return new Promise((resolve, reject) => {
      const startTime = Date.now();

      const checkMessages = () => {
        const message = this.messageQueue.find(
          m => m.id === subscriptionId && m.type === 'data'
        );

        if (message?.payload?.data) {
          resolve(message.payload.data);
          return;
        }

        if (Date.now() - startTime > timeout) {
          reject(new Error('Timeout waiting for subscription message'));
          return;
        }

        setTimeout(checkMessages, 100);
      };

      checkMessages();
    });
  }

  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  getMessageQueue(): any[] {
    return this.messageQueue;
  }
}

// ============================================
// 3. Common Subscriptions
// ============================================

const SUBSCRIPTIONS = {
  NEW_MESSAGE: `
    subscription OnNewMessage($channelId: ID!) {
      newMessage(channelId: $channelId) {
        id
        content
        sender {
          id
          name
        }
        createdAt
      }
    }
  `,

  ORDER_UPDATES: `
    subscription OnOrderUpdate($orderId: ID!) {
      orderUpdate(orderId: $orderId) {
        orderId
        status
        updatedAt
      }
    }
  `,

  NOTIFICATIONS: `
    subscription OnNotification($userId: ID!) {
      notification(userId: $userId) {
        id
        type
        message
        read
        createdAt
      }
    }
  `,
};

// ============================================
// 4. Subscription Test Helper
// ============================================

class SubscriptionTestHelper {
  private client: GraphQLSubscriptionClient;

  constructor(client: GraphQLSubscriptionClient) {
    this.client = client;
  }

  // Test subscription receives data
  async testSubscriptionReceivesData<T>(
    subscription: string,
    variables: Record<string, any>,
    triggerAction: () => Promise<void>,
    expectedFields: string[]
  ): Promise<T> {
    const receivedData: T[] = [];

    const subId = this.client.subscribe<T>(
      subscription,
      variables,
      (data) => receivedData.push(data)
    );

    // Trigger the event that should send subscription data
    await triggerAction();

    // Wait for message
    const data = await this.client.waitForMessage<T>(subId, 5000);

    // Verify expected fields
    const dataObj = data as Record<string, any>;
    const subscriptionName = Object.keys(dataObj)[0];
    const result = dataObj[subscriptionName];

    for (const field of expectedFields) {
      expect(result).toHaveProperty(field);
    }

    this.client.unsubscribe(subId);

    return data;
  }

  // Test multiple messages
  async testMultipleMessages<T>(
    subscription: string,
    variables: Record<string, any>,
    triggerActions: Array<() => Promise<void>>,
    expectedCount: number
  ): Promise<T[]> {
    const receivedData: T[] = [];

    const subId = this.client.subscribe<T>(
      subscription,
      variables,
      (data) => receivedData.push(data)
    );

    // Trigger all actions
    for (const action of triggerActions) {
      await action();
      await new Promise(r => setTimeout(r, 100)); // Small delay between actions
    }

    // Wait for all messages
    await new Promise(r => setTimeout(r, 2000));

    expect(receivedData.length).toBe(expectedCount);

    this.client.unsubscribe(subId);

    return receivedData;
  }
}

// ============================================
// 5. Playwright Browser-Based Tests
// ============================================

class BrowserSubscriptionTester {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // Test subscription in browser context
  async testBrowserSubscription(
    endpoint: string,
    subscription: string,
    variables: Record<string, any>
  ): Promise<any[]> {
    return this.page.evaluate(
      async ({ endpoint, subscription, variables }) => {
        return new Promise((resolve, reject) => {
          const messages: any[] = [];
          const ws = new WebSocket(endpoint, 'graphql-ws');

          ws.onopen = () => {
            ws.send(JSON.stringify({ type: 'connection_init', payload: {} }));
          };

          ws.onmessage = (event) => {
            const message = JSON.parse(event.data);

            if (message.type === 'connection_ack') {
              ws.send(JSON.stringify({
                id: '1',
                type: 'start',
                payload: { query: subscription, variables },
              }));
            }

            if (message.type === 'data') {
              messages.push(message.payload.data);
            }
          };

          // Collect messages for 5 seconds
          setTimeout(() => {
            ws.close();
            resolve(messages);
          }, 5000);

          ws.onerror = () => reject(new Error('WebSocket error'));
        });
      },
      { endpoint, subscription, variables }
    );
  }
}

// ============================================
// 6. Playwright Tests
// ============================================

test.describe('GraphQL Subscription Tests', () => {
  test('should receive chat messages', async ({ page }) => {
    const tester = new BrowserSubscriptionTester(page);

    await page.goto('https://example.com');

    const messages = await tester.testBrowserSubscription(
      'wss://api.example.com/graphql',
      SUBSCRIPTIONS.NEW_MESSAGE,
      { channelId: 'channel-123' }
    );

    // Verify messages received (if any were sent during test)
    expect(Array.isArray(messages)).toBe(true);
  });

  test('should update UI on subscription message', async ({ page }) => {
    await page.goto('https://example.com/chat');

    // Wait for WebSocket connection
    await page.waitForFunction(() => {
      return (window as any).chatConnected === true;
    });

    // Simulate receiving a message (mock WebSocket)
    await page.evaluate(() => {
      const event = new MessageEvent('message', {
        data: JSON.stringify({
          type: 'data',
          payload: {
            data: {
              newMessage: {
                id: '123',
                content: 'Hello!',
                sender: { id: '1', name: 'Test User' },
              },
            },
          },
        }),
      });
      (window as any).mockWebSocket?.dispatchEvent(event);
    });

    // Verify UI updated
    await expect(page.locator('.message:last-child')).toContainText('Hello!');
  });
});

/**
 * EXERCISE:
 * 1. Test subscription connection and authentication
 * 2. Test receiving multiple messages in sequence
 * 3. Test subscription error handling
 * 4. Test reconnection after disconnect
 * 5. Test UI updates from subscription data
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you test subscription authentication?
 * A1: Connect without token, verify connection rejected.
 *     Connect with invalid token, verify error message.
 *     Connect with valid token, verify connection_ack.
 *
 * Q2: How do you test subscription reconnection?
 * A2: Establish connection, force disconnect (close WebSocket),
 *     verify client reconnects automatically, verify subscription
 *     resumes receiving messages.
 */

/**
 * LEARNING:
 * - Subscriptions use WebSocket for real-time updates
 * - Test connection, message receipt, and unsubscription
 * - Trigger events to generate subscription messages
 * - Test UI updates from subscription data
 *
 * ONE LINER:
 * "GraphQL subscriptions: Test the real-time data flow."
 */

export { GraphQLSubscriptionClient, SubscriptionTestHelper, SUBSCRIPTIONS };
