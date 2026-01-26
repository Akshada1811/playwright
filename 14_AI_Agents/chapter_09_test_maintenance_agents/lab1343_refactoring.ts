/**
 * Lab 1343: Test Code Refactoring
 *
 * CONCEPT:
 * AI-assisted refactoring improves test code structure without
 * changing behavior. It identifies patterns that can be extracted,
 * simplified, or reorganized for better maintainability.
 *
 * BULLET POINTS:
 * - Extract helpers: Common code to reusable functions
 * - Page objects: UI interactions to page classes
 * - Test data: Hardcoded values to fixtures
 * - Assertions: Complex checks to custom matchers
 * - Structure: Organize tests logically
 *
 * EXAMPLES:
 * - Extract login steps to helper function
 * - Create page object from repeated selectors
 * - Move test data to fixtures
 */

// ============================================
// 1. Refactoring Types
// ============================================

interface RefactoringOpportunity {
  id: string;
  type: RefactoringType;
  description: string;
  files: string[];
  codeBlocks: CodeBlock[];
  suggestedRefactoring: string;
  impact: 'high' | 'medium' | 'low';
  effort: 'high' | 'medium' | 'low';
}

type RefactoringType =
  | 'extract-helper'
  | 'create-page-object'
  | 'extract-fixture'
  | 'create-custom-matcher'
  | 'consolidate-tests'
  | 'split-large-test';

interface CodeBlock {
  file: string;
  startLine: number;
  endLine: number;
  content: string;
}

// ============================================
// 2. Duplicate Detector
// ============================================

class DuplicateDetector {
  private minSimilarity = 0.8;

  // Find duplicate code blocks
  findDuplicates(files: Map<string, string>): DuplicateGroup[] {
    const blocks: CodeBlock[] = [];

    // Extract code blocks from all files
    for (const [file, content] of files) {
      blocks.push(...this.extractBlocks(file, content));
    }

    // Find similar blocks
    const groups: DuplicateGroup[] = [];
    const processed = new Set<string>();

    for (let i = 0; i < blocks.length; i++) {
      if (processed.has(`${blocks[i].file}:${blocks[i].startLine}`)) continue;

      const similar: CodeBlock[] = [blocks[i]];

      for (let j = i + 1; j < blocks.length; j++) {
        if (this.calculateSimilarity(blocks[i].content, blocks[j].content) >= this.minSimilarity) {
          similar.push(blocks[j]);
          processed.add(`${blocks[j].file}:${blocks[j].startLine}`);
        }
      }

      if (similar.length > 1) {
        groups.push({
          blocks: similar,
          similarity: this.calculateSimilarity(similar[0].content, similar[1].content),
        });
      }
    }

    return groups;
  }

  private extractBlocks(file: string, content: string): CodeBlock[] {
    const blocks: CodeBlock[] = [];
    const lines = content.split('\n');

    // Extract test blocks
    let inTest = false;
    let blockStart = 0;
    let blockContent: string[] = [];
    let braceCount = 0;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      if (line.includes('test(') || line.includes('it(')) {
        inTest = true;
        blockStart = i + 1;
        blockContent = [line];
        braceCount = (line.match(/{/g) || []).length - (line.match(/}/g) || []).length;
      } else if (inTest) {
        blockContent.push(line);
        braceCount += (line.match(/{/g) || []).length - (line.match(/}/g) || []).length;

        if (braceCount === 0) {
          blocks.push({
            file,
            startLine: blockStart,
            endLine: i + 1,
            content: blockContent.join('\n'),
          });
          inTest = false;
          blockContent = [];
        }
      }
    }

    return blocks;
  }

  private calculateSimilarity(a: string, b: string): number {
    // Normalize code for comparison
    const normalizeCode = (code: string) =>
      code.replace(/\s+/g, ' ').replace(/['"`]/g, '"').trim();

    const normA = normalizeCode(a);
    const normB = normalizeCode(b);

    // Simple Jaccard similarity on tokens
    const tokensA = new Set(normA.split(/\W+/));
    const tokensB = new Set(normB.split(/\W+/));

    const intersection = new Set([...tokensA].filter(x => tokensB.has(x)));
    const union = new Set([...tokensA, ...tokensB]);

    return intersection.size / union.size;
  }
}

interface DuplicateGroup {
  blocks: CodeBlock[];
  similarity: number;
}

// ============================================
// 3. Refactoring Suggester
// ============================================

class RefactoringSuggester {
  // Suggest refactorings based on analysis
  suggest(duplicates: DuplicateGroup[], files: Map<string, string>): RefactoringOpportunity[] {
    const opportunities: RefactoringOpportunity[] = [];

    // Suggest helper extraction for duplicates
    for (const group of duplicates) {
      if (group.blocks.length >= 2) {
        opportunities.push(this.suggestHelperExtraction(group));
      }
    }

    // Suggest page objects for repeated selectors
    for (const [file, content] of files) {
      const pageObjectOpp = this.suggestPageObject(file, content);
      if (pageObjectOpp) opportunities.push(pageObjectOpp);
    }

    // Suggest splitting large tests
    for (const [file, content] of files) {
      const splitOpp = this.suggestTestSplit(file, content);
      if (splitOpp) opportunities.push(splitOpp);
    }

    return opportunities;
  }

  private suggestHelperExtraction(group: DuplicateGroup): RefactoringOpportunity {
    const commonCode = this.extractCommonPattern(group.blocks);

    return {
      id: `refactor-${Date.now()}`,
      type: 'extract-helper',
      description: `Extract common code to helper function (${group.blocks.length} occurrences)`,
      files: [...new Set(group.blocks.map(b => b.file))],
      codeBlocks: group.blocks,
      suggestedRefactoring: `
// Create helper function
async function performCommonAction(page: Page) {
${commonCode.split('\n').map(l => '  ' + l).join('\n')}
}

// Replace duplicates with:
await performCommonAction(page);
`,
      impact: 'high',
      effort: 'low',
    };
  }

  private extractCommonPattern(blocks: CodeBlock[]): string {
    // Return first block as template (simplified)
    return blocks[0].content
      .split('\n')
      .filter(l => l.includes('await') || l.includes('expect'))
      .join('\n');
  }

  private suggestPageObject(file: string, content: string): RefactoringOpportunity | null {
    // Find repeated selectors
    const selectorPattern = /page\.locator\(['"]([^'"]+)['"]\)/g;
    const selectors: string[] = [];

    let match;
    while ((match = selectorPattern.exec(content)) !== null) {
      selectors.push(match[1]);
    }

    // Count occurrences
    const counts = new Map<string, number>();
    selectors.forEach(s => counts.set(s, (counts.get(s) || 0) + 1));

    const repeated = [...counts.entries()].filter(([_, count]) => count >= 3);

    if (repeated.length >= 3) {
      return {
        id: `refactor-po-${Date.now()}`,
        type: 'create-page-object',
        description: `Create page object for ${repeated.length} repeated selectors`,
        files: [file],
        codeBlocks: [],
        suggestedRefactoring: this.generatePageObject(repeated),
        impact: 'high',
        effort: 'medium',
      };
    }

    return null;
  }

  private generatePageObject(selectors: [string, number][]): string {
    const className = 'GeneratedPage';
    const methods = selectors.map(([selector]) => {
      const name = this.selectorToMethodName(selector);
      return `  get ${name}() { return this.page.locator('${selector}'); }`;
    });

    return `
class ${className} {
  constructor(private page: Page) {}

${methods.join('\n')}
}
`;
  }

  private selectorToMethodName(selector: string): string {
    // Convert selector to camelCase method name
    return selector
      .replace(/[#.\[\]='"]/g, ' ')
      .trim()
      .split(/\s+/)
      .map((word, i) => i === 0 ? word.toLowerCase() : word.charAt(0).toUpperCase() + word.slice(1))
      .join('');
  }

  private suggestTestSplit(file: string, content: string): RefactoringOpportunity | null {
    const testPattern = /test\([^)]+,\s*async[^{]*\{/g;
    const tests: { start: number; length: number }[] = [];

    let match;
    while ((match = testPattern.exec(content)) !== null) {
      // Estimate test length
      const testStart = match.index;
      let braceCount = 1;
      let i = testStart + match[0].length;

      while (i < content.length && braceCount > 0) {
        if (content[i] === '{') braceCount++;
        if (content[i] === '}') braceCount--;
        i++;
      }

      tests.push({ start: testStart, length: i - testStart });
    }

    const longTests = tests.filter(t => t.length > 2000);

    if (longTests.length > 0) {
      return {
        id: `refactor-split-${Date.now()}`,
        type: 'split-large-test',
        description: `Split ${longTests.length} large test(s) into smaller focused tests`,
        files: [file],
        codeBlocks: [],
        suggestedRefactoring: 'Break large tests into smaller, focused test cases',
        impact: 'medium',
        effort: 'medium',
      };
    }

    return null;
  }
}

// ============================================
// 4. Refactoring Engine
// ============================================

class RefactoringEngine {
  private duplicateDetector: DuplicateDetector;
  private suggester: RefactoringSuggester;

  constructor() {
    this.duplicateDetector = new DuplicateDetector();
    this.suggester = new RefactoringSuggester();
  }

  // Analyze and suggest refactorings
  analyze(files: Map<string, string>): RefactoringOpportunity[] {
    console.log(`\n🔍 Analyzing ${files.size} files for refactoring opportunities...`);

    // Find duplicates
    const duplicates = this.duplicateDetector.findDuplicates(files);
    console.log(`   Found ${duplicates.length} duplicate code groups`);

    // Generate suggestions
    const opportunities = this.suggester.suggest(duplicates, files);

    // Sort by impact
    opportunities.sort((a, b) => {
      const impactOrder = { high: 0, medium: 1, low: 2 };
      return impactOrder[a.impact] - impactOrder[b.impact];
    });

    return opportunities;
  }
}

// ============================================
// 5. Example Usage
// ============================================

function exampleRefactoring() {
  console.log('='.repeat(50));
  console.log('🔧 TEST CODE REFACTORING');
  console.log('='.repeat(50));

  const engine = new RefactoringEngine();

  const files = new Map<string, string>([
    ['login.spec.ts', `
test('login success', async ({ page }) => {
  await page.goto('/login');
  await page.locator('#username').fill('admin');
  await page.locator('#password').fill('secret');
  await page.locator('button[type="submit"]').click();
  await expect(page.locator('.dashboard')).toBeVisible();
});

test('login failure', async ({ page }) => {
  await page.goto('/login');
  await page.locator('#username').fill('invalid');
  await page.locator('#password').fill('wrong');
  await page.locator('button[type="submit"]').click();
  await expect(page.locator('.error')).toBeVisible();
});
`],
    ['signup.spec.ts', `
test('signup flow', async ({ page }) => {
  await page.goto('/signup');
  await page.locator('#username').fill('newuser');
  await page.locator('#password').fill('password123');
  await page.locator('button[type="submit"]').click();
});
`],
  ]);

  const opportunities = engine.analyze(files);

  console.log(`\n📋 Refactoring Opportunities: ${opportunities.length}`);

  opportunities.forEach((opp, i) => {
    console.log(`\n${i + 1}. [${opp.type}] ${opp.description}`);
    console.log(`   Impact: ${opp.impact} | Effort: ${opp.effort}`);
    console.log(`   Files: ${opp.files.join(', ')}`);
    console.log(`   Suggestion:\n${opp.suggestedRefactoring.substring(0, 200)}...`);
  });
}

/**
 * EXERCISE:
 * 1. Add AST-based refactoring
 * 2. Implement automatic refactoring application
 * 3. Create refactoring preview
 * 4. Add test verification after refactoring
 * 5. Implement refactoring history
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you ensure refactoring doesn't break tests?
 * A1: Run tests before and after, compare results,
 *     use small incremental changes, and maintain
 *     rollback capability.
 *
 * Q2: When should you extract a page object?
 * A2: When selectors are used 3+ times, when UI
 *     interactions are complex, or when multiple
 *     tests interact with the same page.
 */

/**
 * LEARNING:
 * - Duplicate detection finds extraction opportunities
 * - Page objects improve maintainability
 * - Small tests are easier to maintain
 * - Automated suggestions accelerate refactoring
 *
 * ONE LINER:
 * "Refactoring: Better structure, same behavior."
 */

export { RefactoringEngine, DuplicateDetector, RefactoringSuggester };
