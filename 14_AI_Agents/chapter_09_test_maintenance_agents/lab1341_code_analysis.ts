/**
 * Lab 1341: Test Code Analysis
 *
 * CONCEPT:
 * Code analysis for test maintenance involves parsing test files,
 * understanding their structure, and identifying patterns that
 * indicate potential issues or improvement opportunities.
 *
 * BULLET POINTS:
 * - AST parsing: Understand code structure
 * - Pattern detection: Find common issues
 * - Complexity analysis: Identify overly complex tests
 * - Dependency mapping: Track test dependencies
 * - Quality metrics: Measure test code quality
 *
 * EXAMPLES:
 * - Detect duplicate test logic
 * - Find unused page objects
 * - Identify complex test setups
 */

// ============================================
// 1. Analysis Types
// ============================================

interface TestFileAnalysis {
  file: string;
  tests: TestInfo[];
  imports: ImportInfo[];
  pageObjects: PageObjectUsage[];
  complexity: ComplexityMetrics;
  issues: AnalysisIssue[];
}

interface TestInfo {
  name: string;
  line: number;
  assertions: number;
  steps: number;
  hasSetup: boolean;
  hasTeardown: boolean;
  tags: string[];
}

interface ImportInfo {
  module: string;
  imports: string[];
  used: boolean;
}

interface PageObjectUsage {
  name: string;
  methods: string[];
  usageCount: number;
}

interface ComplexityMetrics {
  cyclomaticComplexity: number;
  linesOfCode: number;
  testCount: number;
  avgAssertionsPerTest: number;
  avgStepsPerTest: number;
}

interface AnalysisIssue {
  type: string;
  severity: 'error' | 'warning' | 'info';
  message: string;
  line?: number;
  suggestion?: string;
}

// ============================================
// 2. Code Parser
// ============================================

class TestCodeParser {
  // Parse test file content
  parse(content: string): ParsedTestFile {
    const lines = content.split('\n');

    return {
      imports: this.parseImports(content),
      tests: this.parseTests(content, lines),
      functions: this.parseFunctions(content),
      classes: this.parseClasses(content),
    };
  }

  private parseImports(content: string): ImportInfo[] {
    const imports: ImportInfo[] = [];
    const importRegex = /import\s+\{([^}]+)\}\s+from\s+['"]([^'"]+)['"]/g;

    let match;
    while ((match = importRegex.exec(content)) !== null) {
      const importedItems = match[1].split(',').map(s => s.trim());
      imports.push({
        module: match[2],
        imports: importedItems,
        used: importedItems.some(item =>
          content.split(match[0]).slice(1).join('').includes(item)
        ),
      });
    }

    return imports;
  }

  private parseTests(content: string, lines: string[]): TestInfo[] {
    const tests: TestInfo[] = [];
    const testRegex = /test\s*\(\s*['"]([^'"]+)['"]/g;

    let match;
    while ((match = testRegex.exec(content)) !== null) {
      const lineNumber = content.substring(0, match.index).split('\n').length;
      const testBlock = this.extractTestBlock(content, match.index);

      tests.push({
        name: match[1],
        line: lineNumber,
        assertions: (testBlock.match(/expect\(/g) || []).length,
        steps: (testBlock.match(/await\s+/g) || []).length,
        hasSetup: testBlock.includes('beforeEach') || testBlock.includes('test.beforeEach'),
        hasTeardown: testBlock.includes('afterEach') || testBlock.includes('test.afterEach'),
        tags: this.extractTags(match[1]),
      });
    }

    return tests;
  }

  private extractTestBlock(content: string, startIndex: number): string {
    let braceCount = 0;
    let started = false;
    let endIndex = startIndex;

    for (let i = startIndex; i < content.length; i++) {
      if (content[i] === '{') {
        braceCount++;
        started = true;
      } else if (content[i] === '}') {
        braceCount--;
        if (started && braceCount === 0) {
          endIndex = i;
          break;
        }
      }
    }

    return content.substring(startIndex, endIndex + 1);
  }

  private extractTags(testName: string): string[] {
    const tagMatch = testName.match(/@(\w+)/g);
    return tagMatch ? tagMatch.map(t => t.substring(1)) : [];
  }

  private parseFunctions(content: string): string[] {
    const functions: string[] = [];
    const funcRegex = /(?:async\s+)?function\s+(\w+)|const\s+(\w+)\s*=\s*(?:async\s*)?\(/g;

    let match;
    while ((match = funcRegex.exec(content)) !== null) {
      functions.push(match[1] || match[2]);
    }

    return functions;
  }

  private parseClasses(content: string): string[] {
    const classes: string[] = [];
    const classRegex = /class\s+(\w+)/g;

    let match;
    while ((match = classRegex.exec(content)) !== null) {
      classes.push(match[1]);
    }

    return classes;
  }
}

interface ParsedTestFile {
  imports: ImportInfo[];
  tests: TestInfo[];
  functions: string[];
  classes: string[];
}

// ============================================
// 3. Complexity Analyzer
// ============================================

class ComplexityAnalyzer {
  analyze(content: string, parsed: ParsedTestFile): ComplexityMetrics {
    const lines = content.split('\n');
    const codeLines = lines.filter(l => l.trim() && !l.trim().startsWith('//'));

    const totalAssertions = parsed.tests.reduce((sum, t) => sum + t.assertions, 0);
    const totalSteps = parsed.tests.reduce((sum, t) => sum + t.steps, 0);

    return {
      cyclomaticComplexity: this.calculateCyclomaticComplexity(content),
      linesOfCode: codeLines.length,
      testCount: parsed.tests.length,
      avgAssertionsPerTest: parsed.tests.length > 0 ? totalAssertions / parsed.tests.length : 0,
      avgStepsPerTest: parsed.tests.length > 0 ? totalSteps / parsed.tests.length : 0,
    };
  }

  private calculateCyclomaticComplexity(content: string): number {
    // Count decision points
    const decisions = [
      /\bif\s*\(/g,
      /\belse\s+if\s*\(/g,
      /\bwhile\s*\(/g,
      /\bfor\s*\(/g,
      /\bcase\s+/g,
      /\bcatch\s*\(/g,
      /\?\s*[^:]+\s*:/g, // ternary
      /&&/g,
      /\|\|/g,
    ];

    let complexity = 1; // Base complexity
    for (const pattern of decisions) {
      const matches = content.match(pattern);
      if (matches) complexity += matches.length;
    }

    return complexity;
  }
}

// ============================================
// 4. Issue Detector
// ============================================

class IssueDetector {
  detect(content: string, parsed: ParsedTestFile, metrics: ComplexityMetrics): AnalysisIssue[] {
    const issues: AnalysisIssue[] = [];

    // Check for unused imports
    for (const imp of parsed.imports) {
      if (!imp.used) {
        issues.push({
          type: 'unused-import',
          severity: 'warning',
          message: `Unused import from '${imp.module}'`,
          suggestion: 'Remove unused imports',
        });
      }
    }

    // Check for tests without assertions
    for (const test of parsed.tests) {
      if (test.assertions === 0) {
        issues.push({
          type: 'no-assertions',
          severity: 'error',
          message: `Test '${test.name}' has no assertions`,
          line: test.line,
          suggestion: 'Add expect() assertions',
        });
      }
    }

    // Check for high complexity
    if (metrics.cyclomaticComplexity > 20) {
      issues.push({
        type: 'high-complexity',
        severity: 'warning',
        message: `High cyclomatic complexity: ${metrics.cyclomaticComplexity}`,
        suggestion: 'Consider splitting into smaller functions',
      });
    }

    // Check for too many steps per test
    for (const test of parsed.tests) {
      if (test.steps > 15) {
        issues.push({
          type: 'long-test',
          severity: 'warning',
          message: `Test '${test.name}' has ${test.steps} steps`,
          line: test.line,
          suggestion: 'Consider breaking into smaller tests',
        });
      }
    }

    // Check for hardcoded waits
    if (content.includes('waitForTimeout')) {
      issues.push({
        type: 'hardcoded-wait',
        severity: 'warning',
        message: 'Hardcoded timeout detected',
        suggestion: 'Use explicit waits instead',
      });
    }

    return issues;
  }
}

// ============================================
// 5. Code Analyzer
// ============================================

class TestCodeAnalyzer {
  private parser: TestCodeParser;
  private complexityAnalyzer: ComplexityAnalyzer;
  private issueDetector: IssueDetector;

  constructor() {
    this.parser = new TestCodeParser();
    this.complexityAnalyzer = new ComplexityAnalyzer();
    this.issueDetector = new IssueDetector();
  }

  analyze(file: string, content: string): TestFileAnalysis {
    const parsed = this.parser.parse(content);
    const complexity = this.complexityAnalyzer.analyze(content, parsed);
    const issues = this.issueDetector.detect(content, parsed, complexity);

    return {
      file,
      tests: parsed.tests,
      imports: parsed.imports,
      pageObjects: this.detectPageObjects(content, parsed),
      complexity,
      issues,
    };
  }

  private detectPageObjects(content: string, parsed: ParsedTestFile): PageObjectUsage[] {
    const pageObjects: PageObjectUsage[] = [];

    // Find page object patterns
    for (const cls of parsed.classes) {
      if (cls.endsWith('Page') || cls.endsWith('Component')) {
        const methodRegex = new RegExp(`${cls}\\.\\w+`, 'g');
        const matches = content.match(methodRegex) || [];

        pageObjects.push({
          name: cls,
          methods: [...new Set(matches.map(m => m.split('.')[1]))],
          usageCount: matches.length,
        });
      }
    }

    return pageObjects;
  }
}

// ============================================
// 6. Example Usage
// ============================================

function exampleCodeAnalysis() {
  console.log('='.repeat(50));
  console.log('🔍 TEST CODE ANALYSIS');
  console.log('='.repeat(50));

  const analyzer = new TestCodeAnalyzer();

  const testContent = `
import { test, expect } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';
import { unused } from './utils';

test('should login successfully', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.fillUsername('admin');
  await loginPage.fillPassword('password');
  await loginPage.submit();
  await page.waitForTimeout(2000);
  expect(await page.title()).toBe('Dashboard');
});

test('should show error on invalid login', async ({ page }) => {
  await page.goto('/login');
  await page.fill('#username', 'invalid');
  await page.fill('#password', 'wrong');
  await page.click('button[type="submit"]');
});
`;

  const analysis = analyzer.analyze('login.spec.ts', testContent);

  console.log('\n📊 Analysis Results:');
  console.log(`   File: ${analysis.file}`);
  console.log(`   Tests: ${analysis.tests.length}`);
  console.log(`   Complexity: ${analysis.complexity.cyclomaticComplexity}`);
  console.log(`   Lines of Code: ${analysis.complexity.linesOfCode}`);

  console.log('\n📋 Tests:');
  analysis.tests.forEach(t => {
    console.log(`   - ${t.name} (${t.assertions} assertions, ${t.steps} steps)`);
  });

  console.log('\n⚠️ Issues:');
  analysis.issues.forEach(i => {
    const icon = i.severity === 'error' ? '❌' : i.severity === 'warning' ? '⚠️' : 'ℹ️';
    console.log(`   ${icon} ${i.message}`);
    if (i.suggestion) console.log(`      → ${i.suggestion}`);
  });
}

/**
 * EXERCISE:
 * 1. Add AST-based parsing for accuracy
 * 2. Implement duplicate code detection
 * 3. Add test coverage analysis
 * 4. Create dependency graph visualization
 * 5. Implement code quality scoring
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: Why use AST parsing over regex?
 * A1: AST parsing is more accurate, handles edge cases,
 *     understands code structure, and doesn't break on
 *     complex patterns like nested strings.
 *
 * Q2: How do you detect duplicate test logic?
 * A2: Compare test blocks for similarity, use hashing
 *     for quick comparison, and analyze common patterns
 *     that could be extracted to helpers.
 */

/**
 * LEARNING:
 * - Code analysis enables automated maintenance
 * - Complexity metrics guide refactoring
 * - Issue detection prevents problems
 * - Quality metrics track improvement
 *
 * ONE LINER:
 * "Code analysis: Understand tests to improve them."
 */

export { TestCodeAnalyzer, TestCodeParser, ComplexityAnalyzer };
