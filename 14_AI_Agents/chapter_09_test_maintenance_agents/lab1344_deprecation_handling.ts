/**
 * Lab 1344: Deprecation Handling
 *
 * CONCEPT:
 * Deprecation handling tracks deprecated APIs, warns about their usage,
 * and provides migration paths. An AI agent can automatically detect
 * deprecated patterns and suggest or apply updates.
 *
 * BULLET POINTS:
 * - Detection: Find deprecated API usage
 * - Tracking: Monitor deprecation timelines
 * - Migration: Provide upgrade paths
 * - Automation: Auto-fix where possible
 * - Reporting: Track migration progress
 *
 * EXAMPLES:
 * - Detect Playwright API deprecations
 * - Track Node.js version requirements
 * - Migrate from Jest to Vitest
 */

// ============================================
// 1. Deprecation Types
// ============================================

interface DeprecationInfo {
  id: string;
  api: string;
  deprecatedIn: string;
  removedIn?: string;
  replacement: string;
  migrationGuide?: string;
  autoFixable: boolean;
  pattern: RegExp;
  fix?: (match: string) => string;
}

interface DeprecationUsage {
  deprecation: DeprecationInfo;
  file: string;
  line: number;
  code: string;
  severity: 'warning' | 'error';
}

interface MigrationPlan {
  totalUsages: number;
  autoFixable: number;
  manualRequired: number;
  byApi: Map<string, DeprecationUsage[]>;
  estimatedEffort: string;
}

// ============================================
// 2. Deprecation Database
// ============================================

const PLAYWRIGHT_DEPRECATIONS: DeprecationInfo[] = [
  {
    id: 'pw-page-$',
    api: 'page.$()',
    deprecatedIn: '1.14.0',
    removedIn: '2.0.0',
    replacement: 'page.locator()',
    autoFixable: true,
    pattern: /page\.\$\((['"])([^'"]+)\1\)/g,
    fix: (match) => match.replace(/page\.\$\(/, 'page.locator('),
  },
  {
    id: 'pw-page-$$',
    api: 'page.$$()',
    deprecatedIn: '1.14.0',
    removedIn: '2.0.0',
    replacement: 'page.locator().all()',
    autoFixable: true,
    pattern: /page\.\$\$\((['"])([^'"]+)\1\)/g,
    fix: (match) => match.replace(/page\.\$\$\((['"])([^'"]+)\1\)/, 'page.locator($1$2$1).all()'),
  },
  {
    id: 'pw-waitForTimeout',
    api: 'page.waitForTimeout()',
    deprecatedIn: '1.20.0',
    replacement: 'Explicit waits (waitForSelector, waitForLoadState)',
    migrationGuide: 'https://playwright.dev/docs/api/class-page#page-wait-for-timeout',
    autoFixable: false,
    pattern: /page\.waitForTimeout\(\d+\)/g,
  },
  {
    id: 'pw-elementHandle',
    api: 'ElementHandle methods',
    deprecatedIn: '1.14.0',
    replacement: 'Locator methods',
    autoFixable: false,
    pattern: /elementHandle\.\w+\(/g,
  },
  {
    id: 'pw-waitForNavigation',
    api: 'page.waitForNavigation()',
    deprecatedIn: '1.30.0',
    replacement: 'page.waitForURL() or expect(page).toHaveURL()',
    autoFixable: true,
    pattern: /page\.waitForNavigation\(\)/g,
    fix: () => "page.waitForURL('**/*')",
  },
];

// ============================================
// 3. Deprecation Scanner
// ============================================

class DeprecationScanner {
  private deprecations: DeprecationInfo[];

  constructor(deprecations: DeprecationInfo[] = PLAYWRIGHT_DEPRECATIONS) {
    this.deprecations = deprecations;
  }

  // Scan file for deprecations
  scan(file: string, content: string): DeprecationUsage[] {
    const usages: DeprecationUsage[] = [];
    const lines = content.split('\n');

    for (const deprecation of this.deprecations) {
      const regex = new RegExp(deprecation.pattern.source, deprecation.pattern.flags);
      let match;

      while ((match = regex.exec(content)) !== null) {
        const lineNumber = content.substring(0, match.index).split('\n').length;

        usages.push({
          deprecation,
          file,
          line: lineNumber,
          code: match[0],
          severity: deprecation.removedIn ? 'error' : 'warning',
        });
      }
    }

    return usages;
  }

  // Add custom deprecation
  addDeprecation(info: DeprecationInfo): void {
    this.deprecations.push(info);
  }
}

// ============================================
// 4. Migration Planner
// ============================================

class MigrationPlanner {
  // Create migration plan from usages
  createPlan(usages: DeprecationUsage[]): MigrationPlan {
    const byApi = new Map<string, DeprecationUsage[]>();

    for (const usage of usages) {
      const api = usage.deprecation.api;
      if (!byApi.has(api)) {
        byApi.set(api, []);
      }
      byApi.get(api)!.push(usage);
    }

    const autoFixable = usages.filter(u => u.deprecation.autoFixable).length;
    const manualRequired = usages.length - autoFixable;

    return {
      totalUsages: usages.length,
      autoFixable,
      manualRequired,
      byApi,
      estimatedEffort: this.estimateEffort(usages),
    };
  }

  private estimateEffort(usages: DeprecationUsage[]): string {
    const autoFixable = usages.filter(u => u.deprecation.autoFixable).length;
    const manual = usages.length - autoFixable;

    // Estimate: auto-fix = 1 min each, manual = 15 min each
    const minutes = autoFixable * 1 + manual * 15;

    if (minutes < 60) return `${minutes} minutes`;
    if (minutes < 480) return `${(minutes / 60).toFixed(1)} hours`;
    return `${(minutes / 480).toFixed(1)} days`;
  }

  // Generate migration report
  generateReport(plan: MigrationPlan): string {
    let report = '# Deprecation Migration Report\n\n';

    report += '## Summary\n\n';
    report += `| Metric | Value |\n`;
    report += `|--------|-------|\n`;
    report += `| Total Usages | ${plan.totalUsages} |\n`;
    report += `| Auto-fixable | ${plan.autoFixable} |\n`;
    report += `| Manual Required | ${plan.manualRequired} |\n`;
    report += `| Estimated Effort | ${plan.estimatedEffort} |\n\n`;

    report += '## By API\n\n';

    for (const [api, usages] of plan.byApi) {
      const dep = usages[0].deprecation;
      report += `### ${api}\n\n`;
      report += `- **Deprecated in:** ${dep.deprecatedIn}\n`;
      if (dep.removedIn) report += `- **Removed in:** ${dep.removedIn}\n`;
      report += `- **Replacement:** ${dep.replacement}\n`;
      report += `- **Usages:** ${usages.length}\n`;
      report += `- **Auto-fixable:** ${dep.autoFixable ? 'Yes' : 'No'}\n\n`;

      report += '| File | Line | Code |\n';
      report += '|------|------|------|\n';
      usages.slice(0, 5).forEach(u => {
        report += `| ${u.file} | ${u.line} | \`${u.code}\` |\n`;
      });
      if (usages.length > 5) {
        report += `| ... | ... | ${usages.length - 5} more |\n`;
      }
      report += '\n';
    }

    return report;
  }
}

// ============================================
// 5. Auto-Fixer
// ============================================

class DeprecationFixer {
  // Apply auto-fixes
  fix(content: string, usages: DeprecationUsage[]): FixResult {
    let fixed = content;
    let fixedCount = 0;
    const errors: string[] = [];

    // Sort by position (descending) to avoid offset issues
    const sortedUsages = [...usages]
      .filter(u => u.deprecation.autoFixable && u.deprecation.fix)
      .sort((a, b) => b.line - a.line);

    for (const usage of sortedUsages) {
      try {
        const fix = usage.deprecation.fix!;
        const newCode = fix(usage.code);

        if (newCode !== usage.code) {
          fixed = fixed.replace(usage.code, newCode);
          fixedCount++;
        }
      } catch (error: any) {
        errors.push(`Failed to fix ${usage.deprecation.api} at line ${usage.line}: ${error.message}`);
      }
    }

    return {
      content: fixed,
      fixedCount,
      errors,
    };
  }
}

interface FixResult {
  content: string;
  fixedCount: number;
  errors: string[];
}

// ============================================
// 6. Deprecation Handler
// ============================================

class DeprecationHandler {
  private scanner: DeprecationScanner;
  private planner: MigrationPlanner;
  private fixer: DeprecationFixer;

  constructor() {
    this.scanner = new DeprecationScanner();
    this.planner = new MigrationPlanner();
    this.fixer = new DeprecationFixer();
  }

  // Analyze files for deprecations
  analyze(files: Map<string, string>): MigrationPlan {
    console.log(`\n🔍 Scanning ${files.size} files for deprecations...`);

    const allUsages: DeprecationUsage[] = [];

    for (const [file, content] of files) {
      const usages = this.scanner.scan(file, content);
      allUsages.push(...usages);
    }

    console.log(`   Found ${allUsages.length} deprecation usages`);

    return this.planner.createPlan(allUsages);
  }

  // Fix deprecations in content
  fix(file: string, content: string): FixResult {
    const usages = this.scanner.scan(file, content);
    return this.fixer.fix(content, usages);
  }

  // Generate report
  report(plan: MigrationPlan): string {
    return this.planner.generateReport(plan);
  }
}

// ============================================
// 7. Example Usage
// ============================================

function exampleDeprecationHandling() {
  console.log('='.repeat(50));
  console.log('⚠️ DEPRECATION HANDLING');
  console.log('='.repeat(50));

  const handler = new DeprecationHandler();

  const files = new Map<string, string>([
    ['login.spec.ts', `
import { test, expect } from '@playwright/test';

test('login test', async ({ page }) => {
  await page.goto('/login');

  // Deprecated APIs
  const username = await page.$('#username');
  const password = await page.$('#password');
  const buttons = await page.$$('button');

  await username?.fill('admin');
  await password?.fill('secret');

  await page.click('button[type="submit"]');
  await page.waitForTimeout(2000);
  await page.waitForNavigation();
});
`],
  ]);

  // Analyze
  const plan = handler.analyze(files);

  console.log('\n📊 Migration Plan:');
  console.log(`   Total usages: ${plan.totalUsages}`);
  console.log(`   Auto-fixable: ${plan.autoFixable}`);
  console.log(`   Manual required: ${plan.manualRequired}`);
  console.log(`   Estimated effort: ${plan.estimatedEffort}`);

  console.log('\n📋 By API:');
  for (const [api, usages] of plan.byApi) {
    console.log(`   ${api}: ${usages.length} usages`);
  }

  // Fix
  const content = files.get('login.spec.ts')!;
  const result = handler.fix('login.spec.ts', content);

  console.log(`\n✅ Fixed ${result.fixedCount} deprecations`);
  if (result.errors.length > 0) {
    console.log(`   Errors: ${result.errors.join(', ')}`);
  }

  console.log('\n📝 Fixed Content:');
  console.log(result.content);
}

/**
 * EXERCISE:
 * 1. Add version-aware deprecation checking
 * 2. Implement deprecation timeline tracking
 * 3. Create CI integration for deprecation warnings
 * 4. Add custom deprecation rules
 * 5. Implement gradual migration support
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you prioritize deprecation fixes?
 * A1: By removal timeline (urgent first), usage count
 *     (high-impact first), auto-fixability (quick wins),
 *     and business criticality.
 *
 * Q2: How do you handle breaking changes?
 * A2: Create migration plan, fix incrementally, run
 *     tests after each change, and maintain rollback
 *     capability.
 */

/**
 * LEARNING:
 * - Proactive deprecation handling prevents surprises
 * - Auto-fixing accelerates migration
 * - Migration plans enable estimation
 * - Tracking ensures nothing is missed
 *
 * ONE LINER:
 * "Deprecation handling: Stay current, stay stable."
 */

export { DeprecationHandler, DeprecationScanner, MigrationPlanner };
