/**
 * Lab 1127: Screen Reader Compatibility Testing
 *
 * CONCEPT:
 * Screen readers convert visual content to speech or braille. Test that
 * your application provides proper semantic structure, ARIA attributes,
 * and meaningful content for screen reader users.
 *
 * BULLET POINTS:
 * - Semantic HTML
 * - ARIA roles and labels
 * - Accessible names
 * - Live regions
 * - Reading order
 *
 * EXAMPLES:
 * - Semantic structure tests
 * - ARIA validation
 * - Accessible name computation
 */

// ============================================
// 1. Screen Reader Types
// ============================================

interface ScreenReader {
  name: string;
  platform: string;
  browser: string;
  marketShare: string;
}

const SCREEN_READERS: ScreenReader[] = [
  { name: 'NVDA', platform: 'Windows', browser: 'Firefox/Chrome', marketShare: '40%' },
  { name: 'JAWS', platform: 'Windows', browser: 'Chrome/IE', marketShare: '30%' },
  { name: 'VoiceOver', platform: 'macOS/iOS', browser: 'Safari', marketShare: '15%' },
  { name: 'TalkBack', platform: 'Android', browser: 'Chrome', marketShare: '10%' },
  { name: 'Narrator', platform: 'Windows', browser: 'Edge', marketShare: '5%' },
];

// ============================================
// 2. ARIA Roles
// ============================================

const ARIA_LANDMARK_ROLES = [
  'banner',      // <header>
  'navigation',  // <nav>
  'main',        // <main>
  'complementary', // <aside>
  'contentinfo', // <footer>
  'search',      // search form
  'form',        // <form>
  'region',      // generic landmark
] as const;

const ARIA_WIDGET_ROLES = [
  'button',
  'checkbox',
  'dialog',
  'link',
  'menu',
  'menuitem',
  'option',
  'progressbar',
  'radio',
  'slider',
  'tab',
  'tabpanel',
  'textbox',
  'tooltip',
] as const;

// ============================================
// 3. Screen Reader Tester
// ============================================

interface AccessibleElement {
  role: string;
  name: string;
  description?: string;
  state?: Record<string, boolean>;
}

interface StructureResult {
  landmarks: { role: string; name?: string }[];
  headings: { level: number; text: string }[];
  links: { text: string; href: string }[];
  forms: { name?: string; inputs: number }[];
}

class ScreenReaderTester {
  private page: {
    evaluate: <T>(fn: () => T) => Promise<T>;
    locator: (selector: string) => {
      count: () => Promise<number>;
      nth: (n: number) => {
        getAttribute: (attr: string) => Promise<string | null>;
        textContent: () => Promise<string | null>;
      };
    };
    getByRole: (role: string) => { count: () => Promise<number> };
  };

  constructor(page: {
    evaluate: <T>(fn: () => T) => Promise<T>;
    locator: (selector: string) => {
      count: () => Promise<number>;
      nth: (n: number) => {
        getAttribute: (attr: string) => Promise<string | null>;
        textContent: () => Promise<string | null>;
      };
    };
    getByRole: (role: string) => { count: () => Promise<number> };
  }) {
    this.page = page;
  }

  // Get page structure
  async getPageStructure(): Promise<StructureResult> {
    return this.page.evaluate(() => {
      // Get landmarks
      const landmarks = Array.from(document.querySelectorAll('[role], header, nav, main, aside, footer'))
        .map(el => ({
          role: el.getAttribute('role') || el.tagName.toLowerCase(),
          name: el.getAttribute('aria-label') || undefined,
        }));

      // Get headings
      const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6'))
        .map(el => ({
          level: parseInt(el.tagName[1]),
          text: el.textContent?.trim() || '',
        }));

      // Get links
      const links = Array.from(document.querySelectorAll('a[href]'))
        .map(el => ({
          text: el.textContent?.trim() || el.getAttribute('aria-label') || '',
          href: el.getAttribute('href') || '',
        }));

      // Get forms
      const forms = Array.from(document.querySelectorAll('form'))
        .map(el => ({
          name: el.getAttribute('aria-label') || el.getAttribute('name') || undefined,
          inputs: el.querySelectorAll('input, select, textarea').length,
        }));

      return { landmarks, headings, links, forms };
    });
  }

  // Check heading hierarchy
  async checkHeadingHierarchy(): Promise<{ valid: boolean; issues: string[] }> {
    const structure = await this.getPageStructure();
    const issues: string[] = [];

    // Check for h1
    const h1Count = structure.headings.filter(h => h.level === 1).length;
    if (h1Count === 0) {
      issues.push('Missing h1 heading');
    } else if (h1Count > 1) {
      issues.push(`Multiple h1 headings (${h1Count})`);
    }

    // Check for skipped levels
    let prevLevel = 0;
    for (const heading of structure.headings) {
      if (heading.level > prevLevel + 1 && prevLevel > 0) {
        issues.push(`Skipped heading level: h${prevLevel} to h${heading.level}`);
      }
      prevLevel = heading.level;
    }

    return { valid: issues.length === 0, issues };
  }

  // Check accessible names
  async checkAccessibleNames(): Promise<{ element: string; hasName: boolean }[]> {
    const results: { element: string; hasName: boolean }[] = [];

    // Check buttons
    const buttonCount = await this.page.getByRole('button').count();
    for (let i = 0; i < buttonCount; i++) {
      const button = this.page.locator('button').nth(i);
      const text = await button.textContent();
      const ariaLabel = await button.getAttribute('aria-label');
      results.push({
        element: `button[${i}]`,
        hasName: !!(text?.trim() || ariaLabel),
      });
    }

    // Check links
    const linkCount = await this.page.getByRole('link').count();
    for (let i = 0; i < Math.min(linkCount, 10); i++) {
      const link = this.page.locator('a').nth(i);
      const text = await link.textContent();
      const ariaLabel = await link.getAttribute('aria-label');
      results.push({
        element: `link[${i}]`,
        hasName: !!(text?.trim() || ariaLabel),
      });
    }

    return results;
  }

  // Check live regions
  async checkLiveRegions(): Promise<{ selector: string; politeness: string }[]> {
    return this.page.evaluate(() => {
      const liveRegions = document.querySelectorAll('[aria-live], [role="alert"], [role="status"]');
      return Array.from(liveRegions).map(el => ({
        selector: el.id ? `#${el.id}` : el.tagName.toLowerCase(),
        politeness: el.getAttribute('aria-live') ||
                   (el.getAttribute('role') === 'alert' ? 'assertive' : 'polite'),
      }));
    });
  }
}

// ============================================
// 4. Playwright Test Examples
// ============================================

const PLAYWRIGHT_SCREEN_READER_TESTS = `
import { test, expect } from '@playwright/test';

test.describe('Screen Reader Compatibility', () => {
  test('should have proper heading hierarchy', async ({ page }) => {
    await page.goto('https://example.com');

    // Check for single h1
    const h1Count = await page.locator('h1').count();
    expect(h1Count).toBe(1);

    // Check heading order
    const headings = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,h6'))
        .map(h => parseInt(h.tagName[1]));
    });

    // No skipped levels
    for (let i = 1; i < headings.length; i++) {
      expect(headings[i]).toBeLessThanOrEqual(headings[i-1] + 1);
    }
  });

  test('should have landmark regions', async ({ page }) => {
    await page.goto('https://example.com');

    // Check for main landmark
    await expect(page.getByRole('main')).toBeVisible();

    // Check for navigation
    await expect(page.getByRole('navigation')).toBeVisible();
  });

  test('should have accessible button names', async ({ page }) => {
    await page.goto('https://example.com');

    const buttons = page.getByRole('button');
    const count = await buttons.count();

    for (let i = 0; i < count; i++) {
      const button = buttons.nth(i);
      const name = await button.getAttribute('aria-label') ||
                   await button.textContent();
      expect(name?.trim()).not.toBe('');
    }
  });

  test('should announce dynamic content', async ({ page }) => {
    await page.goto('https://example.com');

    // Check for live region
    const liveRegion = page.locator('[aria-live], [role="alert"], [role="status"]');
    await expect(liveRegion.first()).toBeAttached();
  });
});
`;

// ============================================
// 5. Example Usage
// ============================================

function exampleScreenReaderTesting(): void {
  console.log('='.repeat(60));
  console.log('🔊 SCREEN READER COMPATIBILITY');
  console.log('='.repeat(60));

  // 1. Screen readers
  console.log('\n1️⃣ Popular Screen Readers:\n');
  SCREEN_READERS.forEach(sr => {
    console.log(`   ${sr.name} (${sr.platform}): ${sr.marketShare}`);
  });

  // 2. Landmark roles
  console.log('\n2️⃣ Landmark Roles:\n');
  ARIA_LANDMARK_ROLES.forEach(role => {
    console.log(`   - ${role}`);
  });

  // 3. Heading hierarchy
  console.log('\n3️⃣ Heading Hierarchy Rules:\n');
  console.log('   - One h1 per page');
  console.log('   - No skipped levels (h1 -> h3)');
  console.log('   - Headings describe content');
  console.log('   - Use for structure, not styling');

  // 4. Accessible names
  console.log('\n4️⃣ Accessible Name Sources:\n');
  console.log('   1. aria-labelledby');
  console.log('   2. aria-label');
  console.log('   3. <label> element');
  console.log('   4. Text content');
  console.log('   5. title attribute');

  // 5. Live regions
  console.log('\n5️⃣ Live Region Politeness:\n');
  console.log('   polite    - Announced when idle');
  console.log('   assertive - Announced immediately');
  console.log('   off       - Not announced');
}

// Run example
exampleScreenReaderTesting();

/**
 * EXERCISE:
 * 1. Check heading hierarchy
 * 2. Verify landmark regions
 * 3. Test accessible names
 * 4. Test live regions
 * 5. Manual test with NVDA/VoiceOver
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How is accessible name computed?
 * A1: Priority order: aria-labelledby, aria-label,
 *     associated label, text content, title.
 *     First non-empty value wins.
 *
 * Q2: When to use aria-live="assertive"?
 * A2: Only for critical, time-sensitive info like
 *     errors. Use "polite" for most updates to
 *     avoid interrupting the user.
 */

/**
 * LEARNING:
 * - Use semantic HTML first
 * - Add ARIA only when needed
 * - Test with real screen readers
 * - Follow heading hierarchy
 *
 * ONE LINER:
 * "If a screen reader can't understand it, neither can many users."
 */

export { ScreenReaderTester, SCREEN_READERS, ARIA_LANDMARK_ROLES };
