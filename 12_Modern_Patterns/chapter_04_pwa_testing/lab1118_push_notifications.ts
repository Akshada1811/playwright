/**
 * Lab 1118: Push Notifications Testing
 *
 * CONCEPT:
 * Push notifications enable re-engagement with users even when the app
 * is closed. Testing involves permission handling, subscription management,
 * and notification display verification.
 *
 * BULLET POINTS:
 * - Permission requests
 * - Subscription management
 * - Notification display
 * - Click handling
 * - Service worker integration
 *
 * EXAMPLES:
 * - Permission testing
 * - Subscription flow
 * - Notification verification
 */

// ============================================
// 1. Push Notification Types
// ============================================

type NotificationPermission = 'default' | 'granted' | 'denied';

interface PushSubscription {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
  expirationTime: number | null;
}

interface NotificationOptions {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  tag?: string;
  data?: Record<string, unknown>;
  actions?: { action: string; title: string }[];
  requireInteraction?: boolean;
}

interface NotificationEvent {
  type: 'show' | 'click' | 'close' | 'error';
  notification: NotificationOptions;
  timestamp: number;
  action?: string;
}

// ============================================
// 2. Push Notification Tester
// ============================================

class PushNotificationTester {
  private events: NotificationEvent[] = [];

  // Check if notifications are supported
  isSupported(): boolean {
    return 'Notification' in window && 'serviceWorker' in navigator;
  }

  // Get current permission
  getPermission(): NotificationPermission {
    if (!('Notification' in window)) return 'denied';
    return Notification.permission as NotificationPermission;
  }

  // Request permission (returns simulated result for testing)
  async requestPermission(): Promise<NotificationPermission> {
    if (!('Notification' in window)) return 'denied';

    try {
      const result = await Notification.requestPermission();
      return result as NotificationPermission;
    } catch {
      return 'denied';
    }
  }

  // Get push subscription
  async getSubscription(): Promise<PushSubscription | null> {
    if (!('serviceWorker' in navigator)) return null;

    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();

      if (!subscription) return null;

      return {
        endpoint: subscription.endpoint,
        keys: {
          p256dh: this.arrayBufferToBase64(subscription.getKey('p256dh')),
          auth: this.arrayBufferToBase64(subscription.getKey('auth')),
        },
        expirationTime: subscription.expirationTime,
      };
    } catch {
      return null;
    }
  }

  // Subscribe to push notifications
  async subscribe(vapidPublicKey: string): Promise<PushSubscription | null> {
    if (!('serviceWorker' in navigator)) return null;

    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: this.urlBase64ToUint8Array(vapidPublicKey),
      });

      return {
        endpoint: subscription.endpoint,
        keys: {
          p256dh: this.arrayBufferToBase64(subscription.getKey('p256dh')),
          auth: this.arrayBufferToBase64(subscription.getKey('auth')),
        },
        expirationTime: subscription.expirationTime,
      };
    } catch {
      return null;
    }
  }

  // Unsubscribe from push notifications
  async unsubscribe(): Promise<boolean> {
    if (!('serviceWorker' in navigator)) return false;

    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();

      if (subscription) {
        return subscription.unsubscribe();
      }
      return true;
    } catch {
      return false;
    }
  }

  // Record notification event
  recordEvent(event: NotificationEvent): void {
    this.events.push(event);
  }

  // Get recorded events
  getEvents(): NotificationEvent[] {
    return [...this.events];
  }

  // Clear events
  clearEvents(): void {
    this.events = [];
  }

  // Helper: Convert ArrayBuffer to Base64
  private arrayBufferToBase64(buffer: ArrayBuffer | null): string {
    if (!buffer) return '';
    const bytes = new Uint8Array(buffer);
    let binary = '';
    bytes.forEach(b => binary += String.fromCharCode(b));
    return btoa(binary);
  }

  // Helper: Convert URL-safe Base64 to Uint8Array
  private urlBase64ToUint8Array(base64String: string): Uint8Array {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const rawData = atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  }
}

// ============================================
// 3. Playwright Push Notification Tests
// ============================================

const PLAYWRIGHT_PUSH_TESTS = `
import { test, expect, Page, BrowserContext } from '@playwright/test';

test.describe('Push Notification Testing', () => {
  test('should request notification permission', async ({ page, context }) => {
    // Grant permission before navigation
    await context.grantPermissions(['notifications']);

    await page.goto('https://example-pwa.com');

    // Check permission is granted
    const permission = await page.evaluate(() => Notification.permission);
    expect(permission).toBe('granted');
  });

  test('should handle denied permission', async ({ page, context }) => {
    // Don't grant permission
    await page.goto('https://example-pwa.com');

    // Click enable notifications button
    await page.click('[data-testid="enable-notifications"]');

    // Should show fallback UI
    await expect(page.locator('[data-testid="notifications-denied"]')).toBeVisible();
  });

  test('should subscribe to push notifications', async ({ page, context }) => {
    await context.grantPermissions(['notifications']);
    await page.goto('https://example-pwa.com');

    // Click subscribe button
    await page.click('[data-testid="subscribe-push"]');

    // Verify subscription
    const hasSubscription = await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      return sub !== null;
    });

    expect(hasSubscription).toBe(true);
  });

  test('should display notification', async ({ page, context }) => {
    await context.grantPermissions(['notifications']);
    await page.goto('https://example-pwa.com');

    // Trigger a notification
    await page.evaluate(() => {
      new Notification('Test Title', {
        body: 'Test notification body',
        icon: '/icon.png',
      });
    });

    // Note: Playwright cannot directly verify notification display
    // Use service worker message or UI state to verify
  });
});
`;

// ============================================
// 4. Permission Test Scenarios
// ============================================

interface PermissionScenario {
  name: string;
  initialState: NotificationPermission;
  userAction: 'grant' | 'deny' | 'dismiss';
  expectedResult: NotificationPermission;
}

const PERMISSION_SCENARIOS: PermissionScenario[] = [
  {
    name: 'First time grant',
    initialState: 'default',
    userAction: 'grant',
    expectedResult: 'granted',
  },
  {
    name: 'First time deny',
    initialState: 'default',
    userAction: 'deny',
    expectedResult: 'denied',
  },
  {
    name: 'Already granted',
    initialState: 'granted',
    userAction: 'grant',
    expectedResult: 'granted',
  },
  {
    name: 'Already denied',
    initialState: 'denied',
    userAction: 'grant',
    expectedResult: 'denied', // Cannot change once denied
  },
];

// ============================================
// 5. Example Usage
// ============================================

function examplePushNotifications(): void {
  console.log('='.repeat(60));
  console.log('🔔 PUSH NOTIFICATIONS TESTING');
  console.log('='.repeat(60));

  const tester = new PushNotificationTester();

  // 1. Check support
  console.log('\n1️⃣ Browser Support:\n');
  console.log(`   Notifications supported: ${tester.isSupported()}`);

  // 2. Permission states
  console.log('\n2️⃣ Permission States:\n');
  console.log(`   Current permission: ${tester.getPermission()}`);
  console.log('   Possible states: default, granted, denied');

  // 3. Permission scenarios
  console.log('\n3️⃣ Permission Scenarios:\n');
  PERMISSION_SCENARIOS.forEach(s => {
    console.log(`   ${s.name}: ${s.initialState} -> ${s.expectedResult}`);
  });

  // 4. Subscription flow
  console.log('\n4️⃣ Subscription Flow:\n');
  console.log('   1. Request permission');
  console.log('   2. Get VAPID public key');
  console.log('   3. Subscribe to push manager');
  console.log('   4. Send subscription to server');

  // 5. Event types
  console.log('\n5️⃣ Notification Events:\n');
  const eventTypes = ['show', 'click', 'close', 'error'];
  eventTypes.forEach(e => console.log(`   - ${e}`));
}

// Run example
examplePushNotifications();

/**
 * EXERCISE:
 * 1. Test permission request flow
 * 2. Test subscription management
 * 3. Verify notification display
 * 4. Test notification click handling
 * 5. Test unsubscribe flow
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How to test notifications in Playwright?
 * A1: Use context.grantPermissions(['notifications'])
 *     to pre-grant permission. Verify subscription
 *     via pushManager API. Use service worker
 *     messages to verify notification handling.
 *
 * Q2: Why can't denied permission be changed?
 * A2: Once denied, the browser blocks further
 *     permission requests. Users must manually
 *     change it in browser settings.
 */

/**
 * LEARNING:
 * - Grant permissions before testing
 * - Test all permission states
 * - Verify subscription flow
 * - Handle denied gracefully
 *
 * ONE LINER:
 * "Push notifications re-engage users - test the full flow."
 */

export { PushNotificationTester, PERMISSION_SCENARIOS };
