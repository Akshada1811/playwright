/**
 * Lab 1128: Color Contrast Testing
 *
 * CONCEPT:
 * Color contrast ensures text is readable against its background. WCAG
 * requires minimum contrast ratios: 4.5:1 for normal text, 3:1 for large
 * text. Learn to calculate and test contrast ratios programmatically.
 *
 * BULLET POINTS:
 * - Contrast ratio calculation
 * - WCAG requirements
 * - Luminance formula
 * - Testing tools
 * - Common failures
 *
 * EXAMPLES:
 * - Contrast calculator
 * - Automated testing
 * - Color suggestions
 */

// ============================================
// 1. WCAG Contrast Requirements
// ============================================

interface ContrastRequirement {
  level: 'AA' | 'AAA';
  textType: 'normal' | 'large';
  minRatio: number;
}

const WCAG_CONTRAST_REQUIREMENTS: ContrastRequirement[] = [
  { level: 'AA', textType: 'normal', minRatio: 4.5 },
  { level: 'AA', textType: 'large', minRatio: 3.0 },
  { level: 'AAA', textType: 'normal', minRatio: 7.0 },
  { level: 'AAA', textType: 'large', minRatio: 4.5 },
];

// Large text: 18pt (24px) or 14pt (18.66px) bold

// ============================================
// 2. Color Utilities
// ============================================

interface RGB {
  r: number;
  g: number;
  b: number;
}

class ColorUtils {
  // Parse hex color to RGB
  static hexToRgb(hex: string): RGB {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!result) {
      throw new Error(`Invalid hex color: ${hex}`);
    }
    return {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16),
    };
  }

  // Calculate relative luminance (WCAG formula)
  static getLuminance(rgb: RGB): number {
    const [r, g, b] = [rgb.r, rgb.g, rgb.b].map(v => {
      v = v / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  // Calculate contrast ratio
  static getContrastRatio(color1: RGB, color2: RGB): number {
    const l1 = this.getLuminance(color1);
    const l2 = this.getLuminance(color2);
    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);
    return (lighter + 0.05) / (darker + 0.05);
  }

  // Check if contrast meets WCAG level
  static meetsWCAG(ratio: number, level: 'AA' | 'AAA', isLargeText: boolean): boolean {
    const requirement = WCAG_CONTRAST_REQUIREMENTS.find(
      r => r.level === level && r.textType === (isLargeText ? 'large' : 'normal')
    );
    return ratio >= (requirement?.minRatio || 4.5);
  }

  // Suggest better contrast color
  static suggestBetterContrast(foreground: RGB, background: RGB, targetRatio: number): RGB {
    const currentRatio = this.getContrastRatio(foreground, background);
    if (currentRatio >= targetRatio) return foreground;

    // Try darkening or lightening the foreground
    const bgLuminance = this.getLuminance(background);
    const shouldDarken = bgLuminance > 0.5;

    let adjusted = { ...foreground };
    for (let i = 0; i < 255; i++) {
      if (shouldDarken) {
        adjusted = {
          r: Math.max(0, foreground.r - i),
          g: Math.max(0, foreground.g - i),
          b: Math.max(0, foreground.b - i),
        };
      } else {
        adjusted = {
          r: Math.min(255, foreground.r + i),
          g: Math.min(255, foreground.g + i),
          b: Math.min(255, foreground.b + i),
        };
      }

      if (this.getContrastRatio(adjusted, background) >= targetRatio) {
        return adjusted;
      }
    }

    return shouldDarken ? { r: 0, g: 0, b: 0 } : { r: 255, g: 255, b: 255 };
  }
}

// ============================================
// 3. Contrast Checker
// ============================================

interface ContrastResult {
  foreground: string;
  background: string;
  ratio: number;
  passesAA: boolean;
  passesAAA: boolean;
  passesAALarge: boolean;
  passesAAALarge: boolean;
}

class ContrastChecker {
  check(foreground: string, background: string): ContrastResult {
    const fgRgb = ColorUtils.hexToRgb(foreground);
    const bgRgb = ColorUtils.hexToRgb(background);
    const ratio = ColorUtils.getContrastRatio(fgRgb, bgRgb);

    return {
      foreground,
      background,
      ratio: Math.round(ratio * 100) / 100,
      passesAA: ColorUtils.meetsWCAG(ratio, 'AA', false),
      passesAAA: ColorUtils.meetsWCAG(ratio, 'AAA', false),
      passesAALarge: ColorUtils.meetsWCAG(ratio, 'AA', true),
      passesAAALarge: ColorUtils.meetsWCAG(ratio, 'AAA', true),
    };
  }

  // Check multiple color pairs
  checkMultiple(pairs: { fg: string; bg: string }[]): ContrastResult[] {
    return pairs.map(p => this.check(p.fg, p.bg));
  }
}

// ============================================
// 4. Playwright Contrast Tests
// ============================================

const PLAYWRIGHT_CONTRAST_TESTS = `
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Color Contrast Testing', () => {
  test('should pass color contrast checks', async ({ page }) => {
    await page.goto('https://example.com');

    const results = await new AxeBuilder({ page })
      .withRules(['color-contrast'])
      .analyze();

    expect(results.violations).toEqual([]);
  });

  test('should have readable text colors', async ({ page }) => {
    await page.goto('https://example.com');

    // Get computed styles for text elements
    const textColors = await page.evaluate(() => {
      const elements = document.querySelectorAll('p, h1, h2, h3, a, span');
      return Array.from(elements).slice(0, 10).map(el => {
        const style = window.getComputedStyle(el);
        return {
          text: el.textContent?.slice(0, 20),
          color: style.color,
          background: style.backgroundColor,
        };
      });
    });

    // Log for manual review
    console.log('Text colors:', textColors);
  });

  test('should not use color alone to convey information', async ({ page }) => {
    await page.goto('https://example.com/form');

    // Error messages should have more than just color
    const errorMessages = page.locator('.error');
    const count = await errorMessages.count();

    for (let i = 0; i < count; i++) {
      const error = errorMessages.nth(i);
      // Should have icon or text, not just red color
      const hasIcon = await error.locator('svg, img, [aria-hidden="true"]').count() > 0;
      const hasText = (await error.textContent())?.trim().length > 0;
      expect(hasIcon || hasText).toBe(true);
    }
  });
});
`;

// ============================================
// 5. Common Color Pairs
// ============================================

const COMMON_COLOR_PAIRS = [
  { name: 'Black on White', fg: '#000000', bg: '#FFFFFF', ratio: 21 },
  { name: 'White on Black', fg: '#FFFFFF', bg: '#000000', ratio: 21 },
  { name: 'Gray on White', fg: '#767676', bg: '#FFFFFF', ratio: 4.54 },
  { name: 'Blue on White', fg: '#0000EE', bg: '#FFFFFF', ratio: 8.59 },
  { name: 'Red on White', fg: '#FF0000', bg: '#FFFFFF', ratio: 3.99 }, // Fails AA!
  { name: 'Green on White', fg: '#008000', bg: '#FFFFFF', ratio: 5.14 },
];

// ============================================
// 6. Example Usage
// ============================================

function exampleColorContrast(): void {
  console.log('='.repeat(60));
  console.log('🎨 COLOR CONTRAST TESTING');
  console.log('='.repeat(60));

  const checker = new ContrastChecker();

  // 1. WCAG requirements
  console.log('\n1️⃣ WCAG Contrast Requirements:\n');
  WCAG_CONTRAST_REQUIREMENTS.forEach(r => {
    console.log(`   ${r.level} ${r.textType}: ${r.minRatio}:1`);
  });

  // 2. Check common pairs
  console.log('\n2️⃣ Common Color Pairs:\n');
  COMMON_COLOR_PAIRS.forEach(pair => {
    const result = checker.check(pair.fg, pair.bg);
    const status = result.passesAA ? '✅' : '❌';
    console.log(`   ${status} ${pair.name}: ${result.ratio}:1`);
  });

  // 3. Example check
  console.log('\n3️⃣ Example Check:\n');
  const result = checker.check('#333333', '#FFFFFF');
  console.log(`   Foreground: ${result.foreground}`);
  console.log(`   Background: ${result.background}`);
  console.log(`   Ratio: ${result.ratio}:1`);
  console.log(`   AA Normal: ${result.passesAA ? '✅' : '❌'}`);
  console.log(`   AAA Normal: ${result.passesAAA ? '✅' : '❌'}`);

  // 4. Large text
  console.log('\n4️⃣ Large Text Definition:\n');
  console.log('   - 18pt (24px) regular');
  console.log('   - 14pt (18.66px) bold');
  console.log('   - Lower contrast requirement (3:1 for AA)');

  // 5. Common failures
  console.log('\n5️⃣ Common Failures:\n');
  console.log('   - Light gray text on white');
  console.log('   - Placeholder text too light');
  console.log('   - Links not distinguishable');
  console.log('   - Disabled state too faint');
}

// Run example
exampleColorContrast();

/**
 * EXERCISE:
 * 1. Check your site's color contrast
 * 2. Fix any failing combinations
 * 3. Test placeholder text contrast
 * 4. Verify link colors
 * 5. Check disabled state contrast
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What is the minimum contrast for normal text?
 * A1: WCAG AA requires 4.5:1 for normal text.
 *     Large text (18pt+) only needs 3:1.
 *     AAA requires 7:1 for normal text.
 *
 * Q2: How is contrast ratio calculated?
 * A2: (L1 + 0.05) / (L2 + 0.05) where L1 is
 *     the lighter luminance. Luminance uses
 *     the WCAG formula with gamma correction.
 */

/**
 * LEARNING:
 * - 4.5:1 for normal text (AA)
 * - 3:1 for large text (AA)
 * - Don't use color alone
 * - Test all text elements
 *
 * ONE LINER:
 * "If users can't read it, they can't use it - check your contrast."
 */

export { ColorUtils, ContrastChecker, WCAG_CONTRAST_REQUIREMENTS };
