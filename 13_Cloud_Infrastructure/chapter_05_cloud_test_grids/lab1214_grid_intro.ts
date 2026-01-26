/**
 * Lab 1214: Cloud Test Grids - Introduction
 *
 * CONCEPT:
 * Cloud test grids provide on-demand browser and device infrastructure for
 * running tests at scale. Services like BrowserStack, Sauce Labs, and LambdaTest
 * offer thousands of browser/OS combinations without local infrastructure.
 *
 * BULLET POINTS:
 * - Parallel execution: Run tests across multiple browsers simultaneously
 * - Cross-browser testing: Chrome, Firefox, Safari, Edge on multiple versions
 * - Mobile testing: Real devices and emulators
 * - Video recording: Debug failures with session recordings
 * - Scalability: Scale from 10 to 1000 parallel tests instantly
 *
 * EXAMPLES:
 * - BrowserStack integration with Playwright
 * - Sauce Labs configuration
 * - LambdaTest parallel execution
 */

import { test, expect, chromium, Browser, BrowserContext } from '@playwright/test';

// ============================================
// 1. Cloud Grid Configuration
// ============================================

interface CloudGridConfig {
  provider: 'browserstack' | 'saucelabs' | 'lambdatest';
  username: string;
  accessKey: string;
  build: string;
  project: string;
}

interface BrowserCapability {
  browser: string;
  browserVersion: string;
  os: string;
  osVersion: string;
}

// ============================================
// 2. BrowserStack Integration
// ============================================

class BrowserStackGrid {
  private config: CloudGridConfig;
  private wsEndpoint: string;

  constructor(username: string, accessKey: string) {
    this.config = {
      provider: 'browserstack',
      username,
      accessKey,
      build: process.env.BUILD_NUMBER || 'local',
      project: 'Playwright Tests',
    };
    this.wsEndpoint = `wss://cdp.browserstack.com/playwright?caps=${this.getEncodedCaps()}`;
  }

  private getEncodedCaps(): string {
    const caps = {
      'browserstack.username': this.config.username,
      'browserstack.accessKey': this.config.accessKey,
      'browserstack.local': 'false',
      'client.playwrightVersion': '1.40.0',
    };
    return encodeURIComponent(JSON.stringify(caps));
  }

  async connect(capability: BrowserCapability): Promise<Browser> {
    const capsWithBrowser = {
      browser: capability.browser,
      browser_version: capability.browserVersion,
      os: capability.os,
      os_version: capability.osVersion,
      'browserstack.username': this.config.username,
      'browserstack.accessKey': this.config.accessKey,
      build: this.config.build,
      project: this.config.project,
    };

    const wsEndpoint = `wss://cdp.browserstack.com/playwright?caps=${
      encodeURIComponent(JSON.stringify(capsWithBrowser))
    }`;

    const browser = await chromium.connect(wsEndpoint);
    console.log(`🔗 Connected to BrowserStack: ${capability.browser} ${capability.browserVersion}`);
    return browser;
  }
}

// ============================================
// 3. Sauce Labs Integration
// ============================================

class SauceLabsGrid {
  private config: CloudGridConfig;

  constructor(username: string, accessKey: string) {
    this.config = {
      provider: 'saucelabs',
      username,
      accessKey,
      build: process.env.BUILD_NUMBER || 'local',
      project: 'Playwright Tests',
    };
  }

  getCapabilities(browser: string, version: string, platform: string): object {
    return {
      browserName: browser,
      browserVersion: version,
      platformName: platform,
      'sauce:options': {
        username: this.config.username,
        accessKey: this.config.accessKey,
        build: this.config.build,
        name: this.config.project,
        screenResolution: '1920x1080',
        recordVideo: true,
        recordScreenshots: true,
      },
    };
  }

  getWebDriverUrl(): string {
    return `https://${this.config.username}:${this.config.accessKey}@ondemand.us-west-1.saucelabs.com/wd/hub`;
  }
}

// ============================================
// 4. LambdaTest Integration
// ============================================

class LambdaTestGrid {
  private username: string;
  private accessKey: string;

  constructor(username: string, accessKey: string) {
    this.username = username;
    this.accessKey = accessKey;
  }

  async connect(capability: BrowserCapability): Promise<Browser> {
    const caps = {
      browserName: capability.browser,
      browserVersion: capability.browserVersion,
      'LT:Options': {
        platform: capability.os,
        build: process.env.BUILD_NUMBER || 'Playwright Build',
        name: 'Playwright Test',
        user: this.username,
        accessKey: this.accessKey,
        network: true,
        video: true,
        console: true,
      },
    };

    const wsEndpoint = `wss://cdp.lambdatest.com/playwright?capabilities=${
      encodeURIComponent(JSON.stringify(caps))
    }`;

    const browser = await chromium.connect(wsEndpoint);
    console.log(`🔗 Connected to LambdaTest: ${capability.browser}`);
    return browser;
  }
}

// ============================================
// 5. Parallel Execution Manager
// ============================================

interface TestJob {
  name: string;
  capability: BrowserCapability;
  testFn: (context: BrowserContext) => Promise<void>;
}

class ParallelTestRunner {
  private grid: BrowserStackGrid | LambdaTestGrid;
  private maxParallel: number;

  constructor(grid: BrowserStackGrid | LambdaTestGrid, maxParallel: number = 5) {
    this.grid = grid;
    this.maxParallel = maxParallel;
  }

  async runTests(jobs: TestJob[]): Promise<Map<string, boolean>> {
    const results = new Map<string, boolean>();
    const chunks = this.chunkArray(jobs, this.maxParallel);

    for (const chunk of chunks) {
      const promises = chunk.map(async (job) => {
        try {
          const browser = await this.grid.connect(job.capability);
          const context = await browser.newContext();

          await job.testFn(context);

          await context.close();
          await browser.close();

          results.set(job.name, true);
          console.log(`✅ ${job.name} - PASSED`);
        } catch (error: any) {
          results.set(job.name, false);
          console.log(`❌ ${job.name} - FAILED: ${error.message}`);
        }
      });

      await Promise.all(promises);
    }

    return results;
  }

  private chunkArray<T>(array: T[], size: number): T[][] {
    const chunks: T[][] = [];
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  }
}

// ============================================
// 6. Example Usage
// ============================================

async function runCrosssBrowserTests() {
  const grid = new BrowserStackGrid(
    process.env.BROWSERSTACK_USERNAME || '',
    process.env.BROWSERSTACK_ACCESS_KEY || ''
  );

  const capabilities: BrowserCapability[] = [
    { browser: 'chrome', browserVersion: 'latest', os: 'Windows', osVersion: '11' },
    { browser: 'firefox', browserVersion: 'latest', os: 'Windows', osVersion: '11' },
    { browser: 'safari', browserVersion: 'latest', os: 'OS X', osVersion: 'Sonoma' },
    { browser: 'edge', browserVersion: 'latest', os: 'Windows', osVersion: '11' },
  ];

  const testFn = async (context: BrowserContext) => {
    const page = await context.newPage();
    await page.goto('https://example.com');
    await expect(page).toHaveTitle(/Example/);
  };

  const jobs: TestJob[] = capabilities.map((cap, i) => ({
    name: `Test on ${cap.browser} ${cap.osVersion}`,
    capability: cap,
    testFn,
  }));

  const runner = new ParallelTestRunner(grid, 4);
  const results = await runner.runTests(jobs);

  console.log('\n📊 Results Summary:');
  results.forEach((passed, name) => {
    console.log(`  ${passed ? '✅' : '❌'} ${name}`);
  });
}

/**
 * EXERCISE:
 * 1. Set up BrowserStack or LambdaTest account
 * 2. Run tests on 5 different browser configurations
 * 3. Implement parallel execution across 10 browsers
 * 4. Add video recording for failed tests
 * 5. Integrate with CI/CD pipeline
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: Why use cloud test grids instead of local browsers?
 * A1: Scalability (1000s of parallel tests), cross-browser coverage
 *     (Safari on Mac), no infrastructure maintenance, video recording
 *     for debugging.
 *
 * Q2: How do you optimize cloud grid costs?
 * A2: Run on grids only in CI (not local), use parallel execution
 *     efficiently, test on essential browsers only, use smart
 *     test selection.
 */

/**
 * LEARNING:
 * - Cloud grids provide instant access to any browser/OS
 * - Playwright connects via WebSocket to remote browsers
 * - Parallel execution reduces total test time
 * - Video recordings help debug remote failures
 *
 * ONE LINER:
 * "Cloud grids: Test everywhere without owning everywhere."
 */

export { BrowserStackGrid, SauceLabsGrid, LambdaTestGrid, ParallelTestRunner };
