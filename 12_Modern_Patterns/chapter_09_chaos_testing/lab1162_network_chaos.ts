/**
 * Lab 1162: Network Chaos Testing
 *
 * CONCEPT:
 * Network chaos simulates real-world network conditions like latency,
 * packet loss, bandwidth limits, and connection failures. This tests
 * how applications handle degraded network conditions.
 *
 * BULLET POINTS:
 * - Latency injection (delay)
 * - Packet loss simulation
 * - Bandwidth throttling
 * - Connection failures
 * - DNS failures
 *
 * EXAMPLES:
 * - Playwright network conditions
 * - tc (traffic control) commands
 * - Service mesh fault injection
 */

import { Page, BrowserContext } from '@playwright/test';

// ============================================
// 1. Network Condition Profiles
// ============================================

interface NetworkCondition {
  name: string;
  download: number;  // bytes per second
  upload: number;    // bytes per second
  latency: number;   // milliseconds
  packetLoss?: number; // percentage 0-100
}

const NETWORK_PROFILES: Record<string, NetworkCondition> = {
  // Good connections
  'fast-4g': { name: 'Fast 4G', download: 4_000_000, upload: 3_000_000, latency: 20 },
  'slow-4g': { name: 'Slow 4G', download: 1_500_000, upload: 750_000, latency: 100 },

  // Poor connections
  '3g': { name: '3G', download: 750_000, upload: 250_000, latency: 200 },
  '2g': { name: '2G', download: 50_000, upload: 20_000, latency: 500 },

  // Edge cases
  'edge': { name: 'EDGE', download: 20_000, upload: 10_000, latency: 800 },
  'offline': { name: 'Offline', download: 0, upload: 0, latency: 0 },

  // Chaos scenarios
  'high-latency': { name: 'High Latency', download: 4_000_000, upload: 3_000_000, latency: 2000 },
  'packet-loss': { name: 'Packet Loss', download: 4_000_000, upload: 3_000_000, latency: 50, packetLoss: 10 },
  'intermittent': { name: 'Intermittent', download: 1_000_000, upload: 500_000, latency: 500, packetLoss: 30 },
};

// ============================================
// 2. Network Chaos Controller
// ============================================

class NetworkChaosController {
  private context: BrowserContext;
  private page: Page;
  private originalCondition: NetworkCondition | null = null;

  constructor(page: Page) {
    this.page = page;
    this.context = page.context();
  }

  // Apply network condition using CDP
  async applyCondition(condition: NetworkCondition): Promise<void> {
    console.log(`🌐 Applying network condition: ${condition.name}`);
    console.log(`   Download: ${this.formatBytes(condition.download)}/s`);
    console.log(`   Upload: ${this.formatBytes(condition.upload)}/s`);
    console.log(`   Latency: ${condition.latency}ms`);

    const client = await this.context.newCDPSession(this.page);
    await client.send('Network.emulateNetworkConditions', {
      offline: condition.download === 0,
      downloadThroughput: condition.download,
      uploadThroughput: condition.upload,
      latency: condition.latency,
    });
  }

  // Go offline
  async goOffline(): Promise<void> {
    console.log('📴 Going offline...');
    await this.context.setOffline(true);
  }

  // Go online
  async goOnline(): Promise<void> {
    console.log('📶 Going online...');
    await this.context.setOffline(false);
  }

  // Simulate intermittent connection
  async simulateIntermittent(intervalMs: number, durationMs: number): Promise<void> {
    console.log(`🔄 Simulating intermittent connection (${intervalMs}ms intervals)`);

    const endTime = Date.now() + durationMs;
    let isOffline = false;

    while (Date.now() < endTime) {
      isOffline = !isOffline;
      await this.context.setOffline(isOffline);
      await new Promise(resolve => setTimeout(resolve, intervalMs));
    }

    await this.context.setOffline(false);
  }

  // Add latency to specific URLs
  async addLatency(urlPattern: string, latencyMs: number): Promise<void> {
    console.log(`⏱️ Adding ${latencyMs}ms latency to ${urlPattern}`);

    await this.page.route(urlPattern, async route => {
      await new Promise(resolve => setTimeout(resolve, latencyMs));
      await route.continue();
    });
  }

  // Simulate packet loss (random failures)
  async simulatePacketLoss(urlPattern: string, lossPercent: number): Promise<void> {
    console.log(`📉 Simulating ${lossPercent}% packet loss on ${urlPattern}`);

    await this.page.route(urlPattern, async route => {
      if (Math.random() * 100 < lossPercent) {
        await route.abort('connectionfailed');
      } else {
        await route.continue();
      }
    });
  }

  // Simulate DNS failure
  async simulateDNSFailure(urlPattern: string): Promise<void> {
    console.log(`🚫 Simulating DNS failure for ${urlPattern}`);

    await this.page.route(urlPattern, async route => {
      await route.abort('namenotresolved');
    });
  }

  // Reset all network conditions
  async reset(): Promise<void> {
    console.log('🔄 Resetting network conditions...');
    await this.context.setOffline(false);
    await this.page.unrouteAll();
  }

  private formatBytes(bytes: number): string {
    if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(1)} MB`;
    if (bytes >= 1_000) return `${(bytes / 1_000).toFixed(1)} KB`;
    return `${bytes} B`;
  }
}

// ============================================
// 3. Network Chaos Test Scenarios
// ============================================

interface NetworkTestScenario {
  name: string;
  description: string;
  setup: (controller: NetworkChaosController) => Promise<void>;
  expectedBehavior: string;
}

const NETWORK_TEST_SCENARIOS: NetworkTestScenario[] = [
  {
    name: 'Slow Connection Loading',
    description: 'Test page load on 3G connection',
    setup: async (controller) => {
      await controller.applyCondition(NETWORK_PROFILES['3g']);
    },
    expectedBehavior: 'Page loads with loading indicators, no timeout errors',
  },
  {
    name: 'Offline Mode',
    description: 'Test behavior when connection is lost',
    setup: async (controller) => {
      await controller.goOffline();
    },
    expectedBehavior: 'Offline message displayed, cached data shown if available',
  },
  {
    name: 'High Latency API Calls',
    description: 'Test API timeout handling',
    setup: async (controller) => {
      await controller.addLatency('**/api/**', 5000);
    },
    expectedBehavior: 'Loading spinners shown, graceful timeout handling',
  },
  {
    name: 'Intermittent Connection',
    description: 'Test reconnection logic',
    setup: async (controller) => {
      await controller.simulateIntermittent(2000, 10000);
    },
    expectedBehavior: 'Auto-retry on failure, data syncs when reconnected',
  },
  {
    name: 'Packet Loss',
    description: 'Test retry mechanisms',
    setup: async (controller) => {
      await controller.simulatePacketLoss('**/api/**', 30);
    },
    expectedBehavior: 'Automatic retries, eventual success or clear error',
  },
];

// ============================================
// 4. tc (Traffic Control) Commands
// ============================================

const TC_COMMANDS = {
  // Add 100ms latency
  addLatency: 'tc qdisc add dev eth0 root netem delay 100ms',

  // Add latency with jitter
  addLatencyJitter: 'tc qdisc add dev eth0 root netem delay 100ms 20ms',

  // Add packet loss
  addPacketLoss: 'tc qdisc add dev eth0 root netem loss 10%',

  // Limit bandwidth to 1Mbps
  limitBandwidth: 'tc qdisc add dev eth0 root tbf rate 1mbit burst 32kbit latency 400ms',

  // Combine multiple conditions
  combined: 'tc qdisc add dev eth0 root netem delay 100ms loss 5% rate 1mbit',

  // Remove all rules
  reset: 'tc qdisc del dev eth0 root',
};

// ============================================
// 5. Example Usage
// ============================================

function exampleNetworkChaos(): void {
  console.log('='.repeat(50));
  console.log('🌐 NETWORK CHAOS TESTING');
  console.log('='.repeat(50));

  // Network profiles
  console.log('\n1️⃣ Network Profiles:\n');
  Object.entries(NETWORK_PROFILES).slice(0, 5).forEach(([key, profile]) => {
    console.log(`   ${key}: ${profile.latency}ms latency, ${(profile.download / 1_000_000).toFixed(1)} Mbps`);
  });

  // Test scenarios
  console.log('\n2️⃣ Test Scenarios:\n');
  NETWORK_TEST_SCENARIOS.slice(0, 3).forEach(scenario => {
    console.log(`   ${scenario.name}`);
    console.log(`     Expected: ${scenario.expectedBehavior}`);
  });

  // tc commands
  console.log('\n3️⃣ Linux tc Commands:\n');
  console.log(`   Add latency: ${TC_COMMANDS.addLatency}`);
  console.log(`   Packet loss: ${TC_COMMANDS.addPacketLoss}`);
}

// Run example
exampleNetworkChaos();

/**
 * EXERCISE:
 * 1. Test your app on different network profiles
 * 2. Verify offline mode behavior
 * 3. Test API timeout handling with high latency
 * 4. Verify retry logic with packet loss
 * 5. Test reconnection after intermittent failures
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you test offline-first applications?
 * A1: Use context.setOffline(true), verify cached data displays,
 *     test data sync when connection restores.
 *
 * Q2: What's the difference between latency and bandwidth?
 * A2: Latency is delay before data starts (ms).
 *     Bandwidth is data transfer rate (bytes/sec).
 */

/**
 * LEARNING:
 * - Network chaos reveals timeout and retry issues
 * - Test multiple network profiles (4G, 3G, offline)
 * - Playwright CDP enables precise network control
 * - Always test reconnection and data sync
 *
 * ONE LINER:
 * "Network chaos: Test your app like users experience it."
 */

export { NetworkChaosController, NETWORK_PROFILES, NETWORK_TEST_SCENARIOS };
