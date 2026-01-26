/**
 * Lab 1342: Automated Test Updates
 *
 * CONCEPT:
 * Automated test updates apply fixes to test code based on detected
 * issues. An AI agent can update selectors, fix deprecated APIs,
 * and modernize test patterns automatically.
 *
 * BULLET POINTS:
 * - Selector updates: Fix broken locators
 * - API migration: Update deprecated methods
 * - Pattern modernization: Apply best practices
 * - Safe updates: Validate before applying
 * - Rollback support: Undo problematic changes
 *
 * EXAMPLES:
 * - Update page.$() to page.locator()
 * - Fix broken CSS selectors
 * - Migrate to new assertion syntax
 */

// ============================================
// 1. Update Types
// ============================================

interface TestUpdate {
  id: string;
  type: UpdateType;
  file: string;
  line: number;
  original: string;
  replacement: string;
  reason: string;
  confidence: number;
  applied: boolean;
}

type UpdateType =
  | 'selector-fix'
  | 'api-migration'
  | 'assertion-update'
  | 'import-fix'
  | 'pattern-modernization'
  | 'performance-improvement';

interface UpdateResult {
  success: boolean;
  updatesApplied: number;
  errors: string[];
  backup?: string;
}

// ============================================
// 2. Update Rules
// ============================================

interface UpdateRule {
  name: string;
  type: UpdateType;
  pattern: RegExp;
  replacement: string | ((match: string, ...groups: string[]) => string);
  reason: string;
  confidence: number;
}

const UPDATE_RULES: UpdateRule[] = [
  // API Migrations
  {
    name: 'page.$-to-locator',
    type: 'api-migration',
    pattern: /page\.\$\((['"])([^'"]+)\1\)/g,
    replacement: (_, quote, selector) => `page.locator(${quote}${selector}${quote})`,
    reason: 'page.$() is deprecated, use page.locator()',
    confidence: 0.95,
  },
  {
    name: 'page.$$-to-locator-all',
    type: 'api-migration',
    pattern: /page\.\$\$\((['"])([^'"]+)\1\)/g,
    replacement: (_, quote, selector) => `page.locator(${quote}${selector}${quote}).all()`,
    reason: 'page.$$() is deprecated, use page.locator().all()',
    confidence: 0.95,
  },
  {
    name: 'waitForTimeout-warning',
    type: 'pattern-modernization',
    pattern: /await\s+page\.waitForTimeout\((\d+)\)/g,
    replacement: (_, ms) => `await page.waitForSelector('.ready-indicator', { timeout: ${ms} })`,
    reason: 'waitForTimeout is discouraged, use explicit waits',
    confidence: 0.7,
  },
  // Assertion Updates
  {
    name: 'toBeTruthy-to-toBeVisible',
    type: 'assertion-update',
    pattern: /expect\(await\s+(\w+)\.isVisible\(\)\)\.toBeTruthy\(\)/g,
    replacement: (_, locator) => `await expect(${locator}).toBeVisible()`,
    reason: 'Use built-in toBeVisible() assertion',
    confidence: 0.9,
  },
  // Selector Fixes
  {
    name: 'id-selector-optimization',
    type: 'selector-fix',
    pattern: /\[id=['"]([^'"]+)['"]\]/g,
    replacement: (_, id) => `#${id}`,
    reason: 'Use shorthand ID selector',
    confidence: 0.99,
  },
];

// ============================================
// 3. Update Generator
// ============================================

class UpdateGenerator {
  private rules: UpdateRule[];

  constructor(rules: UpdateRule[] = UPDATE_RULES) {
    this.rules = rules;
  }

  // Generate updates for content
  generateUpdates(file: string, content: string): TestUpdate[] {
    const updates: TestUpdate[] = [];
    const lines = content.split('\n');

    for (const rule of this.rules) {
      let match;
      const regex = new RegExp(rule.pattern.source, rule.pattern.flags);

      while ((match = regex.exec(content)) !== null) {
        const lineNumber = content.substring(0, match.index).split('\n').length;
        const original = match[0];

        let replacement: string;
        if (typeof rule.replacement === 'function') {
          replacement = rule.replacement(match[0], ...match.slice(1));
        } else {
          replacement = match[0].replace(rule.pattern, rule.replacement);
        }

        if (original !== replacement) {
          updates.push({
            id: `update-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            type: rule.type,
            file,
            line: lineNumber,
            original,
            replacement,
            reason: rule.reason,
            confidence: rule.confidence,
            applied: false,
          });
        }
      }
    }

    return updates;
  }

  // Add custom rule
  addRule(rule: UpdateRule): void {
    this.rules.push(rule);
  }
}

// ============================================
// 4. Update Applier
// ============================================

class UpdateApplier {
  private backups: Map<string, string> = new Map();

  // Apply updates to content
  applyUpdates(content: string, updates: TestUpdate[]): UpdateResult {
    // Create backup
    const backupId = `backup-${Date.now()}`;
    this.backups.set(backupId, content);

    let updatedContent = content;
    let appliedCount = 0;
    const errors: string[] = [];

    // Sort updates by line number (descending) to avoid offset issues
    const sortedUpdates = [...updates].sort((a, b) => b.line - a.line);

    for (const update of sortedUpdates) {
      try {
        // Only apply high-confidence updates automatically
        if (update.confidence < 0.8) {
          console.log(`   ⏭️ Skipping low-confidence update: ${update.reason}`);
          continue;
        }

        const before = updatedContent;
        updatedContent = updatedContent.replace(update.original, update.replacement);

        if (before !== updatedContent) {
          update.applied = true;
          appliedCount++;
          console.log(`   ✅ Applied: ${update.type} at line ${update.line}`);
        }
      } catch (error: any) {
        errors.push(`Failed to apply update at line ${update.line}: ${error.message}`);
      }
    }

    return {
      success: errors.length === 0,
      updatesApplied: appliedCount,
      errors,
      backup: backupId,
    };
  }

  // Rollback to backup
  rollback(backupId: string): string | null {
    return this.backups.get(backupId) || null;
  }

  // Validate updates don't break syntax
  validateUpdates(content: string, updates: TestUpdate[]): ValidationResult {
    const issues: string[] = [];

    for (const update of updates) {
      // Check for balanced brackets
      const openBrackets = (update.replacement.match(/[({[]/g) || []).length;
      const closeBrackets = (update.replacement.match(/[)}\]]/g) || []).length;

      if (openBrackets !== closeBrackets) {
        issues.push(`Unbalanced brackets in update at line ${update.line}`);
      }

      // Check for unclosed strings
      const quotes = (update.replacement.match(/['"]/g) || []).length;
      if (quotes % 2 !== 0) {
        issues.push(`Unclosed string in update at line ${update.line}`);
      }
    }

    return {
      valid: issues.length === 0,
      issues,
    };
  }
}

interface ValidationResult {
  valid: boolean;
  issues: string[];
}

// ============================================
// 5. Test Updater
// ============================================

class TestUpdater {
  private generator: UpdateGenerator;
  private applier: UpdateApplier;

  constructor() {
    this.generator = new UpdateGenerator();
    this.applier = new UpdateApplier();
  }

  // Update test file
  update(file: string, content: string): { content: string; result: UpdateResult } {
    console.log(`\n🔧 Updating: ${file}`);

    // Generate updates
    const updates = this.generator.generateUpdates(file, content);
    console.log(`   Found ${updates.length} potential updates`);

    if (updates.length === 0) {
      return {
        content,
        result: { success: true, updatesApplied: 0, errors: [] },
      };
    }

    // Validate updates
    const validation = this.applier.validateUpdates(content, updates);
    if (!validation.valid) {
      console.log(`   ⚠️ Validation issues: ${validation.issues.join(', ')}`);
    }

    // Apply updates
    const result = this.applier.applyUpdates(content, updates);

    // Get updated content
    const updatedContent = updates.reduce((c, u) => {
      if (u.applied) {
        return c.replace(u.original, u.replacement);
      }
      return c;
    }, content);

    return { content: updatedContent, result };
  }

  // Preview updates without applying
  preview(file: string, content: string): TestUpdate[] {
    return this.generator.generateUpdates(file, content);
  }
}

// ============================================
// 6. Example Usage
// ============================================

function exampleTestUpdates() {
  console.log('='.repeat(50));
  console.log('🔄 AUTOMATED TEST UPDATES');
  console.log('='.repeat(50));

  const updater = new TestUpdater();

  const oldTestContent = `
import { test, expect } from '@playwright/test';

test('login test', async ({ page }) => {
  await page.goto('/login');

  // Old selector syntax
  const username = await page.$('#username');
  const password = await page.$('[id="password"]');

  await username?.fill('admin');
  await password?.fill('secret');

  await page.click('button[type="submit"]');
  await page.waitForTimeout(2000);

  // Old assertion pattern
  expect(await page.locator('.dashboard').isVisible()).toBeTruthy();
});
`;

  // Preview updates
  const updates = updater.preview('login.spec.ts', oldTestContent);

  console.log('\n📋 Proposed Updates:');
  updates.forEach(u => {
    console.log(`\n   [${u.type}] Line ${u.line}`);
    console.log(`   Reason: ${u.reason}`);
    console.log(`   Confidence: ${(u.confidence * 100).toFixed(0)}%`);
    console.log(`   Before: ${u.original}`);
    console.log(`   After:  ${u.replacement}`);
  });

  // Apply updates
  const { content: updated, result } = updater.update('login.spec.ts', oldTestContent);

  console.log('\n📊 Update Results:');
  console.log(`   Applied: ${result.updatesApplied}`);
  console.log(`   Errors: ${result.errors.length}`);

  console.log('\n📝 Updated Content:');
  console.log(updated);
}

/**
 * EXERCISE:
 * 1. Add selector healing with AI
 * 2. Implement batch updates across files
 * 3. Create update preview UI
 * 4. Add git integration for commits
 * 5. Implement update scheduling
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you ensure updates don't break tests?
 * A1: Validate syntax, run tests after updates, use
 *     confidence thresholds, and maintain rollback
 *     capability for quick recovery.
 *
 * Q2: How do you handle complex refactoring?
 * A2: Break into smaller updates, use AST for accuracy,
 *     preserve formatting, and test incrementally.
 */

/**
 * LEARNING:
 * - Automated updates reduce maintenance burden
 * - Confidence scores enable safe automation
 * - Validation prevents breaking changes
 * - Rollback ensures recoverability
 *
 * ONE LINER:
 * "Test updates: Automate the tedious, focus on value."
 */

export { TestUpdater, UpdateGenerator, UpdateApplier };
