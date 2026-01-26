/**
 * Lab 1219: Device Farms for Mobile Testing
 *
 * CONCEPT:
 * Device farms provide access to real mobile devices for testing.
 * Services like AWS Device Farm, BrowserStack, and Sauce Labs offer
 * real iOS and Android devices in the cloud.
 *
 * BULLET POINTS:
 * - Real devices vs emulators
 * - AWS Device Farm
 * - BrowserStack App Live
 * - Mobile web testing with Playwright
 * - Device selection strategies
 *
 * EXAMPLES:
 * - Test on real iPhone 15
 * - Test on Samsung Galaxy S23
 * - Mobile responsive testing
 */

// ============================================
// 1. Device Configuration
// ============================================

interface MobileDevice {
  name: string;
  platform: 'iOS' | 'Android';
  osVersion: string;
  screenSize: string;
  realDevice: boolean;
}

const POPULAR_DEVICES: MobileDevice[] = [
  // iOS Devices
  { name: 'iPhone 15 Pro', platform: 'iOS', osVersion: '17', screenSize: '393x852', realDevice: true },
  { name: 'iPhone 14', platform: 'iOS', osVersion: '16', screenSize: '390x844', realDevice: true },
  { name: 'iPhone SE', platform: 'iOS', osVersion: '17', screenSize: '375x667', realDevice: true },
  { name: 'iPad Pro 12.9', platform: 'iOS', osVersion: '17', screenSize: '1024x1366', realDevice: true },

  // Android Devices
  { name: 'Samsung Galaxy S23', platform: 'Android', osVersion: '13', screenSize: '360x780', realDevice: true },
  { name: 'Google Pixel 8', platform: 'Android', osVersion: '14', screenSize: '412x915', realDevice: true },
  { name: 'Samsung Galaxy Tab S9', platform: 'Android', osVersion: '13', screenSize: '800x1280', realDevice: true },
];

// ============================================
// 2. Device Farm Manager
// ============================================

class DeviceFarmManager {
  private provider: 'browserstack' | 'saucelabs' | 'aws';
  private credentials: { username: string; accessKey: string };

  constructor(
    provider: 'browserstack' | 'saucelabs' | 'aws',
    username: string,
    accessKey: string
  ) {
    this.provider = provider;
    this.credentials = { username, accessKey };
  }

  // Get BrowserStack mobile capabilities
  getBrowserStackMobileCaps(device: MobileDevice): object {
    return {
      'bstack:options': {
        deviceName: device.name,
        osVersion: device.osVersion,
        realMobile: device.realDevice,
        projectName: 'Mobile Tests',
        buildName: `Build-${Date.now()}`,
      },
      browserName: device.platform === 'iOS' ? 'safari' : 'chrome',
    };
  }

  // Get Sauce Labs mobile capabilities
  getSauceLabsMobileCaps(device: MobileDevice): object {
    return {
      platformName: device.platform,
      'appium:deviceName': device.name,
      'appium:platformVersion': device.osVersion,
      browserName: device.platform === 'iOS' ? 'Safari' : 'Chrome',
      'sauce:options': {
        username: this.credentials.username,
        accessKey: this.credentials.accessKey,
        appiumVersion: '2.0',
      },
    };
  }

  // Get device selection for coverage
  getDeviceMatrix(): MobileDevice[] {
    return [
      // Latest iOS
      POPULAR_DEVICES.find(d => d.name === 'iPhone 15 Pro')!,
      // Older iOS
      POPULAR_DEVICES.find(d => d.name === 'iPhone SE')!,
      // Latest Android
      POPULAR_DEVICES.find(d => d.name === 'Samsung Galaxy S23')!,
      // Tablet
      POPULAR_DEVICES.find(d => d.name === 'iPad Pro 12.9')!,
    ];
  }
}

// ============================================
// 3. Playwright Mobile Emulation
// ============================================

const PLAYWRIGHT_MOBILE_CONFIG = `
// playwright.config.ts for mobile testing
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  projects: [
    // Playwright built-in mobile emulation
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'] },
    },
    {
      name: 'Mobile Safari',
      use: { ...devices['iPhone 12'] },
    },

    // BrowserStack real devices
    {
      name: 'bs-iphone-15',
      use: {
        connectOptions: {
          wsEndpoint: \`wss://cdp.browserstack.com/playwright?caps=\${
            encodeURIComponent(JSON.stringify({
              'bstack:options': {
                deviceName: 'iPhone 15',
                osVersion: '17',
                realMobile: true,
              },
              browserName: 'safari',
            }))
          }\`,
        },
      },
    },
  ],
});
`;

// ============================================
// 4. Device Selection Strategy
// ============================================

const DEVICE_STRATEGY = {
  minimum: [
    'iPhone (latest iOS)',
    'Android phone (latest)',
  ],
  recommended: [
    'iPhone 15 (iOS 17)',
    'iPhone SE (small screen)',
    'Samsung Galaxy S23 (Android 13)',
    'iPad Pro (tablet)',
  ],
  comprehensive: [
    'iPhone 15 Pro (iOS 17)',
    'iPhone 14 (iOS 16)',
    'iPhone SE (small screen)',
    'iPad Pro 12.9 (tablet)',
    'Samsung Galaxy S23 (Android 13)',
    'Google Pixel 8 (Android 14)',
    'Samsung Galaxy Tab S9 (Android tablet)',
  ],
};

// ============================================
// 5. Example Usage
// ============================================

function exampleDeviceFarms(): void {
  console.log('='.repeat(50));
  console.log('📱 DEVICE FARMS FOR MOBILE TESTING');
  console.log('='.repeat(50));

  // Popular devices
  console.log('\n1️⃣ Popular Devices:\n');
  POPULAR_DEVICES.slice(0, 4).forEach(device => {
    console.log(`   ${device.name} (${device.platform} ${device.osVersion})`);
  });

  // Device strategy
  console.log('\n2️⃣ Device Selection Strategy:\n');
  console.log('   Minimum (2 devices):');
  DEVICE_STRATEGY.minimum.forEach(d => console.log(`     • ${d}`));
  console.log('   Recommended (4 devices):');
  DEVICE_STRATEGY.recommended.slice(0, 2).forEach(d => console.log(`     • ${d}`));

  // Real vs emulator
  console.log('\n3️⃣ Real Devices vs Emulators:\n');
  console.log('   Real: Accurate, slower, more expensive');
  console.log('   Emulator: Fast, free, less accurate');

  // Manager example
  console.log('\n4️⃣ Device Farm Manager:\n');
  const manager = new DeviceFarmManager('browserstack', 'user', 'key');
  const matrix = manager.getDeviceMatrix();
  console.log(`   Coverage matrix: ${matrix.length} devices`);
}

// Run example
exampleDeviceFarms();

/**
 * EXERCISE:
 * 1. Set up device farm account
 * 2. Run tests on real iPhone
 * 3. Run tests on real Android
 * 4. Compare real vs emulator results
 * 5. Create device coverage matrix
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: When should you use real devices vs emulators?
 * A1: Real devices: Final validation, performance testing,
 *     hardware-specific features. Emulators: Development,
 *     quick feedback, cost savings.
 *
 * Q2: How do you select devices for testing?
 * A2: Consider: market share, your user analytics,
 *     screen sizes, OS versions. Cover latest + one
 *     older version for each platform.
 */

/**
 * LEARNING:
 * - Device farms provide real mobile devices
 * - Use device matrix for coverage
 * - Balance real devices and emulators
 * - Consider market share for device selection
 *
 * ONE LINER:
 * "Device farms: Test on every phone without owning every phone."
 */

export { DeviceFarmManager, POPULAR_DEVICES, DEVICE_STRATEGY };
