/**
 * Lab 1134: Core Web Vitals Deep Dive
 *
 * CONCEPT:
 * Core Web Vitals are Google's key metrics for user experience: LCP
 * (loading), FID/INP (interactivity), and CLS (visual stability).
 * These metrics directly impact SEO rankings and user satisfaction.
 *
 * BULLET POINTS:
 * - LCP: Largest Contentful Paint
 * - FID/INP: First Input Delay / Interaction to Next Paint
 * - CLS: Cumulative Layout Shift
 * - Thresholds and scoring
 * - Optimization strategies
 *
 * EXAMPLES:
 * - Measure each vital
 * - Track over time
 * - Optimize for each
 */

// ============================================
// 1. Core Web Vitals Definitions
// ============================================

interface WebVitalMetric {
  name: string;
  abbreviation: string;
  description: string;
  good: number;
  needsImprovement: number;
  unit: string;
}

const CORE_WEB_VITALS: WebVitalMetric[] = [
  {
    name: 'Largest Contentful Paint',
    abbreviation: 'LCP',
    description: 'Time until largest content element is visible',
    good: 2500,
    needsImprovement: 4000,
    unit: 'ms',
  },
  {
    name: 'Interaction to Next Paint',
    abbreviation: 'INP',
    description: 'Responsiveness to user interactions',
    good: 200,
    needsImprovement: 500,
    unit: 'ms',
  },
  {
    name: 'Cumulative Layout Shift',
    abbreviation: 'CLS',
    description: 'Visual stability - unexpected layout shifts',
    good: 0.1,
    needsImprovement: 0.25,
    unit: 'score',
  },
];

// Legacy metric (replaced by INP in 2024)
const FID_METRIC: WebVitalMetric = {
  name: 'First Input Delay',
  abbreviation: 'FID',
  description: 'Time from first interaction to browser response',
  good: 100,
  needsImprovement: 300,
  unit: 'ms',
};

// ============================================
// 2. Web Vitals Measurement
// ============================================

interface VitalsResult {
  lcp: number | null;
  inp: number | null;
  cls: number | null;
  fcp: number | null;
  ttfb: number | null;
}

class WebVitalsMeasurer {
  // Measure LCP using PerformanceObserver
  static measureLCP(): string {
    return `
      new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1];
        console.log('LCP:', lastEntry.startTime);
      }).observe({ type: 'largest-contentful-paint', buffered: true });
    `;
  }

  // Measure CLS using PerformanceObserver
  static measureCLS(): string {
    return `
      let clsValue = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) {
            clsValue += entry.value;
          }
        }
        console.log('CLS:', clsValue);
      }).observe({ type: 'layout-shift', buffered: true });
    `;
  }

  // Measure INP using PerformanceObserver
  static measureINP(): string {
    return `
      let maxINP = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.interactionId) {
            const duration = entry.duration;
            if (duration > maxINP) {
              maxINP = duration;
              console.log('INP:', maxINP);
            }
          }
        }
      }).observe({ type: 'event', buffered: true, durationThreshold: 16 });
    `;
  }
}

// ============================================
// 3. Playwright Web Vitals Tests
// ============================================

const PLAYWRIGHT_WEB_VITALS_TESTS = `
import { test, expect, Page } from '@playwright/test';

// Helper to measure Core Web Vitals
async function measureWebVitals(page: Page): Promise<{
  lcp: number;
  cls: number;
  fcp: number;
}> {
  return page.evaluate(() => {
    return new Promise((resolve) => {
      let lcp = 0, cls = 0, fcp = 0;

      // LCP
      new PerformanceObserver((list) => {
        const entries = list.getEntries();
        lcp = entries[entries.length - 1].startTime;
      }).observe({ type: 'largest-contentful-paint', buffered: true });

      // CLS
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) {
            cls += entry.value;
          }
        }
      }).observe({ type: 'layout-shift', buffered: true });

      // FCP
      const fcpEntry = performance.getEntriesByName('first-contentful-paint')[0];
      fcp = fcpEntry?.startTime || 0;

      // Wait for metrics to stabilize
      setTimeout(() => resolve({ lcp, cls, fcp }), 3000);
    });
  });
}

test.describe('Core Web Vitals', () => {
  test('LCP should be under 2.5 seconds', async ({ page }) => {
    await page.goto('https://example.com');
    const vitals = await measureWebVitals(page);

    console.log('LCP:', vitals.lcp, 'ms');
    expect(vitals.lcp).toBeLessThan(2500);
  });

  test('CLS should be under 0.1', async ({ page }) => {
    await page.goto('https://example.com');
    const vitals = await measureWebVitals(page);

    console.log('CLS:', vitals.cls);
    expect(vitals.cls).toBeLessThan(0.1);
  });

  test('FCP should be under 1.8 seconds', async ({ page }) => {
    await page.goto('https://example.com');
    const vitals = await measureWebVitals(page);

    console.log('FCP:', vitals.fcp, 'ms');
    expect(vitals.fcp).toBeLessThan(1800);
  });
});
`;

// ============================================
// 4. Optimization Strategies
// ============================================

interface OptimizationStrategy {
  vital: string;
  strategies: string[];
}

const OPTIMIZATION_STRATEGIES: OptimizationStrategy[] = [
  {
    vital: 'LCP',
    strategies: [
      'Optimize server response time (TTFB)',
      'Use CDN for static assets',
      'Preload critical resources',
      'Optimize images (WebP, lazy loading)',
      'Remove render-blocking resources',
    ],
  },
  {
    vital: 'INP',
    strategies: [
      'Break up long tasks (< 50ms)',
      'Use web workers for heavy computation',
      'Optimize event handlers',
      'Reduce JavaScript execution time',
      'Use requestIdleCallback for non-critical work',
    ],
  },
  {
    vital: 'CLS',
    strategies: [
      'Set explicit dimensions on images/videos',
      'Reserve space for ads/embeds',
      'Avoid inserting content above existing content',
      'Use transform animations instead of layout',
      'Preload fonts to avoid FOIT/FOUT',
    ],
  },
];

// ============================================
// 5. Example Usage
// ============================================

function exampleCoreWebVitals(): void {
  console.log('='.repeat(60));
  console.log('📊 CORE WEB VITALS');
  console.log('='.repeat(60));

  // 1. Vitals overview
  console.log('\n1️⃣ Core Web Vitals:\n');
  CORE_WEB_VITALS.forEach(v => {
    console.log(`   ${v.abbreviation} - ${v.name}`);
    console.log(`      Good: < ${v.good}${v.unit}`);
    console.log(`      Needs Improvement: < ${v.needsImprovement}${v.unit}`);
    console.log('');
  });

  // 2. Scoring
  console.log('2️⃣ Scoring:\n');
  console.log('   🟢 Good: Meets threshold');
  console.log('   🟡 Needs Improvement: Between thresholds');
  console.log('   🔴 Poor: Exceeds upper threshold');

  // 3. Optimization strategies
  console.log('\n3️⃣ Optimization Strategies:\n');
  OPTIMIZATION_STRATEGIES.forEach(o => {
    console.log(`   ${o.vital}:`);
    o.strategies.slice(0, 2).forEach(s => console.log(`     - ${s}`));
    console.log('');
  });

  // 4. SEO impact
  console.log('4️⃣ SEO Impact:\n');
  console.log('   - Core Web Vitals are a Google ranking factor');
  console.log('   - Pages with good vitals rank higher');
  console.log('   - Mobile-first indexing prioritizes mobile vitals');
}

// Run example
exampleCoreWebVitals();

/**
 * EXERCISE:
 * 1. Measure your site's Core Web Vitals
 * 2. Identify the worst-performing metric
 * 3. Apply optimization strategies
 * 4. Re-measure and compare
 * 5. Set up continuous monitoring
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What replaced FID in 2024?
 * A1: INP (Interaction to Next Paint) replaced FID.
 *     INP measures all interactions, not just the
 *     first one, giving a better picture of responsiveness.
 *
 * Q2: Why is CLS important?
 * A2: CLS measures visual stability. Unexpected
 *     layout shifts frustrate users and can cause
 *     misclicks. Good CLS is under 0.1.
 */

/**
 * LEARNING:
 * - LCP < 2.5s, INP < 200ms, CLS < 0.1
 * - Core Web Vitals affect SEO rankings
 * - Each vital has specific optimization strategies
 * - Monitor continuously, not just once
 *
 * ONE LINER:
 * "Core Web Vitals: The metrics that matter for both users and search engines."
 */

export { CORE_WEB_VITALS, WebVitalsMeasurer, OPTIMIZATION_STRATEGIES };
