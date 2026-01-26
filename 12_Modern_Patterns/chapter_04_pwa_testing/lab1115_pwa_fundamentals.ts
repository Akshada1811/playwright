/**
 * Lab 1115: Progressive Web App (PWA) Testing Fundamentals
 *
 * CONCEPT:
 * PWAs are web apps that provide native-like experiences. Testing PWAs
 * requires verifying service workers, offline functionality, installability,
 * and performance metrics.
 *
 * BULLET POINTS:
 * - Service Worker: Background script for caching and offline
 * - Web App Manifest: Metadata for installation
 * - Offline Support: App works without network
 * - Push Notifications: Background messaging
 * - Installability: Add to home screen capability
 *
 * EXAMPLES:
 * - Test service worker registration
 * - Verify offline page loads
 * - Check manifest validity
 */

import { test, expect, Page, BrowserContext } from '@playwright/test';

// ============================================
// 1. PWA Core Concepts
// ============================================

/*
PWA Requirements:
┌─────────────────────────────────────────────────────────┐
│ 1. HTTPS (or localhost for development)                 │
│ 2. Valid Web App Manifest                               │
│ 3. Registered Service Worker                            │
│ 4. Responsive design                                    │
│ 5. Offline functionality                                │
└─────────────────────────────────────────────────────────┘

Service Worker Lifecycle:
  Install → Activate → Fetch (intercept requests)
     ↓         ↓
  Cache    Clear old
  assets   caches
*/

interface PWATestResult {
  category: string;
  test: string;
  passed: boolean;
  details?: string;
}

interface ManifestData {
  name?: string;
  short_name?: string;
  start_url?: string;
  display?: string;
  background_color?: string;
  theme_color?: string;
  icons?: Array<{
    src: string;
    sizes: string;
    type?: string;
  }>;
}

// ============================================
// 2. PWA Test Helper
// ============================================

class PWATester {
  private page: Page;
  private context: BrowserContext;
  private results: PWATestResult[] = [];

  constructor(page: Page, context: BrowserContext) {
    this.page = page;
    this.context = context;
  }

  // Test service worker registration
  async testServiceWorker(): Promise<PWATestResult> {
    const hasServiceWorker = await this.page.evaluate(async () => {
      if (!('serviceWorker' in navigator)) {
        return { registered: false, reason: 'Service Worker not supported' };
      }

      try {
        const registration = await navigator.serviceWorker.getRegistration();
        return {
          registered: !!registration,
          scope: registration?.scope,
          state: registration?.active?.state,
        };
      } catch (error: any) {
        return { registered: false, reason: error.message };
      }
    });

    const result: PWATestResult = {
      category: 'Service Worker',
      test: 'Service Worker Registration',
      passed: hasServiceWorker.registered,
      details: hasServiceWorker.registered
        ? `Scope: ${hasServiceWorker.scope}`
        : hasServiceWorker.reason,
    };

    this.results.push(result);
    return result;
  }

  // Test web app manifest
  async testManifest(): Promise<PWATestResult[]> {
    const manifestResults: PWATestResult[] = [];

    // Check manifest link exists
    const manifestLink = await this.page.locator('link[rel="manifest"]').first();
    const hasManifestLink = await manifestLink.count() > 0;

    manifestResults.push({
      category: 'Manifest',
      test: 'Manifest Link Present',
      passed: hasManifestLink,
    });

    if (!hasManifestLink) {
      this.results.push(...manifestResults);
      return manifestResults;
    }

    // Fetch and validate manifest
    const manifestUrl = await manifestLink.getAttribute('href');
    const manifest = await this.page.evaluate(async (url) => {
      try {
        const response = await fetch(url!);
        return await response.json();
      } catch {
        return null;
      }
    }, manifestUrl);

    if (!manifest) {
      manifestResults.push({
        category: 'Manifest',
        test: 'Manifest Fetchable',
        passed: false,
        details: 'Could not fetch manifest',
      });
      this.results.push(...manifestResults);
      return manifestResults;
    }

    // Validate required fields
    const requiredFields = ['name', 'short_name', 'start_url', 'display', 'icons'];
    for (const field of requiredFields) {
      manifestResults.push({
        category: 'Manifest',
        test: `Has ${field}`,
        passed: !!manifest[field],
        details: manifest[field] ? String(manifest[field]).slice(0, 50) : 'Missing',
      });
    }

    // Check for 192x192 and 512x512 icons
    const icons = manifest.icons || [];
    const has192 = icons.some((i: any) => i.sizes?.includes('192'));
    const has512 = icons.some((i: any) => i.sizes?.includes('512'));

    manifestResults.push({
      category: 'Manifest',
      test: 'Has 192x192 icon',
      passed: has192,
    });

    manifestResults.push({
      category: 'Manifest',
      test: 'Has 512x512 icon',
      passed: has512,
    });

    this.results.push(...manifestResults);
    return manifestResults;
  }

  // Test offline functionality
  async testOffline(offlineUrl: string = '/'): Promise<PWATestResult> {
    // Go online first and cache the page
    await this.page.goto(offlineUrl);
    await this.page.waitForLoadState('networkidle');

    // Go offline
    await this.context.setOffline(true);

    // Try to navigate
    let offlineWorks = false;
    try {
      await this.page.reload({ timeout: 5000 });
      // Check if page loaded (not browser error page)
      const content = await this.page.content();
      offlineWorks = !content.includes('ERR_INTERNET_DISCONNECTED') &&
                     !content.includes('No internet');
    } catch {
      offlineWorks = false;
    }

    // Go back online
    await this.context.setOffline(false);

    const result: PWATestResult = {
      category: 'Offline',
      test: 'Works Offline',
      passed: offlineWorks,
      details: offlineWorks ? 'Page loads offline' : 'Page fails offline',
    };

    this.results.push(result);
    return result;
  }

  // Test HTTPS
  async testHTTPS(): Promise<PWATestResult> {
    const url = this.page.url();
    const isSecure = url.startsWith('https://') || url.startsWith('http://localhost');

    const result: PWATestResult = {
      category: 'Security',
      test: 'Uses HTTPS',
      passed: isSecure,
      details: url,
    };

    this.results.push(result);
    return result;
  }

  // Test viewport meta tag
  async testViewport(): Promise<PWATestResult> {
    const viewport = await this.page.locator('meta[name="viewport"]').first();
    const hasViewport = await viewport.count() > 0;

    let content = '';
    if (hasViewport) {
      content = await viewport.getAttribute('content') || '';
    }

    const hasWidth = content.includes('width=device-width');
    const hasInitialScale = content.includes('initial-scale=1');

    const result: PWATestResult = {
      category: 'Responsive',
      test: 'Viewport Meta Tag',
      passed: hasViewport && hasWidth && hasInitialScale,
      details: content || 'Missing viewport meta tag',
    };

    this.results.push(result);
    return result;
  }

  // Run all PWA tests
  async runAllTests(): Promise<PWATestResult[]> {
    this.results = [];

    await this.testHTTPS();
    await this.testViewport();
    await this.testServiceWorker();
    await this.testManifest();
    await this.testOffline();

    return this.results;
  }

  // Get summary
  getSummary(): { total: number; passed: number; failed: number } {
    return {
      total: this.results.length,
      passed: this.results.filter(r => r.passed).length,
      failed: this.results.filter(r => !r.passed).length,
    };
  }

  // Print report
  printReport(): void {
    console.log('\n📱 PWA Test Report\n');

    const categories = [...new Set(this.results.map(r => r.category))];

    for (const category of categories) {
      console.log(`\n${category}:`);
      const categoryResults = this.results.filter(r => r.category === category);

      for (const result of categoryResults) {
        const icon = result.passed ? '✅' : '❌';
        console.log(`  ${icon} ${result.test}`);
        if (result.details) {
          console.log(`     ${result.details}`);
        }
      }
    }

    const summary = this.getSummary();
    console.log(`\n📊 Summary: ${summary.passed}/${summary.total} passed`);
  }
}

// ============================================
// 3. Playwright PWA Tests
// ============================================

test.describe('PWA Tests', () => {
  let pwaTester: PWATester;

  test.beforeEach(async ({ page, context }) => {
    pwaTester = new PWATester(page, context);
    await page.goto('https://example-pwa.com');
  });

  test('should have valid service worker', async () => {
    const result = await pwaTester.testServiceWorker();
    expect(result.passed).toBe(true);
  });

  test('should have valid manifest', async () => {
    const results = await pwaTester.testManifest();
    const allPassed = results.every(r => r.passed);
    expect(allPassed).toBe(true);
  });

  test('should work offline', async () => {
    const result = await pwaTester.testOffline();
    expect(result.passed).toBe(true);
  });

  test('should pass all PWA requirements', async () => {
    await pwaTester.runAllTests();
    pwaTester.printReport();

    const summary = pwaTester.getSummary();
    expect(summary.failed).toBe(0);
  });
});

/**
 * EXERCISE:
 * 1. Test your PWA with Lighthouse
 * 2. Verify service worker caching strategies
 * 3. Test push notification permissions
 * 4. Check installability criteria
 * 5. Test background sync functionality
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What makes a web app installable?
 * A1: HTTPS, valid manifest with name/icons/start_url/display,
 *     registered service worker, and meets engagement heuristics.
 *
 * Q2: How do you test service worker caching?
 * A2: Go offline and verify cached resources load.
 *     Check Cache Storage API for expected entries.
 *     Test cache invalidation on updates.
 */

/**
 * LEARNING:
 * - PWAs need service worker, manifest, and HTTPS
 * - Test offline functionality by setting context offline
 * - Verify manifest has required fields and icons
 * - Use Lighthouse for comprehensive PWA audits
 *
 * ONE LINER:
 * "PWA testing: Verify your web app works like a native app."
 */

export { PWATester };
