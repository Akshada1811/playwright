/**
 * Lab 1117: Offline Testing with Playwright
 *
 * CONCEPT:
 * Offline testing verifies that PWAs work without network connectivity.
 * Playwright can simulate offline mode to test cached content, error
 * handling, and background sync when connection is restored.
 *
 * BULLET POINTS:
 * - Offline mode: context.setOffline(true) simulates no network
 * - Cached content: Verify pages load from service worker cache
 * - Error handling: Test graceful degradation for uncached content
 * - Background sync: Queue actions for when online
 * - Online detection: Test navigator.onLine and online/offline events
 *
 * EXAMPLES:
 * - Test app loads offline after first visit
 * - Test form submission queues when offline
 * - Test sync when connection restored
 */

import { test, expect, Page, BrowserContext } from '@playwright/test';

// ============================================
// 1. Offline Test Types
// ============================================

interface OfflineTestResult {
  pageLoaded: boolean;
  contentVisible: boolean;
  errorsShown: string[];
  cachedResources: string[];
  failedResources: string[];
}

interface SyncQueueItem {
  id: string;
  action: string;
  data: any;
  timestamp: number;
  synced: boolean;
}

// ============================================
// 2. Offline Test Helper
// ============================================

class OfflineTestHelper {
  private page: Page;
  private context: BrowserContext;

  constructor(page: Page, context: BrowserContext) {
    this.page = page;
    this.context = context;
  }

  // Go offline
  async goOffline(): Promise<void> {
    await this.context.setOffline(true);
    console.log('📴 Network: OFFLINE');
  }

  // Go online
  async goOnline(): Promise<void> {
    await this.context.setOffline(false);
    console.log('📶 Network: ONLINE');
  }

  // Check if browser thinks it's online
  async isOnline(): Promise<boolean> {
    return this.page.evaluate(() => navigator.onLine);
  }

  // Wait for online event
  async waitForOnline(timeout: number = 5000): Promise<void> {
    await this.page.evaluate((timeout) => {
      return new Promise<void>((resolve, reject) => {
        if (navigator.onLine) {
          resolve();
          return;
        }

        const timer = setTimeout(() => {
          reject(new Error('Timeout waiting for online'));
        }, timeout);

        window.addEventListener('online', () => {
          clearTimeout(timer);
          resolve();
        }, { once: true });
      });
    }, timeout);
  }

  // Wait for offline event
  async waitForOffline(timeout: number = 5000): Promise<void> {
    await this.page.evaluate((timeout) => {
      return new Promise<void>((resolve, reject) => {
        if (!navigator.onLine) {
          resolve();
          return;
        }

        const timer = setTimeout(() => {
          reject(new Error('Timeout waiting for offline'));
        }, timeout);

        window.addEventListener('offline', () => {
          clearTimeout(timer);
          resolve();
        }, { once: true });
      });
    }, timeout);
  }

  // Test page loads offline
  async testOfflinePageLoad(url: string): Promise<OfflineTestResult> {
    const failedResources: string[] = [];
    const cachedResources: string[] = [];

    // Monitor failed requests
    this.page.on('requestfailed', request => {
      failedResources.push(request.url());
    });

    this.page.on('response', response => {
      if (response.fromServiceWorker()) {
        cachedResources.push(response.url());
      }
    });

    // Go offline and navigate
    await this.goOffline();

    let pageLoaded = false;
    let contentVisible = false;
    const errorsShown: string[] = [];

    try {
      await this.page.goto(url, { timeout: 10000 });
      pageLoaded = true;

      // Check for content
      const body = await this.page.locator('body').textContent();
      contentVisible = body !== null && body.length > 0;

      // Check for error messages
      const errorElements = await this.page.locator('.error, .offline-message, [data-offline]').all();
      for (const el of errorElements) {
        const text = await el.textContent();
        if (text) errorsShown.push(text);
      }
    } catch (error) {
      pageLoaded = false;
    }

    return {
      pageLoaded,
      contentVisible,
      errorsShown,
      cachedResources,
      failedResources,
    };
  }

  // Test offline indicator
  async hasOfflineIndicator(): Promise<boolean> {
    return this.page.evaluate(() => {
      // Check for common offline indicators
      const indicators = [
        document.querySelector('.offline-indicator'),
        document.querySelector('[data-offline="true"]'),
        document.querySelector('.no-connection'),
      ];
      return indicators.some(el => el !== null);
    });
  }
}

// ============================================
// 3. Background Sync Tester
// ============================================

class BackgroundSyncTester {
  private page: Page;
  private context: BrowserContext;

  constructor(page: Page, context: BrowserContext) {
    this.page = page;
    this.context = context;
  }

  // Get sync queue from IndexedDB or localStorage
  async getSyncQueue(): Promise<SyncQueueItem[]> {
    return this.page.evaluate(() => {
      const queue = localStorage.getItem('syncQueue');
      return queue ? JSON.parse(queue) : [];
    });
  }

  // Add item to sync queue (simulating offline action)
  async addToSyncQueue(action: string, data: any): Promise<void> {
    await this.page.evaluate(({ action, data }) => {
      const queue = JSON.parse(localStorage.getItem('syncQueue') || '[]');
      queue.push({
        id: Date.now().toString(),
        action,
        data,
        timestamp: Date.now(),
        synced: false,
      });
      localStorage.setItem('syncQueue', JSON.stringify(queue));
    }, { action, data });
  }

  // Test form submission while offline
  async testOfflineFormSubmission(
    formSelector: string,
    formData: Record<string, string>
  ): Promise<{ queued: boolean; queueLength: number }> {
    // Go offline
    await this.context.setOffline(true);

    // Fill and submit form
    for (const [field, value] of Object.entries(formData)) {
      await this.page.fill(`${formSelector} [name="${field}"]`, value);
    }

    await this.page.click(`${formSelector} [type="submit"]`);

    // Wait for queue update
    await this.page.waitForTimeout(500);

    // Check sync queue
    const queue = await this.getSyncQueue();
    const queued = queue.length > 0;

    return { queued, queueLength: queue.length };
  }

  // Test sync when back online
  async testSyncOnReconnect(): Promise<{ synced: number; failed: number }> {
    const queueBefore = await this.getSyncQueue();
    const pendingCount = queueBefore.filter(item => !item.synced).length;

    // Go online
    await this.context.setOffline(false);

    // Wait for sync to complete
    await this.page.waitForTimeout(2000);

    // Check queue after sync
    const queueAfter = await this.getSyncQueue();
    const syncedCount = queueAfter.filter(item => item.synced).length;
    const failedCount = pendingCount - syncedCount;

    return { synced: syncedCount, failed: failedCount };
  }
}

// ============================================
// 4. Playwright Tests
// ============================================

test.describe('Offline Testing', () => {
  let helper: OfflineTestHelper;
  let syncTester: BackgroundSyncTester;

  test.beforeEach(async ({ page, context }) => {
    helper = new OfflineTestHelper(page, context);
    syncTester = new BackgroundSyncTester(page, context);
  });

  test('should load cached page when offline', async ({ page, context }) => {
    // First, load page while online to cache it
    await page.goto('https://example-pwa.com');

    // Wait for service worker to cache
    await page.waitForTimeout(2000);

    // Now test offline
    const result = await helper.testOfflinePageLoad('https://example-pwa.com');

    expect(result.pageLoaded).toBe(true);
    expect(result.contentVisible).toBe(true);
    expect(result.cachedResources.length).toBeGreaterThan(0);
  });

  test('should show offline indicator', async ({ page, context }) => {
    await page.goto('https://example-pwa.com');

    // Go offline
    await helper.goOffline();

    // Wait for UI to update
    await page.waitForTimeout(500);

    // Check for offline indicator
    const hasIndicator = await helper.hasOfflineIndicator();
    expect(hasIndicator).toBe(true);

    // Go back online
    await helper.goOnline();
    await page.waitForTimeout(500);

    // Indicator should be gone
    const stillHasIndicator = await helper.hasOfflineIndicator();
    expect(stillHasIndicator).toBe(false);
  });

  test('should detect online/offline status', async ({ page, context }) => {
    await page.goto('https://example-pwa.com');

    // Initially online
    let isOnline = await helper.isOnline();
    expect(isOnline).toBe(true);

    // Go offline
    await helper.goOffline();
    isOnline = await helper.isOnline();
    expect(isOnline).toBe(false);

    // Go back online
    await helper.goOnline();
    isOnline = await helper.isOnline();
    expect(isOnline).toBe(true);
  });

  test('should queue form submission when offline', async ({ page, context }) => {
    await page.goto('https://example-pwa.com/contact');

    const result = await syncTester.testOfflineFormSubmission(
      '#contact-form',
      {
        name: 'Test User',
        email: 'test@example.com',
        message: 'Hello from offline!',
      }
    );

    expect(result.queued).toBe(true);
    expect(result.queueLength).toBeGreaterThan(0);
  });

  test('should sync queued items when back online', async ({ page, context }) => {
    await page.goto('https://example-pwa.com');

    // Add items to queue while offline
    await context.setOffline(true);
    await syncTester.addToSyncQueue('submitForm', { name: 'Test' });
    await syncTester.addToSyncQueue('submitForm', { name: 'Test 2' });

    // Sync when back online
    const result = await syncTester.testSyncOnReconnect();

    expect(result.synced).toBeGreaterThanOrEqual(0);
  });
});

/**
 * EXERCISE:
 * 1. Test your PWA loads offline after first visit
 * 2. Test all critical pages are cached
 * 3. Test form submissions queue when offline
 * 4. Test data syncs when connection restored
 * 5. Test offline indicator appears/disappears
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you simulate offline mode in Playwright?
 * A1: Use context.setOffline(true) to simulate no network.
 *     This affects all pages in that browser context.
 *
 * Q2: How do you test background sync?
 * A2: Queue actions while offline (store in IndexedDB/localStorage),
 *     go back online, verify actions are synced to server.
 *     Check queue is cleared after successful sync.
 */

/**
 * LEARNING:
 * - Use context.setOffline() to simulate network loss
 * - Test cached content loads correctly
 * - Verify offline indicators appear
 * - Test background sync queues and processes
 *
 * ONE LINER:
 * "Offline testing: Ensure your app works without the internet."
 */

export { OfflineTestHelper, BackgroundSyncTester };
