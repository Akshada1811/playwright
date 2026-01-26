/**
 * Lab 1215: BrowserStack Setup with Playwright
 *
 * CONCEPT:
 * BrowserStack is a cloud testing platform that provides access to real
 * browsers and devices. Playwright integrates with BrowserStack to run
 * tests on browsers you don't have locally.
 *
 * BULLET POINTS:
 * - Real browsers on real devices (not emulators)
 * - Cross-browser testing: Chrome, Firefox, Safari, Edge
 * - Mobile testing: iOS Safari, Android Chrome
 * - Parallel execution for faster test runs
 * - Video recording and debugging tools
 *
 * EXAMPLES:
 * - Run Playwright tests on Safari (without Mac)
 * - Test on older browser versions
 * - Mobile responsive testing
 */

import { test, expect, chromium, Browser, BrowserContext } from '@playwright/test';

// ============================================
// 1. BrowserStack Configuration
// ============================================

/*
BrowserStack Architecture:
┌─────────────────────────────────────────────────────────┐
│ Your Machine                                            │
│ ┌─────────────────┐                                     │
│ │ Playwright Test │                                     │
│ └────────┬────────┘                                     │
│          │ WebSocket (CDP)                              │
└──────────┼──────────────────────────────────────────────┘
           │
           ▼
┌─────────────────────────────────────────────────────────┐
│ BrowserStack Cloud                                      │
│ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐        │
│ │ Chrome  │ │ Firefox │ │ Safari  │ │  Edge   │        │
│ │ Windows │ │  macOS  │ │  macOS  │ │ Windows │        │
│ └─────────┘ └─────────┘ └─────────┘ └─────────┘        │
└─────────────────────────────────────────────────────────┘
*/

interface BrowserStackCapabilities {
  'bstack:options': {
    os?: string;
    osVersion?: string;
    browserVersion?: string;
    projectName?: string;
    buildName?: string;
    sessionName?: string;
    local?: boolean;
    debug?: boolean;
    networkLogs?: boolean;
    consoleLogs?: string;
  };
  browserName: string;
}

interface BrowserStackConfig {
  username: string;
  accessKey: string;
  buildName: string;
  projectName: string;
}

// ============================================
// 2. BrowserStack Connection Helper
// ============================================

class BrowserStackHelper {
  private config: BrowserStackConfig;
  private wsEndpoint: string;

  constructor(config: BrowserStackConfig) {
    this.config = config;
    this.wsEndpoint = `wss://cdp.browserstack.com/playwright?caps=${encodeURIComponent(
      JSON.stringify(this.getDefaultCaps())
    )}`;
  }

  private getDefaultCaps(): BrowserStackCapabilities {
    return {
      browserName: 'chrome',
      'bstack:options': {
        os: 'Windows',
        osVersion: '11',
        browserVersion: 'latest',
        projectName: this.config.projectName,
        buildName: this.config.buildName,
        debug: true,
        networkLogs: true,
        consoleLogs: 'verbose',
      },
    };
  }

  // Connect to BrowserStack
  async connect(capabilities?: Partial<BrowserStackCapabilities>): Promise<Browser> {
    const caps = { ...this.getDefaultCaps(), ...capabilities };

    const wsUrl = `wss://cdp.browserstack.com/playwright?caps=${encodeURIComponent(
      JSON.stringify(caps)
    )}`;

    const browser = await chromium.connect(wsUrl, {
      headers: {
        'browserstack.username': this.config.username,
        'browserstack.accessKey': this.config.accessKey,
      },
    });

    return browser;
  }

  // Get capabilities for different browsers
  getCaps(browser: 'chrome' | 'firefox' | 'safari' | 'edge', os: string, osVersion: string): BrowserStackCapabilities {
    return {
      browserName: browser,
      'bstack:options': {
        os,
        osVersion,
        browserVersion: 'latest',
        projectName: this.config.projectName,
        buildName: this.config.buildName,
        debug: true,
      },
    };
  }

  // Mark test status on BrowserStack
  async markTestStatus(
    page: any,
    status: 'passed' | 'failed',
    reason?: string
  ): Promise<void> {
    await page.evaluate(
      ({ status, reason }: { status: string; reason?: string }) => {
        (window as any).browserstack_executor = (window as any).browserstack_executor || {};
        return (window as any).browserstack_executor({
          action: 'setSessionStatus',
          arguments: { status, reason },
        });
      },
      { status, reason }
    );
  }
}

// ============================================
// 3. Browser/OS Combinations
// ============================================

const BROWSER_CONFIGS = {
  // Windows browsers
  chromeWindows: {
    browserName: 'chrome',
    'bstack:options': { os: 'Windows', osVersion: '11' },
  },
  firefoxWindows: {
    browserName: 'firefox',
    'bstack:options': { os: 'Windows', osVersion: '11' },
  },
  edgeWindows: {
    browserName: 'edge',
    'bstack:options': { os: 'Windows', osVersion: '11' },
  },

  // macOS browsers
  chromeMac: {
    browserName: 'chrome',
    'bstack:options': { os: 'OS X', osVersion: 'Sonoma' },
  },
  safariMac: {
    browserName: 'safari',
    'bstack:options': { os: 'OS X', osVersion: 'Sonoma' },
  },
  firefoxMac: {
    browserName: 'firefox',
    'bstack:options': { os: 'OS X', osVersion: 'Sonoma' },
  },

  // Mobile browsers
  iphoneSafari: {
    browserName: 'safari',
    'bstack:options': {
      deviceName: 'iPhone 15',
      osVersion: '17',
    },
  },
  androidChrome: {
    browserName: 'chrome',
    'bstack:options': {
      deviceName: 'Samsung Galaxy S23',
      osVersion: '13.0',
    },
  },
};

// ============================================
// 4. Playwright Config for BrowserStack
// ============================================

const browserStackPlaywrightConfig = `
// playwright.config.ts for BrowserStack
import { defineConfig, devices } from '@playwright/test';

const bsOptions = {
  'bstack:options': {
    projectName: 'My Project',
    buildName: process.env.BUILD_NAME || 'Local Build',
  },
};

export default defineConfig({
  testDir: './tests',
  timeout: 60000,

  projects: [
    // Local browsers
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },

    // BrowserStack browsers
    {
      name: 'bs-chrome-win',
      use: {
        connectOptions: {
          wsEndpoint: \`wss://cdp.browserstack.com/playwright?caps=\${encodeURIComponent(JSON.stringify({
            browserName: 'chrome',
            ...bsOptions,
            'bstack:options': { ...bsOptions['bstack:options'], os: 'Windows', osVersion: '11' },
          }))}\`,
          headers: {
            'browserstack.username': process.env.BROWSERSTACK_USERNAME!,
            'browserstack.accessKey': process.env.BROWSERSTACK_ACCESS_KEY!,
          },
        },
      },
    },
    {
      name: 'bs-safari-mac',
      use: {
        connectOptions: {
          wsEndpoint: \`wss://cdp.browserstack.com/playwright?caps=\${encodeURIComponent(JSON.stringify({
            browserName: 'safari',
            ...bsOptions,
            'bstack:options': { ...bsOptions['bstack:options'], os: 'OS X', osVersion: 'Sonoma' },
          }))}\`,
          headers: {
            'browserstack.username': process.env.BROWSERSTACK_USERNAME!,
            'browserstack.accessKey': process.env.BROWSERSTACK_ACCESS_KEY!,
          },
        },
      },
    },
  ],
});
`;

// ============================================
// 5. Example Tests with BrowserStack
// ============================================

test.describe('BrowserStack Cross-Browser Tests', () => {
  let bsHelper: BrowserStackHelper;

  test.beforeAll(() => {
    bsHelper = new BrowserStackHelper({
      username: process.env.BROWSERSTACK_USERNAME || '',
      accessKey: process.env.BROWSERSTACK_ACCESS_KEY || '',
      projectName: 'Playwright Demo',
      buildName: `Build ${Date.now()}`,
    });
  });

  test('should work on Chrome Windows', async () => {
    const browser = await bsHelper.connect(BROWSER_CONFIGS.chromeWindows as any);
    const context = await browser.newContext();
    const page = await context.newPage();

    try {
      await page.goto('https://example.com');
      await expect(page).toHaveTitle(/Example/);
      await bsHelper.markTestStatus(page, 'passed');
    } catch (error) {
      await bsHelper.markTestStatus(page, 'failed', String(error));
      throw error;
    } finally {
      await browser.close();
    }
  });

  test('should work on Safari macOS', async () => {
    const browser = await bsHelper.connect(BROWSER_CONFIGS.safariMac as any);
    const context = await browser.newContext();
    const page = await context.newPage();

    try {
      await page.goto('https://example.com');
      await expect(page.locator('h1')).toBeVisible();
      await bsHelper.markTestStatus(page, 'passed');
    } catch (error) {
      await bsHelper.markTestStatus(page, 'failed', String(error));
      throw error;
    } finally {
      await browser.close();
    }
  });
});

/**
 * EXERCISE:
 * 1. Set up BrowserStack account and get credentials
 * 2. Configure Playwright to use BrowserStack
 * 3. Run tests on multiple browser/OS combinations
 * 4. Use BrowserStack Local for testing localhost
 * 5. Integrate with CI/CD pipeline
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you test localhost on BrowserStack?
 * A1: Use BrowserStack Local binary. It creates a secure tunnel
 *     between your machine and BrowserStack. Set local: true
 *     in capabilities.
 *
 * Q2: How do you run tests in parallel on BrowserStack?
 * A2: Configure multiple projects in playwright.config.ts and
 *     run with --workers flag. BrowserStack handles parallel
 *     sessions based on your plan.
 */

/**
 * LEARNING:
 * - BrowserStack provides real browsers in the cloud
 * - Connect via WebSocket using CDP protocol
 * - Mark test status for better reporting
 * - Use BrowserStack Local for localhost testing
 *
 * ONE LINER:
 * "BrowserStack: Test on every browser without owning every device."
 */

export { BrowserStackHelper, BROWSER_CONFIGS, browserStackPlaywrightConfig };
