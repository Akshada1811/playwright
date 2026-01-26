/**
 * Lab 1340: Test Maintenance Agents Introduction
 *
 * CONCEPT:
 * Test maintenance agents automate the tedious work of keeping tests
 * up-to-date as applications evolve. They detect changes, suggest
 * updates, and can automatically fix common maintenance issues.
 *
 * BULLET POINTS:
 * - Change detection: Monitor app and test changes
 * - Impact analysis: Identify affected tests
 * - Auto-update: Fix selectors and assertions
 * - Health monitoring: Track test quality metrics
 * - Proactive maintenance: Prevent issues before they occur
 *
 * EXAMPLES:
 * - Auto-update selectors when UI changes
 * - Detect and fix deprecated API usage
 * - Suggest test improvements based on patterns
 */

// ============================================
// 1. Maintenance Types
// ============================================

interface MaintenanceIssue {
  id: string;
  type: MaintenanceType;
  severity: 'critical' | 'high' | 'medium' | 'low';
  testFile: string;
  line?: number;
  description: string;
  suggestedFix?: string;
  autoFixable: boolean;
}

type MaintenanceType =
  | 'broken-selector'
  | 'deprecated-api'
  | 'flaky-test'
  | 'slow-test'
  | 'duplicate-code'
  | 'missing-assertion'
  | 'outdated-dependency'
  | 'code-smell';

interface TestHealth {
  testId: string;
  file: string;
  healthScore: number; // 0-100
  issues: MaintenanceIssue[];
  lastUpdated: Date;
  metrics: {
    passRate: number;
    avgDuration: number;
    flakinessScore: number;
    codeQuality: number;
  };
}

// ============================================
// 2. Maintenance Scanner
// ============================================

class MaintenanceScanner {
  private issues: MaintenanceIssue[] = [];

  // Scan test file for issues
  async scanFile(filePath: string, content: string): Promise<MaintenanceIssue[]> {
    const fileIssues: MaintenanceIssue[] = [];

    // Check for deprecated APIs
    fileIssues.push(...this.checkDeprecatedAPIs(filePath, content));

    // Check for code smells
    fileIssues.push(...this.checkCodeSmells(filePath, content));

    // Check for missing assertions
    fileIssues.push(...this.checkMissingAssertions(filePath, content));

    // Check for hardcoded values
    fileIssues.push(...this.checkHardcodedValues(filePath, content));

    this.issues.push(...fileIssues);
    return fileIssues;
  }

  private checkDeprecatedAPIs(file: string, content: string): MaintenanceIssue[] {
    const issues: MaintenanceIssue[] = [];
    const deprecatedPatterns = [
      { pattern: /page\.waitForTimeout\(/g, replacement: 'page.waitForSelector or explicit waits', api: 'waitForTimeout' },
      { pattern: /page\.\$\(/g, replacement: 'page.locator()', api: 'page.$()' },
      { pattern: /page\.\$\$\(/g, replacement: 'page.locator().all()', api: 'page.$$()' },
      { pattern: /elementHandle\.click\(/g, replacement: 'locator.click()', api: 'elementHandle methods' },
    ];

    for (const { pattern, replacement, api } of deprecatedPatterns) {
      const matches = content.match(pattern);
      if (matches) {
        issues.push({
          id: `dep-${Date.now()}-${Math.random()}`,
          type: 'deprecated-api',
          severity: 'medium',
          testFile: file,
          description: `Deprecated API: ${api}`,
          suggestedFix: `Replace with ${replacement}`,
          autoFixable: true,
        });
      }
    }

    return issues;
  }

  private checkCodeSmells(file: string, content: string): MaintenanceIssue[] {
    const issues: MaintenanceIssue[] = [];

    // Check for magic numbers
    const magicNumbers = content.match(/setTimeout\(\s*\w+\s*,\s*\d{4,}\s*\)/g);
    if (magicNumbers) {
      issues.push({
        id: `smell-${Date.now()}`,
        type: 'code-smell',
        severity: 'low',
        testFile: file,
        description: 'Magic numbers in timeouts',
        suggestedFix: 'Extract timeout values to constants',
        autoFixable: false,
      });
    }

    // Check for long test files
    const lines = content.split('\n').length;
    if (lines > 500) {
      issues.push({
        id: `smell-${Date.now()}`,
        type: 'code-smell',
        severity: 'medium',
        testFile: file,
        description: `Test file too long (${lines} lines)`,
        suggestedFix: 'Split into smaller, focused test files',
        autoFixable: false,
      });
    }

    return issues;
  }

  private checkMissingAssertions(file: string, content: string): MaintenanceIssue[] {
    const issues: MaintenanceIssue[] = [];

    // Find test blocks without assertions
    const testBlocks = content.match(/test\([^)]+,\s*async[^{]*\{[^}]*\}/g) || [];

    for (const block of testBlocks) {
      if (!block.includes('expect') && !block.includes('assert')) {
        issues.push({
          id: `assert-${Date.now()}`,
          type: 'missing-assertion',
          severity: 'high',
          testFile: file,
          description: 'Test block without assertions',
          suggestedFix: 'Add expect() assertions to verify behavior',
          autoFixable: false,
        });
      }
    }

    return issues;
  }

  private checkHardcodedValues(file: string, content: string): MaintenanceIssue[] {
    const issues: MaintenanceIssue[] = [];

    // Check for hardcoded URLs
    if (content.match(/https?:\/\/localhost:\d+/g)) {
      issues.push({
        id: `hardcode-${Date.now()}`,
        type: 'code-smell',
        severity: 'medium',
        testFile: file,
        description: 'Hardcoded localhost URLs',
        suggestedFix: 'Use environment variables or config',
        autoFixable: true,
      });
    }

    // Check for hardcoded credentials
    if (content.match(/password\s*[:=]\s*['"][^'"]+['"]/gi)) {
      issues.push({
        id: `hardcode-${Date.now()}`,
        type: 'code-smell',
        severity: 'critical',
        testFile: file,
        description: 'Hardcoded credentials detected',
        suggestedFix: 'Use environment variables or secrets manager',
        autoFixable: false,
      });
    }

    return issues;
  }

  getIssues(): MaintenanceIssue[] {
    return [...this.issues];
  }

  getIssuesBySeverity(severity: MaintenanceIssue['severity']): MaintenanceIssue[] {
    return this.issues.filter(i => i.severity === severity);
  }
}

// ============================================
// 3. Health Calculator
// ============================================

class TestHealthCalculator {
  calculateHealth(
    issues: MaintenanceIssue[],
    metrics: TestHealth['metrics']
  ): number {
    let score = 100;

    // Deduct for issues
    for (const issue of issues) {
      switch (issue.severity) {
        case 'critical': score -= 20; break;
        case 'high': score -= 10; break;
        case 'medium': score -= 5; break;
        case 'low': score -= 2; break;
      }
    }

    // Deduct for poor metrics
    if (metrics.passRate < 0.9) score -= (0.9 - metrics.passRate) * 50;
    if (metrics.flakinessScore > 0.1) score -= metrics.flakinessScore * 30;
    if (metrics.codeQuality < 0.7) score -= (0.7 - metrics.codeQuality) * 20;

    return Math.max(0, Math.min(100, score));
  }

  getHealthStatus(score: number): string {
    if (score >= 90) return '🟢 Excellent';
    if (score >= 70) return '🟡 Good';
    if (score >= 50) return '🟠 Needs Attention';
    return '🔴 Critical';
  }
}

// ============================================
// 4. Example Usage
// ============================================

async function exampleMaintenanceIntro() {
  console.log('='.repeat(50));
  console.log('🔧 TEST MAINTENANCE AGENT INTRO');
  console.log('='.repeat(50));

  const scanner = new MaintenanceScanner();
  const healthCalc = new TestHealthCalculator();

  // Sample test content
  const testContent = `
    import { test, expect } from '@playwright/test';

    test('login test', async ({ page }) => {
      await page.goto('http://localhost:3000/login');
      await page.waitForTimeout(2000);
      await page.$('#username').then(el => el?.fill('admin'));
      await page.$('#password').then(el => el?.fill('password123'));
      await page.click('button[type="submit"]');
    });
  `;

  const issues = await scanner.scanFile('login.spec.ts', testContent);

  console.log('\n📋 Scan Results:');
  console.log(`   Found ${issues.length} issues\n`);

  issues.forEach(issue => {
    const icon = issue.severity === 'critical' ? '🔴' :
                 issue.severity === 'high' ? '🟠' :
                 issue.severity === 'medium' ? '🟡' : '🟢';
    console.log(`   ${icon} [${issue.type}] ${issue.description}`);
    if (issue.suggestedFix) {
      console.log(`      Fix: ${issue.suggestedFix}`);
    }
  });

  const health = healthCalc.calculateHealth(issues, {
    passRate: 0.85,
    avgDuration: 5000,
    flakinessScore: 0.15,
    codeQuality: 0.6,
  });

  console.log(`\n📊 Test Health: ${health.toFixed(0)}/100 ${healthCalc.getHealthStatus(health)}`);
}

/**
 * EXERCISE:
 * 1. Add more code smell detectors
 * 2. Implement auto-fix for common issues
 * 3. Create maintenance dashboard
 * 4. Add trend tracking over time
 * 5. Implement priority-based fix suggestions
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What are the most common test maintenance issues?
 * A1: Broken selectors, deprecated APIs, flaky tests,
 *     hardcoded values, missing assertions, and
 *     outdated dependencies.
 *
 * Q2: How do you prioritize maintenance work?
 * A2: By severity (critical first), impact (most-used tests),
 *     auto-fixability (quick wins), and business value
 *     (critical user flows).
 */

/**
 * LEARNING:
 * - Proactive maintenance prevents failures
 * - Health scores enable prioritization
 * - Auto-detection reduces manual review
 * - Suggested fixes accelerate resolution
 *
 * ONE LINER:
 * "Maintenance agents: Keep tests healthy automatically."
 */

export { MaintenanceScanner, TestHealthCalculator };
