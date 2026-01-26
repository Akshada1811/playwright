/**
 * Lab 1217: LambdaTest Setup with Playwright
 *
 * CONCEPT:
 * LambdaTest is a cloud testing platform with native Playwright support.
 * It offers 3000+ browser/OS combinations, real devices, and features
 * like geolocation testing and network throttling.
 *
 * BULLET POINTS:
 * - LambdaTest capabilities
 * - Playwright CDP integration
 * - LambdaTest Tunnel
 * - Smart UI testing
 * - HyperExecute for speed
 *
 * EXAMPLES:
 * - Cross-browser testing
 * - Geolocation testing
 * - Network simulation
 */

import { chromium, Browser } from '@playwright/test';

// ============================================
// 1. LambdaTest Configuration
// ============================================

interface LambdaTestConfig {
  username: string;
  accessKey: string;
  buildName: string;
  projectName: string;
}

interface LTCapabilities {
  browserName: string;
  browserVersion: string;
  'LT:Options': {
    platform: string;
    build: string;
    name: string;
    user: string;
    accessKey: string;
    network?: boolean;
    video?: boolean;
    console?: boolean;
    tunnel?: boolean;
    tunnelName?: string;
    geoLocation?: string;
  };
}

// ============================================
// 2. LambdaTest Helper
// ============================================

class LambdaTestHelper {
  private config: LambdaTestConfig;

  constructor(config: LambdaTestConfig) {
    this.config = config;
  }

  // Get CDP endpoint
  getCdpEndpoint(): string {
    return 'wss://cdp.lambdatest.com/playwright';
  }

  // Build capabilities
  buildCapabilities(
    browser: string,
    version: string,
    platform: string,
    testName: string,
    options?: { geoLocation?: string; tunnel?: boolean }
  ): LTCapabilities {
    return {
      browserName: browser,
      browserVersion: version,
      'LT:Options': {
        platform,
        build: this.config.buildName,
        name: testName,
        user: this.config.username,
        accessKey: this.config.accessKey,
        network: true,
        video: true,
        console: true,
        tunnel: options?.tunnel,
        geoLocation: options?.geoLocation,
      },
    };
  }

  // Connect to LambdaTest
  async connect(capabilities: LTCapabilities): Promise<Browser> {
    const wsEndpoint = `${this.getCdpEndpoint()}?capabilities=${encodeURIComponent(
      JSON.stringify(capabilities)
    )}`;

    const browser = await chromium.connect(wsEndpoint);
    console.log(`🔗 Connected to LambdaTest: ${capabilities.browserName}`);
    return browser;
  }

  // Update test status via API
  async updateTestStatus(
    sessionId: string,
    status: 'passed' | 'failed',
    remark?: string
  ): Promise<void> {
    const url = `https://api.lambdatest.com/automation/api/v1/sessions/${sessionId}`;

    await fetch(url, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${Buffer.from(
          `${this.config.username}:${this.config.accessKey}`
        ).toString('base64')}`,
      },
      body: JSON.stringify({ status_ind: status, remark }),
    });
  }
}

// ============================================
// 3. Browser Configurations
// ============================================

const LT_BROWSERS = {
  chromeWindows: {
    browserName: 'Chrome',
    browserVersion: 'latest',
    platform: 'Windows 11',
  },
  firefoxWindows: {
    browserName: 'Firefox',
    browserVersion: 'latest',
    platform: 'Windows 11',
  },
  safariMac: {
    browserName: 'Safari',
    browserVersion: 'latest',
    platform: 'MacOS Sonoma',
  },
  edgeWindows: {
    browserName: 'MicrosoftEdge',
    browserVersion: 'latest',
    platform: 'Windows 11',
  },
};

// ============================================
// 4. Geolocation Testing
// ============================================

const GEO_LOCATIONS = {
  US: 'US',
  UK: 'GB',
  Germany: 'DE',
  Japan: 'JP',
  Australia: 'AU',
  India: 'IN',
  Brazil: 'BR',
};

// ============================================
// 5. Playwright Config for LambdaTest
// ============================================

const LT_PLAYWRIGHT_CONFIG = `
// playwright.config.ts for LambdaTest
import { defineConfig } from '@playwright/test';

const ltOptions = {
  user: process.env.LT_USERNAME,
  accessKey: process.env.LT_ACCESS_KEY,
  build: process.env.BUILD_NUMBER || 'local',
  network: true,
  video: true,
  console: true,
};

export default defineConfig({
  testDir: './tests',
  timeout: 60000,

  projects: [
    {
      name: 'lt-chrome',
      use: {
        connectOptions: {
          wsEndpoint: \`wss://cdp.lambdatest.com/playwright?capabilities=\${
            encodeURIComponent(JSON.stringify({
              browserName: 'Chrome',
              browserVersion: 'latest',
              'LT:Options': { ...ltOptions, platform: 'Windows 11' },
            }))
          }\`,
        },
      },
    },
    {
      name: 'lt-safari',
      use: {
        connectOptions: {
          wsEndpoint: \`wss://cdp.lambdatest.com/playwright?capabilities=\${
            encodeURIComponent(JSON.stringify({
              browserName: 'Safari',
              browserVersion: 'latest',
              'LT:Options': { ...ltOptions, platform: 'MacOS Sonoma' },
            }))
          }\`,
        },
      },
    },
  ],
});
`;

// ============================================
// 6. Example Usage
// ============================================

async function exampleLambdaTest(): Promise<void> {
  console.log('='.repeat(50));
  console.log('🧪 LAMBDATEST SETUP');
  console.log('='.repeat(50));

  // Configuration
  console.log('\n1️⃣ Configuration:\n');
  console.log('   LT_USERNAME=your_username');
  console.log('   LT_ACCESS_KEY=your_access_key');

  // Browsers
  console.log('\n2️⃣ Available Browsers:\n');
  Object.entries(LT_BROWSERS).forEach(([name, config]) => {
    console.log(`   ${name}: ${config.browserName} on ${config.platform}`);
  });

  // Geolocation
  console.log('\n3️⃣ Geolocation Testing:\n');
  Object.entries(GEO_LOCATIONS).slice(0, 4).forEach(([name, code]) => {
    console.log(`   ${name}: geoLocation: "${code}"`);
  });

  // Features
  console.log('\n4️⃣ Features:\n');
  console.log('   • Video recording');
  console.log('   • Network logs');
  console.log('   • Console logs');
  console.log('   • Geolocation testing');
  console.log('   • HyperExecute (fast)');
}

// Run example
exampleLambdaTest();

/**
 * EXERCISE:
 * 1. Create LambdaTest account
 * 2. Configure credentials
 * 3. Run tests on multiple browsers
 * 4. Test with different geolocations
 * 5. Set up LambdaTest Tunnel
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What is HyperExecute?
 * A1: LambdaTest's fast test execution platform.
 *     Runs tests up to 70% faster using smart
 *     test orchestration and caching.
 *
 * Q2: How do you test geolocation-specific content?
 * A2: Set geoLocation in LT:Options to a country code.
 *     The browser will appear to be from that location.
 */

/**
 * LEARNING:
 * - LambdaTest has native Playwright support
 * - Use LT:Options for configuration
 * - Geolocation testing is built-in
 * - HyperExecute speeds up test execution
 *
 * ONE LINER:
 * "LambdaTest: Fast, scalable cloud testing."
 */

export { LambdaTestHelper, LT_BROWSERS, GEO_LOCATIONS };
