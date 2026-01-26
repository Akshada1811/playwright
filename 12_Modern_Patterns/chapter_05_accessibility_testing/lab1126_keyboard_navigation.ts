/**
 * Lab 1126: Keyboard Navigation Testing
 *
 * CONCEPT:
 * Keyboard navigation is essential for users who cannot use a mouse.
 * Test tab order, focus management, keyboard shortcuts, and focus
 * trapping in modals to ensure full keyboard accessibility.
 *
 * BULLET POINTS:
 * - Tab order
 * - Focus indicators
 * - Keyboard shortcuts
 * - Focus trapping
 * - Skip links
 *
 * EXAMPLES:
 * - Tab navigation tests
 * - Focus management
 * - Modal focus trapping
 */

// ============================================
// 1. Keyboard Keys
// ============================================

const KEYBOARD_KEYS = {
  TAB: 'Tab',
  SHIFT_TAB: 'Shift+Tab',
  ENTER: 'Enter',
  SPACE: ' ',
  ESCAPE: 'Escape',
  ARROW_UP: 'ArrowUp',
  ARROW_DOWN: 'ArrowDown',
  ARROW_LEFT: 'ArrowLeft',
  ARROW_RIGHT: 'ArrowRight',
  HOME: 'Home',
  END: 'End',
} as const;

// ============================================
// 2. Focusable Elements
// ============================================

const FOCUSABLE_SELECTORS = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
  '[contenteditable="true"]',
].join(', ');

// ============================================
// 3. Keyboard Navigation Tester
// ============================================

interface FocusableElement {
  tagName: string;
  id?: string;
  text?: string;
  tabIndex: number;
}

interface TabOrderResult {
  elements: FocusableElement[];
  isLogical: boolean;
  issues: string[];
}

class KeyboardNavigationTester {
  private page: {
    keyboard: { press: (key: string) => Promise<void> };
    evaluate: <T>(fn: () => T) => Promise<T>;
    locator: (selector: string) => { count: () => Promise<number> };
  };

  constructor(page: {
    keyboard: { press: (key: string) => Promise<void> };
    evaluate: <T>(fn: () => T) => Promise<T>;
    locator: (selector: string) => { count: () => Promise<number> };
  }) {
    this.page = page;
  }

  // Get all focusable elements
  async getFocusableElements(): Promise<FocusableElement[]> {
    return this.page.evaluate(() => {
      const selector = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
      const elements = document.querySelectorAll(selector);

      return Array.from(elements).map(el => ({
        tagName: el.tagName,
        id: el.id || undefined,
        text: el.textContent?.trim().slice(0, 50) || undefined,
        tabIndex: (el as HTMLElement).tabIndex,
      }));
    });
  }

  // Test tab order
  async testTabOrder(expectedOrder: string[]): Promise<TabOrderResult> {
    const actualOrder: FocusableElement[] = [];
    const issues: string[] = [];

    for (let i = 0; i < expectedOrder.length; i++) {
      await this.page.keyboard.press('Tab');

      const focused = await this.page.evaluate(() => {
        const el = document.activeElement;
        return {
          tagName: el?.tagName || '',
          id: el?.id || undefined,
          text: el?.textContent?.trim().slice(0, 50) || undefined,
          tabIndex: (el as HTMLElement)?.tabIndex || 0,
        };
      });

      actualOrder.push(focused);

      // Check if matches expected
      const expected = expectedOrder[i];
      if (focused.id !== expected && focused.tagName !== expected) {
        issues.push(`Position ${i + 1}: Expected ${expected}, got ${focused.id || focused.tagName}`);
      }
    }

    return {
      elements: actualOrder,
      isLogical: issues.length === 0,
      issues,
    };
  }

  // Test focus visibility
  async testFocusVisibility(): Promise<{ visible: boolean; style: string }> {
    await this.page.keyboard.press('Tab');

    return this.page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      if (!el) return { visible: false, style: '' };

      const style = window.getComputedStyle(el);
      const outline = style.outline;
      const boxShadow = style.boxShadow;

      const hasOutline = outline !== 'none' && outline !== '';
      const hasBoxShadow = boxShadow !== 'none' && boxShadow !== '';

      return {
        visible: hasOutline || hasBoxShadow,
        style: hasOutline ? outline : boxShadow,
      };
    });
  }

  // Test skip link
  async testSkipLink(): Promise<boolean> {
    // Tab to first element (should be skip link)
    await this.page.keyboard.press('Tab');

    const isSkipLink = await this.page.evaluate(() => {
      const el = document.activeElement;
      const href = el?.getAttribute('href');
      const text = el?.textContent?.toLowerCase() || '';

      return (
        href?.startsWith('#') &&
        (text.includes('skip') || text.includes('main'))
      );
    });

    return isSkipLink;
  }

  // Test focus trap in modal
  async testFocusTrap(modalSelector: string): Promise<boolean> {
    const focusableCount = await this.page.locator(`${modalSelector} ${FOCUSABLE_SELECTORS}`).count();

    // Tab through all elements plus one more
    const focusedIds: string[] = [];
    for (let i = 0; i < focusableCount + 2; i++) {
      await this.page.keyboard.press('Tab');
      const id = await this.page.evaluate(() => document.activeElement?.id || '');
      focusedIds.push(id);
    }

    // Check if focus wrapped back to first element
    const firstFocused = focusedIds[0];
    const lastFocused = focusedIds[focusedIds.length - 1];

    // Focus should cycle within modal
    return focusedIds.includes(firstFocused) && focusedIds.filter(id => id === firstFocused).length > 1;
  }
}

// ============================================
// 4. Playwright Test Examples
// ============================================

const PLAYWRIGHT_KEYBOARD_TESTS = `
import { test, expect } from '@playwright/test';

test.describe('Keyboard Navigation', () => {
  test('should have logical tab order', async ({ page }) => {
    await page.goto('https://example.com');

    // Tab through elements
    const tabOrder: string[] = [];
    for (let i = 0; i < 5; i++) {
      await page.keyboard.press('Tab');
      const focused = await page.evaluate(() =>
        document.activeElement?.id || document.activeElement?.tagName
      );
      tabOrder.push(focused || '');
    }

    // Verify logical order (top to bottom, left to right)
    expect(tabOrder).toEqual(['skip-link', 'logo', 'nav-home', 'nav-about', 'nav-contact']);
  });

  test('should have visible focus indicators', async ({ page }) => {
    await page.goto('https://example.com');

    await page.keyboard.press('Tab');

    const focusStyle = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      const style = window.getComputedStyle(el);
      return style.outline;
    });

    expect(focusStyle).not.toBe('none');
  });

  test('should trap focus in modal', async ({ page }) => {
    await page.goto('https://example.com');

    // Open modal
    await page.click('[data-testid="open-modal"]');

    // Get first focusable in modal
    await page.keyboard.press('Tab');
    const firstFocused = await page.evaluate(() => document.activeElement?.id);

    // Tab through all modal elements
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press('Tab');
    }

    // Should cycle back to first element
    const currentFocused = await page.evaluate(() => document.activeElement?.id);
    expect(currentFocused).toBe(firstFocused);
  });

  test('should close modal with Escape', async ({ page }) => {
    await page.goto('https://example.com');

    await page.click('[data-testid="open-modal"]');
    await expect(page.locator('[data-testid="modal"]')).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(page.locator('[data-testid="modal"]')).toBeHidden();
  });
});
`;

// ============================================
// 5. Example Usage
// ============================================

function exampleKeyboardNavigation(): void {
  console.log('='.repeat(60));
  console.log('⌨️ KEYBOARD NAVIGATION TESTING');
  console.log('='.repeat(60));

  // 1. Keyboard keys
  console.log('\n1️⃣ Common Keyboard Keys:\n');
  Object.entries(KEYBOARD_KEYS).slice(0, 6).forEach(([name, key]) => {
    console.log(`   ${name}: "${key}"`);
  });

  // 2. Focusable elements
  console.log('\n2️⃣ Focusable Elements:\n');
  const elements = ['a[href]', 'button', 'input', 'select', 'textarea', '[tabindex]'];
  elements.forEach(e => console.log(`   - ${e}`));

  // 3. Tab order rules
  console.log('\n3️⃣ Tab Order Rules:\n');
  console.log('   - Follow visual order (top to bottom, left to right)');
  console.log('   - Skip decorative elements');
  console.log('   - Include all interactive elements');
  console.log('   - Avoid tabindex > 0');

  // 4. Focus indicators
  console.log('\n4️⃣ Focus Indicator Requirements:\n');
  console.log('   - Must be visible');
  console.log('   - Sufficient contrast');
  console.log('   - Clear shape/outline');
  console.log('   - Never use outline: none without alternative');

  // 5. Modal focus trapping
  console.log('\n5️⃣ Modal Focus Trapping:\n');
  console.log('   - Move focus to modal on open');
  console.log('   - Trap focus within modal');
  console.log('   - Return focus on close');
  console.log('   - Close with Escape key');
}

// Run example
exampleKeyboardNavigation();

/**
 * EXERCISE:
 * 1. Test tab order on your page
 * 2. Verify focus indicators
 * 3. Test modal focus trapping
 * 4. Test skip links
 * 5. Test keyboard shortcuts
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: Why avoid tabindex > 0?
 * A1: Positive tabindex values override natural
 *     tab order, making navigation unpredictable.
 *     Use tabindex="0" to add to natural order,
 *     tabindex="-1" for programmatic focus only.
 *
 * Q2: How to test focus trapping?
 * A2: Tab through all focusable elements in the
 *     container plus one more. Focus should wrap
 *     back to the first element, not escape.
 */

/**
 * LEARNING:
 * - Test logical tab order
 * - Ensure visible focus
 * - Trap focus in modals
 * - Support Escape to close
 *
 * ONE LINER:
 * "If you can't Tab to it, keyboard users can't use it."
 */

export { KeyboardNavigationTester, KEYBOARD_KEYS, FOCUSABLE_SELECTORS };
