/**
 * Lab 1216: Sauce Labs Setup with Playwright
 *
 * CONCEPT:
 * Sauce Labs is a cloud testing platform providing real browsers, devices,
 * and emulators. It offers extensive debugging tools, video recording,
 * and integrates with CI/CD pipelines.
 *
 * BULLET POINTS:
 * - Sauce Labs capabilities
 * - Playwright integration
 * - Sauce Connect for localhost
 * - Test reporting
 * - Parallel execution
 *
 * EXAMPLES:
 * - Cross-browser testing
 * - Mobile web testing
 * - CI/CD integration
 */

import { chromium, Browser, BrowserContext } from '@playwright/test';

// ============================================
// 1. Sauce Labs Configuration
// ============================================

interface SauceLabsConfig {
  username: string;
  accessKey: string;
  region: 'us-west-1' | 'eu-central-1';
  tunnelName?: string;
}

interface SauceCapabilities {
  browserName: string;
  browserVersion: string;
  platformName: string;
  'sauce:options': {
    username: string;
    accessKey: string;
    name: string;
    build: string;
    screenResolution?: string;
    recordVideo?: boolean;
    recordScreenshots?: boolean;
    tunnelName?: string;
  };
}

// ============================================
// 2. Sauce Labs Helper
// ============================================

class SauceLabsHelper {
  private config: SauceLabsConfig;

  constructor(config: SauceLabsConfig) {
    this.config = config;
  }

  // Get WebDriver URL
  getWebDriverUrl(): string {
    return `https://ondemand.${this.config.region}.saucelabs.com/wd/hub`;
  }

  // Get CDP endpoint for Playwright
  getCdpEndpoint(): string {
    return `wss://cdp.${this.config.region}.saucelabs.com/playwright`;
  }

  // Build capabilities
  buildCapabilities(
    browser: string,
    version: string,
    platform: string,
    testName: string
  ): SauceCapabilities {
    return {
      browserName: browser,
      browserVersion: version,
      platformName: platform,
      'sauce:options': {
        username: this.config.username,
        accessKey: this.config.accessKey,
        name: testName,
        build: process.env.BUILD_NUMBER || `Local-${Date.now()}`,
        screenResolution: '1920x1080',
        recordVideo: true,
        recordScreenshots: true,
        tunnelName: this.config.tunnelName,
      },
    };
  }

  // Connect to Sauce Labs
  async connect(capabilities: SauceCapabilities): Promise<Browser> {
    const wsEndpoint = `${this.getCdpEndpoint()}?capabilities=${encodeURIComponent(
      JSON.stringify(capabilities)
    )}`;

    const browser = await chromium.connect(wsEndpoint);
    console.log(`🔗 Connected to Sauce Labs: ${capabilities.browserName}`);
    return browser;
  }

  // Update test status
  async updateTestStatus(
    sessionId: string,
    passed: boolean,
    error?: string
  ): Promise<void> {
    const url = `https://api.${this.config.region}.saucelabs.com/rest/v1/${this.config.username}/jobs/${sessionId}`;

    await fetch(url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${Buffer.from(
          `${this.config.username}:${this.config.accessKey}`
        ).toString('base64')}`,
      },
      body: JSON.stringify({
        passed,
        'custom-data': { error },
      }),
    });
  }
}

// ============================================
// 3. Browser Configurations
// ============================================

const SAUCE_BROWSERS = {
  chromeWindows: {
    browserName: 'chrome',
    browserVersion: 'latest',
    platformName: 'Windows 11',
  },
  firefoxWindows: {
    browserName: 'firefox',
    browserVersion: 'latest',
    platformName: 'Windows 11',
  },
  safariMac: {
    browserName: 'safari',
    browserVersion: 'latest',
    platformName: 'macOS 14',
  },
  edgeWindows: {
    browserName: 'MicrosoftEdge',
    browserVersion: 'latest',
    platformName: 'Windows 11',
  },
};

// ============================================
// 4. Playwright Config for Sauce Labs
// ============================================

const SAUCE_PLAYWRIGHT_CONFIG = `
// playwright.config.ts for Sauce Labs
import { defineConfig } from '@playwright/test';

const sauceOptions = {
  username: process.env.SAUCE_USERNAME,
  accessKey: process.env.SAUCE_ACCESS_KEY,
  build: process.env.BUILD_NUMBER || 'local',
};

export default defineConfig({
  testDir: './tests',
  timeout: 60000,

  projects: [
    {
      name: 'sauce-chrome',
      use: {
        connectOptions: {
          wsEndpoint: \`wss://cdp.us-west-1.saucelabs.com/playwright?capabilities=\${
            encodeURIComponent(JSON.stringify({
              browserName: 'chrome',
              browserVersion: 'latest',
              platformName: 'Windows 11',
              'sauce:options': sauceOptions,
            }))
          }\`,
        },
      },
    },
    {
      name: 'sauce-safari',
      use: {
        connectOptions: {
          wsEndpoint: \`wss://cdp.us-west-1.saucelabs.com/playwright?capabilities=\${
            encodeURIComponent(JSON.stringify({
              browserName: 'safari',
              browserVersion: 'latest',
              platformName: 'macOS 14',
              'sauce:options': sauceOptions,
            }))
          }\`,
        },
      },
    },
  ],
});
`;

// ============================================
// 5. Example Usage
// ============================================

async function exampleSauceLabs(): Promise<void> {
  console.log('='.repeat(50));
  console.log('🧪 SAUCE LABS SETUP');
  console.log('='.repeat(50));

  // Configuration
  console.log('\n1️⃣ Configuration:\n');
  console.log('   SAUCE_USERNAME=your_username');
  console.log('   SAUCE_ACCESS_KEY=your_access_key');

  // Regions
  console.log('\n2️⃣ Data Centers:\n');
  console.log('   US: us-west-1.saucelabs.com');
  console.log('   EU: eu-central-1.saucelabs.com');

  // Browsers
  console.log('\n3️⃣ Available Browsers:\n');
  Object.entries(SAUCE_BROWSERS).forEach(([name, config]) => {
    console.log(`   ${name}: ${config.browserName} on ${config.platformName}`);
  });

  // Features
  console.log('\n4️⃣ Features:\n');
  console.log('   • Video recording');
  console.log('   • Screenshots');
  console.log('   • Network logs');
  console.log('   • Sauce Connect tunnel');
}

// Run example
exampleSauceLabs();

/**
 * EXERCISE:
 * 1. Create Sauce Labs account
 * 2. Configure credentials
 * 3. Run tests on multiple browsers
 * 4. Set up Sauce Connect for localhost
 * 5. Integrate with CI/CD
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you test localhost on Sauce Labs?
 * A1: Use Sauce Connect tunnel. Download the binary,
 *     run it with your credentials, and set tunnelName
 *     in capabilities.
 *
 * Q2: How do you view test results?
 * A2: Go to app.saucelabs.com, find your test by build
 *     name, view video, screenshots, and logs.
 */

/**
 * LEARNING:
 * - Sauce Labs provides real browsers in the cloud
 * - Use sauce:options for configuration
 * - Sauce Connect enables localhost testing
 * - Video and screenshots help debug failures
 *
 * ONE LINER:
 * "Sauce Labs: Real browsers, real devices, real results."
 */

export { SauceLabsHelper, SAUCE_BROWSERS, SAUCE_PLAYWRIGHT_CONFIG };
