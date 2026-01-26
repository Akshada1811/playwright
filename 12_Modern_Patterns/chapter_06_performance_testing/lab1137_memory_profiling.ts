/**
 * Lab 1137: Memory Profiling with Playwright
 *
 * CONCEPT:
 * Memory profiling detects memory leaks and excessive memory usage.
 * Use Chrome DevTools Protocol (CDP) through Playwright to capture
 * heap snapshots and track memory growth over time.
 *
 * BULLET POINTS:
 * - Heap snapshots
 * - Memory leak detection
 * - CDP integration
 * - Memory metrics
 * - Automated profiling
 *
 * EXAMPLES:
 * - Heap snapshot capture
 * - Memory growth tracking
 * - Leak detection
 */

// ============================================
// 1. Memory Metrics
// ============================================

interface MemoryMetrics {
  jsHeapSizeLimit: number;
  totalJSHeapSize: number;
  usedJSHeapSize: number;
  timestamp: number;
}

interface MemoryGrowth {
  initial: MemoryMetrics;
  final: MemoryMetrics;
  growth: number;
  growthPercent: number;
}

// ============================================
// 2. Memory Profiler
// ============================================

class MemoryProfiler {
  private snapshots: MemoryMetrics[] = [];

  // Get current memory metrics
  async getMemoryMetrics(page: {
    evaluate: <T>(fn: () => T) => Promise<T>;
  }): Promise<MemoryMetrics> {
    const metrics = await page.evaluate(() => {
      const memory = (performance as unknown as { memory?: {
        jsHeapSizeLimit: number;
        totalJSHeapSize: number;
        usedJSHeapSize: number;
      } }).memory;
      if (!memory) {
        return {
          jsHeapSizeLimit: 0,
          totalJSHeapSize: 0,
          usedJSHeapSize: 0,
        };
      }
      return {
        jsHeapSizeLimit: memory.jsHeapSizeLimit,
        totalJSHeapSize: memory.totalJSHeapSize,
        usedJSHeapSize: memory.usedJSHeapSize,
      };
    });

    return {
      ...metrics,
      timestamp: Date.now(),
    };
  }

  // Take a snapshot
  async takeSnapshot(page: {
    evaluate: <T>(fn: () => T) => Promise<T>;
  }): Promise<MemoryMetrics> {
    const metrics = await this.getMemoryMetrics(page);
    this.snapshots.push(metrics);
    return metrics;
  }

  // Calculate memory growth
  calculateGrowth(): MemoryGrowth | null {
    if (this.snapshots.length < 2) return null;

    const initial = this.snapshots[0];
    const final = this.snapshots[this.snapshots.length - 1];
    const growth = final.usedJSHeapSize - initial.usedJSHeapSize;
    const growthPercent = (growth / initial.usedJSHeapSize) * 100;

    return { initial, final, growth, growthPercent };
  }

  // Check for potential memory leak
  detectLeak(thresholdPercent: number = 50): boolean {
    const growth = this.calculateGrowth();
    if (!growth) return false;
    return growth.growthPercent > thresholdPercent;
  }

  // Format bytes to human readable
  static formatBytes(bytes: number): string {
    const units = ['B', 'KB', 'MB', 'GB'];
    let unitIndex = 0;
    let size = bytes;

    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024;
      unitIndex++;
    }

    return `${size.toFixed(2)} ${units[unitIndex]}`;
  }

  // Clear snapshots
  clear(): void {
    this.snapshots = [];
  }
}

// ============================================
// 3. Playwright Memory Tests
// ============================================

const PLAYWRIGHT_MEMORY_TESTS = `
import { test, expect, chromium } from '@playwright/test';

test.describe('Memory Profiling', () => {
  test('should not have memory leaks during navigation', async () => {
    const browser = await chromium.launch();
    const context = await browser.newContext();
    const page = await context.newPage();

    // Get initial memory
    const getMemory = async () => {
      return page.evaluate(() => {
        const memory = (performance as any).memory;
        return memory ? memory.usedJSHeapSize : 0;
      });
    };

    await page.goto('https://example.com');
    const initialMemory = await getMemory();

    // Navigate multiple times
    for (let i = 0; i < 10; i++) {
      await page.goto('https://example.com/page' + i);
      await page.goBack();
    }

    // Force garbage collection (if available)
    const client = await context.newCDPSession(page);
    await client.send('HeapProfiler.collectGarbage');

    const finalMemory = await getMemory();
    const growth = ((finalMemory - initialMemory) / initialMemory) * 100;

    console.log('Memory growth:', growth.toFixed(2) + '%');

    // Allow up to 50% growth
    expect(growth).toBeLessThan(50);

    await browser.close();
  });

  test('should capture heap snapshot', async () => {
    const browser = await chromium.launch();
    const context = await browser.newContext();
    const page = await context.newPage();

    await page.goto('https://example.com');

    const client = await context.newCDPSession(page);

    // Take heap snapshot
    let snapshotData = '';
    client.on('HeapProfiler.addHeapSnapshotChunk', (params) => {
      snapshotData += params.chunk;
    });

    await client.send('HeapProfiler.takeHeapSnapshot', {
      reportProgress: false,
    });

    console.log('Heap snapshot size:', snapshotData.length, 'bytes');
    expect(snapshotData.length).toBeGreaterThan(0);

    await browser.close();
  });
});
`;

// ============================================
// 4. Common Memory Leak Patterns
// ============================================

interface MemoryLeakPattern {
  name: string;
  description: string;
  example: string;
  fix: string;
}

const MEMORY_LEAK_PATTERNS: MemoryLeakPattern[] = [
  {
    name: 'Event Listeners',
    description: 'Event listeners not removed when component unmounts',
    example: 'window.addEventListener("scroll", handler)',
    fix: 'Remove listener in cleanup: window.removeEventListener("scroll", handler)',
  },
  {
    name: 'Timers',
    description: 'setInterval/setTimeout not cleared',
    example: 'setInterval(() => update(), 1000)',
    fix: 'Clear timer: clearInterval(timerId)',
  },
  {
    name: 'Closures',
    description: 'Closures holding references to large objects',
    example: 'const data = largeArray; onClick = () => process(data)',
    fix: 'Nullify references when done: data = null',
  },
  {
    name: 'DOM References',
    description: 'Detached DOM nodes still referenced',
    example: 'const el = document.getElementById("x"); el.remove()',
    fix: 'Clear reference: el = null after removal',
  },
];

// ============================================
// 5. Example Usage
// ============================================

function exampleMemoryProfiling(): void {
  console.log('='.repeat(60));
  console.log('🧠 MEMORY PROFILING');
  console.log('='.repeat(60));

  // 1. Memory metrics
  console.log('\n1️⃣ Memory Metrics:\n');
  console.log('   - jsHeapSizeLimit: Maximum heap size');
  console.log('   - totalJSHeapSize: Total allocated heap');
  console.log('   - usedJSHeapSize: Currently used heap');

  // 2. Profiler usage
  console.log('\n2️⃣ Profiler Usage:\n');
  console.log('   const profiler = new MemoryProfiler();');
  console.log('   await profiler.takeSnapshot(page);');
  console.log('   // ... perform actions ...');
  console.log('   await profiler.takeSnapshot(page);');
  console.log('   const hasLeak = profiler.detectLeak(50);');

  // 3. Common leak patterns
  console.log('\n3️⃣ Common Leak Patterns:\n');
  MEMORY_LEAK_PATTERNS.forEach(p => {
    console.log(`   ❌ ${p.name}: ${p.description}`);
    console.log(`   ✅ Fix: ${p.fix}\n`);
  });

  // 4. CDP commands
  console.log('4️⃣ CDP Commands:\n');
  console.log('   - HeapProfiler.takeHeapSnapshot');
  console.log('   - HeapProfiler.collectGarbage');
  console.log('   - HeapProfiler.startSampling');
  console.log('   - HeapProfiler.stopSampling');
}

// Run example
exampleMemoryProfiling();

/**
 * EXERCISE:
 * 1. Profile your app's memory usage
 * 2. Identify memory growth patterns
 * 3. Find and fix memory leaks
 * 4. Set up automated memory tests
 * 5. Monitor memory in production
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you detect a memory leak?
 * A1: Take snapshots before and after actions.
 *     If memory grows significantly (>50%) and
 *     doesn't decrease after GC, it's likely a leak.
 *
 * Q2: What's the most common cause of memory leaks?
 * A2: Event listeners not being removed when
 *     components unmount. Always clean up in
 *     componentWillUnmount or useEffect cleanup.
 */

/**
 * LEARNING:
 * - Memory leaks degrade performance over time
 * - Use CDP for heap snapshots
 * - Clean up event listeners and timers
 * - Automate memory testing in CI
 *
 * ONE LINER:
 * "Memory leaks are silent killers - profile early and often."
 */

export { MemoryProfiler, MEMORY_LEAK_PATTERNS };
