/**
 * Lab 1138: Network Throttling with Playwright
 *
 * CONCEPT:
 * Network throttling simulates slow network conditions to test how
 * your application performs for users on 3G, slow WiFi, or high
 * latency connections. Essential for global user experience testing.
 *
 * BULLET POINTS:
 * - Network condition presets
 * - CDP throttling
 * - Offline simulation
 * - Latency testing
 * - Bandwidth limits
 *
 * EXAMPLES:
 * - Throttle to 3G
 * - Simulate offline
 * - Custom conditions
 */

// ============================================
// 1. Network Condition Presets
// ============================================

interface NetworkCondition {
  name: string;
  downloadThroughput: number;  // bytes per second
  uploadThroughput: number;    // bytes per second
  latency: number;             // milliseconds
  offline?: boolean;
}

const NETWORK_PRESETS: Record<string, NetworkCondition> = {
  'Fast 3G': {
    name: 'Fast 3G',
    downloadThroughput: 1.5 * 1024 * 1024 / 8,  // 1.5 Mbps
    uploadThroughput: 750 * 1024 / 8,            // 750 Kbps
    latency: 40,
  },
  'Slow 3G': {
    name: 'Slow 3G',
    downloadThroughput: 500 * 1024 / 8,          // 500 Kbps
    uploadThroughput: 500 * 1024 / 8,            // 500 Kbps
    latency: 400,
  },
  'Regular 4G': {
    name: 'Regular 4G',
    downloadThroughput: 4 * 1024 * 1024 / 8,    // 4 Mbps
    uploadThroughput: 3 * 1024 * 1024 / 8,      // 3 Mbps
    latency: 20,
  },
  'WiFi': {
    name: 'WiFi',
    downloadThroughput: 30 * 1024 * 1024 / 8,   // 30 Mbps
    uploadThroughput: 15 * 1024 * 1024 / 8,     // 15 Mbps
    latency: 2,
  },
  'Offline': {
    name: 'Offline',
    downloadThroughput: 0,
    uploadThroughput: 0,
    latency: 0,
    offline: true,
  },
};

// ============================================
// 2. Network Throttler
// ============================================

class NetworkThrottler {
  private cdpSession: {
    send: (method: string, params?: Record<string, unknown>) => Promise<void>;
  } | null = null;

  // Set up CDP session
  async setup(context: {
    newCDPSession: (page: unknown) => Promise<{
      send: (method: string, params?: Record<string, unknown>) => Promise<void>;
    }>;
  }, page: unknown): Promise<void> {
    this.cdpSession = await context.newCDPSession(page);
    await this.cdpSession.send('Network.enable');
  }

  // Apply network conditions
  async throttle(condition: NetworkCondition): Promise<void> {
    if (!this.cdpSession) {
      throw new Error('CDP session not initialized. Call setup() first.');
    }

    await this.cdpSession.send('Network.emulateNetworkConditions', {
      offline: condition.offline || false,
      downloadThroughput: condition.downloadThroughput,
      uploadThroughput: condition.uploadThroughput,
      latency: condition.latency,
    });

    console.log(`Network throttled to: ${condition.name}`);
  }

  // Apply preset
  async applyPreset(presetName: keyof typeof NETWORK_PRESETS): Promise<void> {
    const preset = NETWORK_PRESETS[presetName];
    if (!preset) {
      throw new Error(`Unknown preset: ${presetName}`);
    }
    await this.throttle(preset);
  }

  // Go offline
  async goOffline(): Promise<void> {
    await this.applyPreset('Offline');
  }

  // Reset to no throttling
  async reset(): Promise<void> {
    if (!this.cdpSession) return;

    await this.cdpSession.send('Network.emulateNetworkConditions', {
      offline: false,
      downloadThroughput: -1,  // No limit
      uploadThroughput: -1,    // No limit
      latency: 0,
    });

    console.log('Network throttling reset');
  }
}

// ============================================
// 3. Playwright Throttling Tests
// ============================================

const PLAYWRIGHT_THROTTLING_TESTS = `
import { test, expect, chromium } from '@playwright/test';

test.describe('Network Throttling', () => {
  test('should load page on slow 3G', async () => {
    const browser = await chromium.launch();
    const context = await browser.newContext();
    const page = await context.newPage();

    // Set up CDP session
    const client = await context.newCDPSession(page);
    await client.send('Network.enable');

    // Throttle to Slow 3G
    await client.send('Network.emulateNetworkConditions', {
      offline: false,
      downloadThroughput: 500 * 1024 / 8,  // 500 Kbps
      uploadThroughput: 500 * 1024 / 8,
      latency: 400,
    });

    const startTime = Date.now();
    await page.goto('https://example.com');
    const loadTime = Date.now() - startTime;

    console.log('Load time on Slow 3G:', loadTime, 'ms');

    // Page should still load within reasonable time
    expect(loadTime).toBeLessThan(30000);

    await browser.close();
  });

  test('should handle offline gracefully', async () => {
    const browser = await chromium.launch();
    const context = await browser.newContext();
    const page = await context.newPage();

    // Load page first
    await page.goto('https://example.com');

    // Go offline
    const client = await context.newCDPSession(page);
    await client.send('Network.enable');
    await client.send('Network.emulateNetworkConditions', {
      offline: true,
      downloadThroughput: 0,
      uploadThroughput: 0,
      latency: 0,
    });

    // Try to navigate - should fail or show offline page
    try {
      await page.goto('https://example.com/other', { timeout: 5000 });
    } catch (error) {
      console.log('Navigation failed as expected when offline');
    }

    await browser.close();
  });

  test('should measure performance under different conditions', async () => {
    const browser = await chromium.launch();
    const context = await browser.newContext();
    const page = await context.newPage();
    const client = await context.newCDPSession(page);
    await client.send('Network.enable');

    const conditions = [
      { name: 'WiFi', download: 30 * 1024 * 1024 / 8, latency: 2 },
      { name: 'Fast 3G', download: 1.5 * 1024 * 1024 / 8, latency: 40 },
      { name: 'Slow 3G', download: 500 * 1024 / 8, latency: 400 },
    ];

    for (const condition of conditions) {
      await client.send('Network.emulateNetworkConditions', {
        offline: false,
        downloadThroughput: condition.download,
        uploadThroughput: condition.download / 2,
        latency: condition.latency,
      });

      const start = Date.now();
      await page.goto('https://example.com', { waitUntil: 'load' });
      const loadTime = Date.now() - start;

      console.log(\`\${condition.name}: \${loadTime}ms\`);
    }

    await browser.close();
  });
});
`;

// ============================================
// 4. Example Usage
// ============================================

function exampleNetworkThrottling(): void {
  console.log('='.repeat(60));
  console.log('🌐 NETWORK THROTTLING');
  console.log('='.repeat(60));

  // 1. Network presets
  console.log('\n1️⃣ Network Presets:\n');
  Object.entries(NETWORK_PRESETS).forEach(([name, preset]) => {
    const download = (preset.downloadThroughput * 8 / 1024 / 1024).toFixed(2);
    console.log(`   ${name}: ${download} Mbps, ${preset.latency}ms latency`);
  });

  // 2. Throttler usage
  console.log('\n2️⃣ Throttler Usage:\n');
  console.log('   const throttler = new NetworkThrottler();');
  console.log('   await throttler.setup(context, page);');
  console.log('   await throttler.applyPreset("Slow 3G");');
  console.log('   // ... run tests ...');
  console.log('   await throttler.reset();');

  // 3. Use cases
  console.log('\n3️⃣ Use Cases:\n');
  console.log('   - Test loading states and spinners');
  console.log('   - Verify timeout handling');
  console.log('   - Test offline functionality');
  console.log('   - Measure performance on slow networks');

  // 4. Best practices
  console.log('\n4️⃣ Best Practices:\n');
  console.log('   - Test on Slow 3G for worst case');
  console.log('   - Verify graceful degradation');
  console.log('   - Test service worker caching');
  console.log('   - Always reset after tests');
}

// Run example
exampleNetworkThrottling();

/**
 * EXERCISE:
 * 1. Test your app on Slow 3G
 * 2. Verify offline handling
 * 3. Measure load times across conditions
 * 4. Test loading states
 * 5. Verify timeout handling
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: Why test on slow networks?
 * A1: Many users have slow connections. Testing
 *     on 3G ensures your app works for everyone,
 *     not just users with fast internet.
 *
 * Q2: How do you simulate offline in Playwright?
 * A2: Use CDP: Network.emulateNetworkConditions
 *     with offline: true. This simulates complete
 *     network disconnection.
 */

/**
 * LEARNING:
 * - Test on slow networks for real-world experience
 * - Use CDP for network throttling
 * - Verify offline handling
 * - Always reset throttling after tests
 *
 * ONE LINER:
 * "Your app is only as fast as your slowest user's connection."
 */

export { NetworkThrottler, NETWORK_PRESETS };
