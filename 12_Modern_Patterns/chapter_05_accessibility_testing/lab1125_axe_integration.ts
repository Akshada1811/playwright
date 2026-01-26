/**
 * Lab 1125: Advanced Axe-Core Integration with Playwright
 *
 * CONCEPT:
 * Axe-core is the industry-standard accessibility testing engine. Learn
 * advanced configuration, custom rules, filtering, and CI integration
 * for comprehensive automated accessibility testing.
 *
 * BULLET POINTS:
 * - AxeBuilder configuration
 * - Rule filtering
 * - Custom rules
 * - CI integration
 * - Report generation
 *
 * EXAMPLES:
 * - Advanced scans
 * - Custom configurations
 * - Automated reporting
 */

// ============================================
// 1. Axe Configuration Options
// ============================================

interface AxeConfig {
  rules: Record<string, { enabled: boolean }>;
  tags: string[];
  include: string[];
  exclude: string[];
  resultTypes: ('violations' | 'passes' | 'incomplete' | 'inapplicable')[];
}

const DEFAULT_AXE_CONFIG: AxeConfig = {
  rules: {
    'color-contrast': { enabled: true },
    'image-alt': { enabled: true },
    'label': { enabled: true },
    'link-name': { enabled: true },
    'button-name': { enabled: true },
  },
  tags: ['wcag2a', 'wcag2aa', 'wcag21aa'],
  include: ['body'],
  exclude: [],
  resultTypes: ['violations'],
};

// ============================================
// 2. Axe Rule Categories
// ============================================

interface AxeRule {
  id: string;
  description: string;
  impact: 'minor' | 'moderate' | 'serious' | 'critical';
  tags: string[];
}

const COMMON_AXE_RULES: AxeRule[] = [
  {
    id: 'color-contrast',
    description: 'Elements must have sufficient color contrast',
    impact: 'serious',
    tags: ['wcag2aa', 'wcag143'],
  },
  {
    id: 'image-alt',
    description: 'Images must have alternate text',
    impact: 'critical',
    tags: ['wcag2a', 'wcag111'],
  },
  {
    id: 'label',
    description: 'Form elements must have labels',
    impact: 'critical',
    tags: ['wcag2a', 'wcag412'],
  },
  {
    id: 'link-name',
    description: 'Links must have discernible text',
    impact: 'serious',
    tags: ['wcag2a', 'wcag244'],
  },
  {
    id: 'button-name',
    description: 'Buttons must have discernible text',
    impact: 'critical',
    tags: ['wcag2a', 'wcag412'],
  },
  {
    id: 'html-has-lang',
    description: 'HTML element must have a lang attribute',
    impact: 'serious',
    tags: ['wcag2a', 'wcag311'],
  },
  {
    id: 'document-title',
    description: 'Documents must have a title element',
    impact: 'serious',
    tags: ['wcag2a', 'wcag242'],
  },
  {
    id: 'bypass',
    description: 'Page must have means to bypass repeated blocks',
    impact: 'serious',
    tags: ['wcag2a', 'wcag241'],
  },
];

// ============================================
// 3. Advanced Axe Scanner
// ============================================

interface ScanResult {
  url: string;
  timestamp: string;
  violations: AxeViolation[];
  passes: number;
  incomplete: number;
}

interface AxeViolation {
  id: string;
  impact: string;
  description: string;
  help: string;
  helpUrl: string;
  nodes: { html: string; target: string[] }[];
}

class AdvancedAxeScanner {
  private config: AxeConfig;
  private results: ScanResult[] = [];

  constructor(config: Partial<AxeConfig> = {}) {
    this.config = { ...DEFAULT_AXE_CONFIG, ...config };
  }

  // Scan with specific rules
  async scanWithRules(page: { url: () => string }, rules: string[]): Promise<ScanResult> {
    console.log(`Scanning ${page.url()} with rules: ${rules.join(', ')}`);

    // In real implementation:
    // const builder = new AxeBuilder({ page }).withRules(rules);
    // const results = await builder.analyze();

    return this.createMockResult(page.url());
  }

  // Scan with WCAG tags
  async scanWCAG(page: { url: () => string }, level: 'A' | 'AA' | 'AAA'): Promise<ScanResult> {
    const tags = this.getWCAGTags(level);
    console.log(`Scanning ${page.url()} for WCAG ${level}`);

    // In real implementation:
    // const builder = new AxeBuilder({ page }).withTags(tags);
    // const results = await builder.analyze();

    return this.createMockResult(page.url());
  }

  // Scan specific region
  async scanRegion(page: { url: () => string }, selector: string): Promise<ScanResult> {
    console.log(`Scanning region ${selector} on ${page.url()}`);

    // In real implementation:
    // const builder = new AxeBuilder({ page }).include(selector);
    // const results = await builder.analyze();

    return this.createMockResult(page.url());
  }

  // Get WCAG tags for level
  private getWCAGTags(level: 'A' | 'AA' | 'AAA'): string[] {
    const tags = ['wcag2a'];
    if (level === 'AA' || level === 'AAA') tags.push('wcag2aa', 'wcag21aa');
    if (level === 'AAA') tags.push('wcag2aaa');
    return tags;
  }

  // Create mock result for demo
  private createMockResult(url: string): ScanResult {
    const result: ScanResult = {
      url,
      timestamp: new Date().toISOString(),
      violations: [],
      passes: 42,
      incomplete: 3,
    };
    this.results.push(result);
    return result;
  }

  // Get all results
  getResults(): ScanResult[] {
    return this.results;
  }

  // Clear results
  clearResults(): void {
    this.results = [];
  }
}

// ============================================
// 4. Playwright Test Examples
// ============================================

const PLAYWRIGHT_AXE_TESTS = `
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Advanced Axe Integration', () => {
  test('scan with specific rules', async ({ page }) => {
    await page.goto('https://example.com');

    const results = await new AxeBuilder({ page })
      .withRules(['color-contrast', 'image-alt', 'label'])
      .analyze();

    expect(results.violations).toEqual([]);
  });

  test('scan with WCAG 2.1 AA tags', async ({ page }) => {
    await page.goto('https://example.com');

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze();

    expect(results.violations).toEqual([]);
  });

  test('exclude third-party content', async ({ page }) => {
    await page.goto('https://example.com');

    const results = await new AxeBuilder({ page })
      .exclude('#third-party-widget')
      .exclude('iframe')
      .analyze();

    expect(results.violations).toEqual([]);
  });

  test('scan only main content', async ({ page }) => {
    await page.goto('https://example.com');

    const results = await new AxeBuilder({ page })
      .include('#main-content')
      .analyze();

    expect(results.violations).toEqual([]);
  });

  test('disable specific rules', async ({ page }) => {
    await page.goto('https://example.com');

    const results = await new AxeBuilder({ page })
      .disableRules(['color-contrast']) // Known issue, tracked separately
      .analyze();

    expect(results.violations).toEqual([]);
  });
});
`;

// ============================================
// 5. Example Usage
// ============================================

function exampleAxeIntegration(): void {
  console.log('='.repeat(60));
  console.log('🔍 ADVANCED AXE INTEGRATION');
  console.log('='.repeat(60));

  // 1. Common rules
  console.log('\n1️⃣ Common Axe Rules:\n');
  COMMON_AXE_RULES.slice(0, 5).forEach(r => {
    console.log(`   ${r.id} (${r.impact})`);
    console.log(`     ${r.description}`);
  });

  // 2. WCAG levels
  console.log('\n2️⃣ WCAG Conformance Levels:\n');
  console.log('   A   - Minimum (must fix)');
  console.log('   AA  - Standard (target for most)');
  console.log('   AAA - Enhanced (aspirational)');

  // 3. Scanner usage
  console.log('\n3️⃣ Scanner Usage:\n');
  const scanner = new AdvancedAxeScanner();
  console.log('   const scanner = new AdvancedAxeScanner();');
  console.log('   await scanner.scanWCAG(page, "AA");');
  console.log('   await scanner.scanWithRules(page, ["color-contrast"]);');

  // 4. Configuration
  console.log('\n4️⃣ Configuration Options:\n');
  console.log('   - withRules([...])    - Specific rules');
  console.log('   - withTags([...])     - WCAG tags');
  console.log('   - include(selector)   - Scan region');
  console.log('   - exclude(selector)   - Skip region');
  console.log('   - disableRules([...]) - Disable rules');

  // 5. Impact levels
  console.log('\n5️⃣ Impact Levels:\n');
  console.log('   🔴 critical - Must fix immediately');
  console.log('   🟠 serious  - Should fix soon');
  console.log('   🟡 moderate - Should fix');
  console.log('   🟢 minor    - Nice to fix');
}

// Run example
exampleAxeIntegration();

/**
 * EXERCISE:
 * 1. Configure axe for your project
 * 2. Scan with WCAG AA tags
 * 3. Exclude third-party content
 * 4. Create custom rule configuration
 * 5. Generate accessibility report
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How to exclude known issues from scans?
 * A1: Use disableRules() for specific rules or
 *     exclude() for specific elements. Track
 *     excluded issues separately for later fix.
 *
 * Q2: What WCAG level should I target?
 * A2: Target WCAG 2.1 AA for most projects.
 *     It's the legal standard in many countries
 *     and balances coverage with practicality.
 */

/**
 * LEARNING:
 * - Configure axe for your needs
 * - Target WCAG 2.1 AA
 * - Exclude third-party content
 * - Track and fix by impact
 *
 * ONE LINER:
 * "Axe-core catches 57% of issues automatically - configure it well."
 */

export { AdvancedAxeScanner, COMMON_AXE_RULES, DEFAULT_AXE_CONFIG };
