/**
 * Lab 1119: Service Worker Cache Strategies
 *
 * CONCEPT:
 * Different caching strategies optimize for different use cases: speed,
 * freshness, or offline support. Learn to test cache-first, network-first,
 * stale-while-revalidate, and other strategies.
 *
 * BULLET POINTS:
 * - Cache-first (offline-first)
 * - Network-first (freshness)
 * - Stale-while-revalidate
 * - Cache-only / Network-only
 * - Strategy testing
 *
 * EXAMPLES:
 * - Strategy implementations
 * - Test scenarios
 * - Performance comparison
 */

// ============================================
// 1. Cache Strategy Types
// ============================================

type CacheStrategyName =
  | 'cache-first'
  | 'network-first'
  | 'stale-while-revalidate'
  | 'cache-only'
  | 'network-only';

interface CacheStrategy {
  name: CacheStrategyName;
  description: string;
  useCase: string;
  offlineSupport: boolean;
  freshness: 'high' | 'medium' | 'low';
  speed: 'fast' | 'medium' | 'slow';
}

const CACHE_STRATEGIES: CacheStrategy[] = [
  {
    name: 'cache-first',
    description: 'Try cache first, fall back to network',
    useCase: 'Static assets, fonts, images',
    offlineSupport: true,
    freshness: 'low',
    speed: 'fast',
  },
  {
    name: 'network-first',
    description: 'Try network first, fall back to cache',
    useCase: 'API calls, dynamic content',
    offlineSupport: true,
    freshness: 'high',
    speed: 'slow',
  },
  {
    name: 'stale-while-revalidate',
    description: 'Return cache immediately, update in background',
    useCase: 'Frequently updated content',
    offlineSupport: true,
    freshness: 'medium',
    speed: 'fast',
  },
  {
    name: 'cache-only',
    description: 'Only serve from cache',
    useCase: 'Pre-cached static assets',
    offlineSupport: true,
    freshness: 'low',
    speed: 'fast',
  },
  {
    name: 'network-only',
    description: 'Always fetch from network',
    useCase: 'Non-cacheable requests',
    offlineSupport: false,
    freshness: 'high',
    speed: 'slow',
  },
];

// ============================================
// 2. Cache Strategy Tester
// ============================================

interface StrategyTestResult {
  strategy: CacheStrategyName;
  url: string;
  servedFrom: 'cache' | 'network' | 'failed';
  responseTime: number;
  cacheUpdated: boolean;
}

class CacheStrategyTester {
  private cacheName: string;

  constructor(cacheName: string = 'test-cache') {
    this.cacheName = cacheName;
  }

  // Test cache-first strategy
  async testCacheFirst(url: string): Promise<StrategyTestResult> {
    const startTime = Date.now();
    let servedFrom: 'cache' | 'network' | 'failed' = 'failed';

    try {
      const cache = await caches.open(this.cacheName);
      const cachedResponse = await cache.match(url);

      if (cachedResponse) {
        servedFrom = 'cache';
      } else {
        const networkResponse = await fetch(url);
        await cache.put(url, networkResponse.clone());
        servedFrom = 'network';
      }
    } catch {
      servedFrom = 'failed';
    }

    return {
      strategy: 'cache-first',
      url,
      servedFrom,
      responseTime: Date.now() - startTime,
      cacheUpdated: servedFrom === 'network',
    };
  }

  // Test network-first strategy
  async testNetworkFirst(url: string, timeout: number = 3000): Promise<StrategyTestResult> {
    const startTime = Date.now();
    let servedFrom: 'cache' | 'network' | 'failed' = 'failed';
    let cacheUpdated = false;

    try {
      const cache = await caches.open(this.cacheName);

      // Try network with timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);

      try {
        const networkResponse = await fetch(url, { signal: controller.signal });
        clearTimeout(timeoutId);
        await cache.put(url, networkResponse.clone());
        servedFrom = 'network';
        cacheUpdated = true;
      } catch {
        // Network failed, try cache
        const cachedResponse = await cache.match(url);
        if (cachedResponse) {
          servedFrom = 'cache';
        }
      }
    } catch {
      servedFrom = 'failed';
    }

    return {
      strategy: 'network-first',
      url,
      servedFrom,
      responseTime: Date.now() - startTime,
      cacheUpdated,
    };
  }

  // Test stale-while-revalidate strategy
  async testStaleWhileRevalidate(url: string): Promise<StrategyTestResult> {
    const startTime = Date.now();
    let servedFrom: 'cache' | 'network' | 'failed' = 'failed';

    try {
      const cache = await caches.open(this.cacheName);
      const cachedResponse = await cache.match(url);

      // Return cached immediately if available
      if (cachedResponse) {
        servedFrom = 'cache';
      }

      // Update cache in background
      fetch(url).then(async (networkResponse) => {
        await cache.put(url, networkResponse.clone());
      }).catch(() => {});

      // If no cache, wait for network
      if (!cachedResponse) {
        const networkResponse = await fetch(url);
        await cache.put(url, networkResponse.clone());
        servedFrom = 'network';
      }
    } catch {
      servedFrom = 'failed';
    }

    return {
      strategy: 'stale-while-revalidate',
      url,
      servedFrom,
      responseTime: Date.now() - startTime,
      cacheUpdated: true, // Always attempts update
    };
  }

  // Clear test cache
  async clearCache(): Promise<void> {
    await caches.delete(this.cacheName);
  }

  // Pre-populate cache
  async populateCache(urls: string[]): Promise<void> {
    const cache = await caches.open(this.cacheName);
    await Promise.all(urls.map(url => cache.add(url)));
  }
}

// ============================================
// 3. Strategy Comparison
// ============================================

interface StrategyComparison {
  scenario: string;
  recommended: CacheStrategyName;
  reason: string;
}

const STRATEGY_RECOMMENDATIONS: StrategyComparison[] = [
  {
    scenario: 'Static assets (JS, CSS)',
    recommended: 'cache-first',
    reason: 'Assets rarely change, speed is priority',
  },
  {
    scenario: 'API data',
    recommended: 'network-first',
    reason: 'Data freshness is critical',
  },
  {
    scenario: 'User profile',
    recommended: 'stale-while-revalidate',
    reason: 'Show cached, update in background',
  },
  {
    scenario: 'App shell',
    recommended: 'cache-first',
    reason: 'Fast initial load, update on refresh',
  },
  {
    scenario: 'Analytics',
    recommended: 'network-only',
    reason: 'Must reach server, no caching needed',
  },
];

// ============================================
// 4. Example Usage
// ============================================

function exampleCacheStrategies(): void {
  console.log('='.repeat(60));
  console.log('📦 CACHE STRATEGIES');
  console.log('='.repeat(60));

  // 1. Strategy overview
  console.log('\n1️⃣ Cache Strategies:\n');
  CACHE_STRATEGIES.forEach(s => {
    console.log(`   ${s.name}:`);
    console.log(`     ${s.description}`);
    console.log(`     Speed: ${s.speed}, Freshness: ${s.freshness}`);
  });

  // 2. Recommendations
  console.log('\n2️⃣ Strategy Recommendations:\n');
  STRATEGY_RECOMMENDATIONS.forEach(r => {
    console.log(`   ${r.scenario}: ${r.recommended}`);
  });

  // 3. Testing approach
  console.log('\n3️⃣ Testing Approach:\n');
  console.log('   1. Clear cache before test');
  console.log('   2. Make request (should hit network)');
  console.log('   3. Make same request (should hit cache)');
  console.log('   4. Go offline, verify cache works');

  // 4. Tester usage
  console.log('\n4️⃣ Tester Methods:\n');
  console.log('   - testCacheFirst(url)');
  console.log('   - testNetworkFirst(url)');
  console.log('   - testStaleWhileRevalidate(url)');
  console.log('   - clearCache()');
  console.log('   - populateCache(urls)');

  // 5. Offline behavior
  console.log('\n5️⃣ Offline Behavior:\n');
  CACHE_STRATEGIES.forEach(s => {
    const status = s.offlineSupport ? '✅' : '❌';
    console.log(`   ${status} ${s.name}: ${s.offlineSupport ? 'Works offline' : 'Fails offline'}`);
  });
}

// Run example
exampleCacheStrategies();

/**
 * EXERCISE:
 * 1. Test cache-first for static assets
 * 2. Test network-first for API calls
 * 3. Test stale-while-revalidate
 * 4. Compare response times
 * 5. Test offline behavior
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: When to use cache-first vs network-first?
 * A1: Cache-first for static assets that rarely
 *     change. Network-first for dynamic data
 *     where freshness matters.
 *
 * Q2: What is stale-while-revalidate?
 * A2: Returns cached response immediately for
 *     speed, then updates cache in background.
 *     Best for content that updates frequently
 *     but stale data is acceptable briefly.
 */

/**
 * LEARNING:
 * - Choose strategy based on use case
 * - Test both online and offline
 * - Measure response times
 * - Verify cache updates
 *
 * ONE LINER:
 * "The right cache strategy balances speed, freshness, and reliability."
 */

export { CacheStrategyTester, CACHE_STRATEGIES, STRATEGY_RECOMMENDATIONS };
