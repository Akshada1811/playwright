/**
 * Lab 1133: Performance Testing Fundamentals with Playwright
 *
 * CONCEPT:
 * Performance testing ensures your application meets speed and responsiveness
 * requirements. Playwright can measure load times, resource usage, and Core
 * Web Vitals to catch performance regressions.
 *
 * BULLET POINTS:
 * - Load time: Time to first byte (TTFB), DOM content loaded, full load
 * - Core Web Vitals: LCP, FID, CLS (Google's key metrics)
 * - Resource timing: Network requests, asset sizes, caching
 * - Memory profiling: Heap size, memory leaks
 * - Performance budgets: Set limits, fail tests when exceeded
 *
 * EXAMPLES:
 * - Measure page load times
 * - Track Core Web Vitals
 * - Monitor network performance
 */

import { test, expect, Page } from '@playwright/test';

// ============================================
// 1. Basic Performance Metrics
// ============================================

interface PerformanceMetrics {
  ttfb: number;           // Time to First Byte
  domContentLoaded: number;
  loadComplete: number;
  firstPaint: number;
  firstContentfulPaint: number;
  largestContentfulPaint: number;
}

async function getPerformanceMetrics(page: Page): Promise<PerformanceMetrics> {
  return page.evaluate(() => {
    const perfEntries = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    const paintEntries = performance.getEntriesByType('paint');

    const fp = paintEntries.find(e => e.name === 'first-paint');
    const fcp = paintEntries.find(e => e.name === 'first-contentful-paint');

    return {
      ttfb: perfEntries.responseStart - perfEntries.requestStart,
      domContentLoaded: perfEntries.domContentLoadedEventEnd - perfEntries.navigationStart,
      loadComplete: perfEntries.loadEventEnd - perfEntries.navigationStart,
      firstPaint: fp?.startTime || 0,
      firstContentfulPaint: fcp?.startTime || 0,
      largestContentfulPaint: 0, // Requires PerformanceObserver
    };
  });
}

test.describe('Performance Testing', () => {
  test('should load page within acceptable time', async ({ page }) => {
    await page.goto('https://example.com');

    const metrics = await getPerformanceMetrics(page);

    console.log('Performance Metrics:', metrics);

    // Assert performance budgets
    expect(metrics.ttfb).toBeLessThan(200);  // TTFB < 200ms
    expect(metrics.domContentLoaded).toBeLessThan(1500);  // DOMContentLoaded < 1.5s
    expect(metrics.loadComplete).toBeLessThan(3000);  // Full load < 3s
  });

  test('should have fast First Contentful Paint', async ({ page }) => {
    await page.goto('https://example.com');

    const metrics = await getPerformanceMetrics(page);

    // FCP should be under 1.8 seconds (Good according to Google)
    expect(metrics.firstContentfulPaint).toBeLessThan(1800);
  });
});

// ============================================
// 2. Core Web Vitals Measurement
// ============================================

interface CoreWebVitals {
  lcp: number;  // Largest Contentful Paint
  fid: number;  // First Input Delay
  cls: number;  // Cumulative Layout Shift
}

async function measureCoreWebVitals(page: Page): Promise<CoreWebVitals> {
  // Inject web-vitals library or use PerformanceObserver
  const vitals = await page.evaluate(async () => {
    return new Promise<CoreWebVitals>((resolve) => {
      let lcp = 0, cls = 0;

      // LCP Observer
      new PerformanceObserver((list) => {
        const entries = list.getEntries();
        lcp = entries[entries.length - 1].startTime;
      }).observe({ type: 'largest-contentful-paint', buffered: true });

      // CLS Observer
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!(entry as any).hadRecentInput) {
            cls += (entry as any).value;
          }
        }
      }).observe({ type: 'layout-shift', buffered: true });

      // Wait for metrics to stabilize
      setTimeout(() => {
        resolve({ lcp, fid: 0, cls });
      }, 3000);
    });
  });

  return vitals;
}

test('should meet Core Web Vitals thresholds', async ({ page }) => {
  await page.goto('https://example.com');

  const vitals = await measureCoreWebVitals(page);

  console.log('Core Web Vitals:', vitals);

  // Google's "Good" thresholds
  expect(vitals.lcp).toBeLessThan(2500);   // LCP < 2.5s
  expect(vitals.cls).toBeLessThan(0.1);    // CLS < 0.1
});

// ============================================
// 3. Network Performance Analysis
// ============================================

interface NetworkMetrics {
  totalRequests: number;
  totalSize: number;
  totalTime: number;
  slowestRequest: { url: string; time: number };
  largestResource: { url: string; size: number };
}

class NetworkAnalyzer {
  private requests: Array<{ url: string; size: number; time: number }> = [];

  async analyze(page: Page, url: string): Promise<NetworkMetrics> {
    this.requests = [];

    page.on('response', async (response) => {
      const timing = response.timing();
      const size = parseInt(response.headers()['content-length'] || '0', 10);

      this.requests.push({
        url: response.url(),
        size,
        time: timing ? timing.responseEnd : 0,
      });
    });

    await page.goto(url);
    await page.waitForLoadState('networkidle');

    const totalRequests = this.requests.length;
    const totalSize = this.requests.reduce((sum, r) => sum + r.size, 0);
    const totalTime = Math.max(...this.requests.map(r => r.time));

    const slowestRequest = this.requests.reduce((max, r) =>
      r.time > max.time ? r : max, { url: '', time: 0 });

    const largestResource = this.requests.reduce((max, r) =>
      r.size > max.size ? r : max, { url: '', size: 0 });

    return { totalRequests, totalSize, totalTime, slowestRequest, largestResource };
  }
}

test('should have optimized network performance', async ({ page }) => {
  const analyzer = new NetworkAnalyzer();
  const metrics = await analyzer.analyze(page, 'https://example.com');

  console.log('Network Metrics:', metrics);

  // Assert network budgets
  expect(metrics.totalRequests).toBeLessThan(50);
  expect(metrics.totalSize).toBeLessThan(2 * 1024 * 1024);  // < 2MB
});

// ============================================
// 4. Performance Budget Configuration
// ============================================

interface PerformanceBudget {
  metrics: {
    ttfb?: number;
    fcp?: number;
    lcp?: number;
    cls?: number;
    loadTime?: number;
  };
  resources: {
    maxRequests?: number;
    maxSize?: number;
    maxScriptSize?: number;
    maxImageSize?: number;
  };
}

const defaultBudget: PerformanceBudget = {
  metrics: {
    ttfb: 200,
    fcp: 1800,
    lcp: 2500,
    cls: 0.1,
    loadTime: 3000,
  },
  resources: {
    maxRequests: 50,
    maxSize: 2 * 1024 * 1024,
    maxScriptSize: 500 * 1024,
    maxImageSize: 200 * 1024,
  },
};

class PerformanceBudgetChecker {
  constructor(private budget: PerformanceBudget = defaultBudget) {}

  checkMetrics(metrics: PerformanceMetrics): { passed: boolean; violations: string[] } {
    const violations: string[] = [];

    if (this.budget.metrics.ttfb && metrics.ttfb > this.budget.metrics.ttfb) {
      violations.push(`TTFB ${metrics.ttfb}ms exceeds budget ${this.budget.metrics.ttfb}ms`);
    }
    if (this.budget.metrics.fcp && metrics.firstContentfulPaint > this.budget.metrics.fcp) {
      violations.push(`FCP ${metrics.firstContentfulPaint}ms exceeds budget ${this.budget.metrics.fcp}ms`);
    }
    if (this.budget.metrics.loadTime && metrics.loadComplete > this.budget.metrics.loadTime) {
      violations.push(`Load time ${metrics.loadComplete}ms exceeds budget ${this.budget.metrics.loadTime}ms`);
    }

    return { passed: violations.length === 0, violations };
  }
}

/**
 * EXERCISE:
 * 1. Add performance tests to your CI/CD pipeline
 * 2. Set up performance budgets for your application
 * 3. Track Core Web Vitals over time
 * 4. Create a performance dashboard
 * 5. Test performance under different network conditions
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What are Core Web Vitals and why are they important?
 * A1: LCP (loading), FID (interactivity), CLS (visual stability).
 *     They're Google's key metrics that affect SEO rankings.
 *
 * Q2: How do you measure TTFB in Playwright?
 * A2: Use Performance API: performance.getEntriesByType('navigation')
 *     and calculate responseStart - requestStart.
 */

/**
 * LEARNING:
 * - Performance testing catches regressions before production
 * - Core Web Vitals directly impact user experience and SEO
 * - Performance budgets prevent feature creep from slowing apps
 * - Network analysis reveals optimization opportunities
 *
 * ONE LINER:
 * "Performance: If you can't measure it, you can't improve it."
 */

export { getPerformanceMetrics, measureCoreWebVitals, NetworkAnalyzer, PerformanceBudgetChecker };
