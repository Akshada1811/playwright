/**
 * Lab 1122: Mobile PWA Testing with Playwright
 *
 * CONCEPT:
 * PWAs must work well on mobile devices. Test responsive design, touch
 * interactions, device emulation, and mobile-specific features using
 * Playwright's device emulation capabilities.
 *
 * BULLET POINTS:
 * - Device emulation
 * - Touch interactions
 * - Viewport testing
 * - Network conditions
 * - Mobile gestures
 *
 * EXAMPLES:
 * - Device profiles
 * - Touch simulation
 * - Responsive tests
 */

// ============================================
// 1. Mobile Device Profiles
// ============================================

interface DeviceProfile {
  name: string;
  viewport: { width: number; height: number };
  deviceScaleFactor: number;
  isMobile: boolean;
  hasTouch: boolean;
  userAgent: string;
}

const DEVICE_PROFILES: Record<string, DeviceProfile> = {
  'iPhone 14': {
    name: 'iPhone 14',
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15',
  },
  'iPhone 14 Pro Max': {
    name: 'iPhone 14 Pro Max',
    viewport: { width: 430, height: 932 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15',
  },
  'Pixel 7': {
    name: 'Pixel 7',
    viewport: { width: 412, height: 915 },
    deviceScaleFactor: 2.625,
    isMobile: true,
    hasTouch: true,
    userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36',
  },
  'iPad Pro': {
    name: 'iPad Pro',
    viewport: { width: 1024, height: 1366 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    userAgent: 'Mozilla/5.0 (iPad; CPU OS 16_0 like Mac OS X) AppleWebKit/605.1.15',
  },
  'Galaxy S21': {
    name: 'Galaxy S21',
    viewport: { width: 360, height: 800 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    userAgent: 'Mozilla/5.0 (Linux; Android 12; SM-G991B) AppleWebKit/537.36',
  },
};

// ============================================
// 2. Playwright Mobile Tests
// ============================================

const PLAYWRIGHT_MOBILE_TESTS = `
import { test, expect, devices } from '@playwright/test';

// Use built-in device profiles
test.use({ ...devices['iPhone 14'] });

test.describe('Mobile PWA Testing', () => {
  test('should display mobile layout', async ({ page }) => {
    await page.goto('https://example-pwa.com');

    // Check mobile navigation is visible
    await expect(page.locator('[data-testid="mobile-nav"]')).toBeVisible();

    // Desktop nav should be hidden
    await expect(page.locator('[data-testid="desktop-nav"]')).toBeHidden();
  });

  test('should handle touch interactions', async ({ page }) => {
    await page.goto('https://example-pwa.com');

    // Tap on element
    await page.tap('[data-testid="menu-button"]');

    // Verify menu opened
    await expect(page.locator('[data-testid="mobile-menu"]')).toBeVisible();
  });

  test('should support swipe gestures', async ({ page }) => {
    await page.goto('https://example-pwa.com/gallery');

    // Get element bounds
    const carousel = page.locator('[data-testid="carousel"]');
    const box = await carousel.boundingBox();

    if (box) {
      // Swipe left
      await page.mouse.move(box.x + box.width - 10, box.y + box.height / 2);
      await page.mouse.down();
      await page.mouse.move(box.x + 10, box.y + box.height / 2, { steps: 10 });
      await page.mouse.up();
    }

    // Verify slide changed
    await expect(page.locator('[data-testid="slide-2"]')).toBeVisible();
  });

  test('should handle orientation change', async ({ page }) => {
    await page.goto('https://example-pwa.com');

    // Portrait
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator('[data-testid="portrait-layout"]')).toBeVisible();

    // Landscape
    await page.setViewportSize({ width: 844, height: 390 });
    await expect(page.locator('[data-testid="landscape-layout"]')).toBeVisible();
  });
});
`;

// ============================================
// 3. Touch Gesture Simulator
// ============================================

interface TouchPoint {
  x: number;
  y: number;
}

class TouchGestureSimulator {
  private page: { mouse: { move: Function; down: Function; up: Function } };

  constructor(page: { mouse: { move: Function; down: Function; up: Function } }) {
    this.page = page;
  }

  // Simulate tap
  async tap(x: number, y: number): Promise<void> {
    await this.page.mouse.move(x, y);
    await this.page.mouse.down();
    await this.page.mouse.up();
  }

  // Simulate double tap
  async doubleTap(x: number, y: number): Promise<void> {
    await this.tap(x, y);
    await this.tap(x, y);
  }

  // Simulate long press
  async longPress(x: number, y: number, duration: number = 500): Promise<void> {
    await this.page.mouse.move(x, y);
    await this.page.mouse.down();
    await new Promise(resolve => setTimeout(resolve, duration));
    await this.page.mouse.up();
  }

  // Simulate swipe
  async swipe(start: TouchPoint, end: TouchPoint, steps: number = 10): Promise<void> {
    await this.page.mouse.move(start.x, start.y);
    await this.page.mouse.down();
    await this.page.mouse.move(end.x, end.y, { steps });
    await this.page.mouse.up();
  }

  // Simulate pinch (zoom out)
  async pinch(center: TouchPoint, startDistance: number, endDistance: number): Promise<void> {
    // Note: True multi-touch requires CDP or native drivers
    console.log(`Pinch at (${center.x}, ${center.y}): ${startDistance} -> ${endDistance}`);
  }

  // Simulate spread (zoom in)
  async spread(center: TouchPoint, startDistance: number, endDistance: number): Promise<void> {
    // Note: True multi-touch requires CDP or native drivers
    console.log(`Spread at (${center.x}, ${center.y}): ${startDistance} -> ${endDistance}`);
  }
}

// ============================================
// 4. Responsive Breakpoints
// ============================================

interface Breakpoint {
  name: string;
  minWidth: number;
  maxWidth: number;
}

const BREAKPOINTS: Breakpoint[] = [
  { name: 'xs', minWidth: 0, maxWidth: 575 },
  { name: 'sm', minWidth: 576, maxWidth: 767 },
  { name: 'md', minWidth: 768, maxWidth: 991 },
  { name: 'lg', minWidth: 992, maxWidth: 1199 },
  { name: 'xl', minWidth: 1200, maxWidth: 1399 },
  { name: 'xxl', minWidth: 1400, maxWidth: Infinity },
];

function getBreakpoint(width: number): string {
  const bp = BREAKPOINTS.find(b => width >= b.minWidth && width <= b.maxWidth);
  return bp?.name || 'unknown';
}

// ============================================
// 5. Network Condition Presets
// ============================================

interface NetworkCondition {
  name: string;
  downloadThroughput: number; // bytes per second
  uploadThroughput: number;
  latency: number; // ms
}

const NETWORK_CONDITIONS: NetworkCondition[] = [
  { name: 'Fast 3G', downloadThroughput: 1.5 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8, latency: 40 },
  { name: 'Slow 3G', downloadThroughput: 500 * 1024 / 8, uploadThroughput: 500 * 1024 / 8, latency: 400 },
  { name: '4G', downloadThroughput: 4 * 1024 * 1024 / 8, uploadThroughput: 3 * 1024 * 1024 / 8, latency: 20 },
  { name: 'Offline', downloadThroughput: 0, uploadThroughput: 0, latency: 0 },
];

// ============================================
// 6. Example Usage
// ============================================

function exampleMobileTesting(): void {
  console.log('='.repeat(60));
  console.log('📱 MOBILE PWA TESTING');
  console.log('='.repeat(60));

  // 1. Device profiles
  console.log('\n1️⃣ Device Profiles:\n');
  Object.values(DEVICE_PROFILES).forEach(d => {
    console.log(`   ${d.name}: ${d.viewport.width}x${d.viewport.height}`);
  });

  // 2. Touch gestures
  console.log('\n2️⃣ Touch Gestures:\n');
  const gestures = ['tap', 'doubleTap', 'longPress', 'swipe', 'pinch', 'spread'];
  gestures.forEach(g => console.log(`   - ${g}`));

  // 3. Breakpoints
  console.log('\n3️⃣ Responsive Breakpoints:\n');
  BREAKPOINTS.forEach(b => {
    const max = b.maxWidth === Infinity ? '∞' : b.maxWidth;
    console.log(`   ${b.name}: ${b.minWidth}px - ${max}px`);
  });

  // 4. Network conditions
  console.log('\n4️⃣ Network Conditions:\n');
  NETWORK_CONDITIONS.forEach(n => {
    console.log(`   ${n.name}: ${n.latency}ms latency`);
  });

  // 5. Testing checklist
  console.log('\n5️⃣ Mobile Testing Checklist:\n');
  const checklist = [
    'Test on multiple device sizes',
    'Verify touch interactions',
    'Test orientation changes',
    'Test under slow network',
    'Verify offline functionality',
    'Check mobile-specific UI',
  ];
  checklist.forEach(c => console.log(`   ☐ ${c}`));
}

// Run example
exampleMobileTesting();

/**
 * EXERCISE:
 * 1. Test on multiple device profiles
 * 2. Implement touch gesture tests
 * 3. Test responsive breakpoints
 * 4. Test under different network conditions
 * 5. Verify orientation handling
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How to emulate mobile devices in Playwright?
 * A1: Use devices from @playwright/test:
 *     test.use({ ...devices['iPhone 14'] });
 *     Or set viewport, userAgent, hasTouch manually.
 *
 * Q2: How to test swipe gestures?
 * A2: Use page.mouse with move, down, up:
 *     await page.mouse.move(startX, startY);
 *     await page.mouse.down();
 *     await page.mouse.move(endX, endY, { steps: 10 });
 *     await page.mouse.up();
 */

/**
 * LEARNING:
 * - Use device emulation
 * - Test touch interactions
 * - Verify responsive design
 * - Test network conditions
 *
 * ONE LINER:
 * "Mobile testing ensures your PWA works where users actually use it."
 */

export { DEVICE_PROFILES, TouchGestureSimulator, BREAKPOINTS, NETWORK_CONDITIONS };
