/**
 * Lab 1116: Service Worker Testing with Playwright
 *
 * CONCEPT:
 * Service Workers are JavaScript files that run in the background, enabling
 * offline functionality, push notifications, and background sync. Testing
 * ensures they register, cache, and intercept requests correctly.
 *
 * BULLET POINTS:
 * - Registration: Service worker installs and activates
 * - Caching: Static assets cached during install
 * - Fetch interception: Requests served from cache
 * - Updates: New versions activate correctly
 * - Lifecycle: Install → Waiting → Active states
 *
 * EXAMPLES:
 * - Test service worker registration
 * - Test cache population
 * - Test offline request handling
 */

import { test, expect, Page, BrowserContext } from '@playwright/test';

// ============================================
// 1. Service Worker Types
// ============================================

interface ServiceWorkerInfo {
  scriptURL: string;
  state: 'installing' | 'installed' | 'activating' | 'activated' | 'redundant';
  scope: string;
}

interface CacheInfo {
  name: string;
  urls: string[];
  size: number;
}

interface FetchEvent {
  url: string;
  method: string;
  respondedFrom: 'network' | 'cache' | 'service-worker';
  timestamp: number;
}

// ============================================
// 2. Service Worker Test Helper
// ============================================

class ServiceWorkerTestHelper {
  private page: Page;
  private context: BrowserContext;

  constructor(page: Page, context: BrowserContext) {
    this.page = page;
    this.context = context;
  }

  // Wait for service worker to be registered
  async waitForServiceWorker(timeout: number = 10000): Promise<ServiceWorkerInfo> {
    const startTime = Date.now();

    while (Date.now() - startTime < timeout) {
      const swInfo = await this.page.evaluate(async () => {
        if (!('serviceWorker' in navigator)) {
          return null;
        }

        const registration = await navigator.serviceWorker.getRegistration();
        if (!registration) {
          return null;
        }

        const sw = registration.active || registration.waiting || registration.installing;
        if (!sw) {
          return null;
        }

        return {
          scriptURL: sw.scriptURL,
          state: sw.state,
          scope: registration.scope,
        };
      });

      if (swInfo && swInfo.state === 'activated') {
        return swInfo;
      }

      await this.page.waitForTimeout(100);
    }

    throw new Error('Service worker did not activate within timeout');
  }

  // Check if service worker is registered
  async isServiceWorkerRegistered(): Promise<boolean> {
    return this.page.evaluate(async () => {
      if (!('serviceWorker' in navigator)) {
        return false;
      }
      const registration = await navigator.serviceWorker.getRegistration();
      return registration !== undefined;
    });
  }

  // Get service worker state
  async getServiceWorkerState(): Promise<string | null> {
    return this.page.evaluate(async () => {
      if (!('serviceWorker' in navigator)) {
        return null;
      }
      const registration = await navigator.serviceWorker.getRegistration();
      if (!registration) {
        return null;
      }
      const sw = registration.active || registration.waiting || registration.installing;
      return sw?.state || null;
    });
  }

  // Get cached URLs
  async getCachedUrls(cacheName: string): Promise<string[]> {
    return this.page.evaluate(async (name) => {
      const cache = await caches.open(name);
      const keys = await cache.keys();
      return keys.map(request => request.url);
    }, cacheName);
  }

  // Check if URL is cached
  async isUrlCached(url: string, cacheName: string): Promise<boolean> {
    return this.page.evaluate(async ({ url, cacheName }) => {
      const cache = await caches.open(cacheName);
      const response = await cache.match(url);
      return response !== undefined;
    }, { url, cacheName });
  }

  // Get all cache names
  async getCacheNames(): Promise<string[]> {
    return this.page.evaluate(async () => {
      return caches.keys();
    });
  }

  // Clear all caches
  async clearAllCaches(): Promise<void> {
    await this.page.evaluate(async () => {
      const names = await caches.keys();
      await Promise.all(names.map(name => caches.delete(name)));
    });
  }

  // Unregister service worker
  async unregisterServiceWorker(): Promise<boolean> {
    return this.page.evaluate(async () => {
      if (!('serviceWorker' in navigator)) {
        return false;
      }
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration) {
        return registration.unregister();
      }
      return false;
    });
  }

  // Force service worker update
  async updateServiceWorker(): Promise<void> {
    await this.page.evaluate(async () => {
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration) {
        await registration.update();
      }
    });
  }

  // Skip waiting (activate new service worker immediately)
  async skipWaiting(): Promise<void> {
    await this.page.evaluate(async () => {
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration?.waiting) {
        registration.waiting.postMessage({ type: 'SKIP_WAITING' });
      }
    });
  }
}

// ============================================
// 3. Network Request Monitor
// ============================================

class NetworkRequestMonitor {
  private page: Page;
  private requests: FetchEvent[] = [];

  constructor(page: Page) {
    this.page = page;
    this.setupMonitoring();
  }

  private setupMonitoring(): void {
    this.page.on('request', request => {
      this.requests.push({
        url: request.url(),
        method: request.method(),
        respondedFrom: 'network', // Will be updated on response
        timestamp: Date.now(),
      });
    });

    this.page.on('response', response => {
      const request = this.requests.find(r => r.url === response.url());
      if (request) {
        // Check if served from service worker
        const fromServiceWorker = response.fromServiceWorker();
        request.respondedFrom = fromServiceWorker ? 'service-worker' : 'network';
      }
    });
  }

  getRequests(): FetchEvent[] {
    return this.requests;
  }

  getRequestsServedFromServiceWorker(): FetchEvent[] {
    return this.requests.filter(r => r.respondedFrom === 'service-worker');
  }

  clear(): void {
    this.requests = [];
  }
}

// ============================================
// 4. Playwright Tests
// ============================================

test.describe('Service Worker Testing', () => {
  let helper: ServiceWorkerTestHelper;

  test.beforeEach(async ({ page, context }) => {
    helper = new ServiceWorkerTestHelper(page, context);

    // Clear existing service workers and caches
    await helper.unregisterServiceWorker();
    await helper.clearAllCaches();
  });

  test('should register service worker', async ({ page }) => {
    await page.goto('https://example-pwa.com');

    // Wait for service worker to activate
    const swInfo = await helper.waitForServiceWorker();

    expect(swInfo.state).toBe('activated');
    expect(swInfo.scriptURL).toContain('service-worker.js');
  });

  test('should cache static assets on install', async ({ page }) => {
    await page.goto('https://example-pwa.com');
    await helper.waitForServiceWorker();

    // Check cache names
    const cacheNames = await helper.getCacheNames();
    expect(cacheNames.length).toBeGreaterThan(0);

    // Check specific assets are cached
    const cacheName = cacheNames[0];
    const cachedUrls = await helper.getCachedUrls(cacheName);

    expect(cachedUrls).toContain('https://example-pwa.com/');
    expect(cachedUrls.some(url => url.includes('.js'))).toBe(true);
    expect(cachedUrls.some(url => url.includes('.css'))).toBe(true);
  });

  test('should serve requests from cache', async ({ page }) => {
    await page.goto('https://example-pwa.com');
    await helper.waitForServiceWorker();

    const monitor = new NetworkRequestMonitor(page);

    // Reload page - should be served from service worker
    await page.reload();

    const swRequests = monitor.getRequestsServedFromServiceWorker();
    expect(swRequests.length).toBeGreaterThan(0);
  });

  test('should update service worker', async ({ page }) => {
    await page.goto('https://example-pwa.com');
    await helper.waitForServiceWorker();

    // Trigger update check
    await helper.updateServiceWorker();

    // If new version available, skip waiting
    await helper.skipWaiting();

    // Verify still active
    const state = await helper.getServiceWorkerState();
    expect(state).toBe('activated');
  });

  test('should handle service worker lifecycle', async ({ page }) => {
    await page.goto('https://example-pwa.com');

    // Check registration
    const isRegistered = await helper.isServiceWorkerRegistered();
    expect(isRegistered).toBe(true);

    // Unregister
    const unregistered = await helper.unregisterServiceWorker();
    expect(unregistered).toBe(true);

    // Verify unregistered
    const isStillRegistered = await helper.isServiceWorkerRegistered();
    expect(isStillRegistered).toBe(false);
  });
});

/**
 * EXERCISE:
 * 1. Test service worker registration on your PWA
 * 2. Verify all critical assets are cached
 * 3. Test cache-first vs network-first strategies
 * 4. Test service worker update flow
 * 5. Test background sync functionality
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What is the service worker lifecycle?
 * A1: Install → Waiting → Activate → Fetch handling.
 *     New versions wait until old tabs close unless
 *     skipWaiting() is called.
 *
 * Q2: How do you test if requests are served from cache?
 * A2: Use Playwright's response.fromServiceWorker() method
 *     to check if the response came from the service worker.
 *     Also check network tab for "(from ServiceWorker)".
 */

/**
 * LEARNING:
 * - Service workers enable offline functionality
 * - Test registration, caching, and fetch interception
 * - Verify update flow works correctly
 * - Clear caches between tests for isolation
 *
 * ONE LINER:
 * "Service workers: The backbone of Progressive Web Apps."
 */

export { ServiceWorkerTestHelper, NetworkRequestMonitor };
