/**
 * Lab 1345: Automated Test Documentation
 *
 * CONCEPT:
 * AI-powered documentation generation creates and maintains test
 * documentation automatically. It extracts information from test
 * code and generates human-readable documentation.
 *
 * BULLET POINTS:
 * - Auto-generation: Create docs from code
 * - Sync: Keep docs updated with code changes
 * - Formats: Markdown, HTML, JSON
 * - Coverage: Document all test scenarios
 * - Searchable: Enable easy discovery
 *
 * EXAMPLES:
 * - Generate test catalog from specs
 * - Create API documentation from tests
 * - Build searchable test index
 */

// ============================================
// 1. Documentation Types
// ============================================

interface TestDocumentation {
  title: string;
  description: string;
  file: string;
  tests: TestDoc[];
  pageObjects: PageObjectDoc[];
  fixtures: FixtureDoc[];
  generatedAt: Date;
}

interface TestDoc {
  name: string;
  description: string;
  tags: string[];
  steps: string[];
  assertions: string[];
  prerequisites: string[];
  dataRequirements: string[];
}

interface PageObjectDoc {
  name: string;
  description: string;
  file: string;
  methods: MethodDoc[];
  selectors: SelectorDoc[];
}

interface MethodDoc {
  name: string;
  description: string;
  parameters: string[];
  returns: string;
}

interface SelectorDoc {
  name: string;
  selector: string;
  description: string;
}

interface FixtureDoc {
  name: string;
  description: string;
  scope: string;
  provides: string[];
}

// ============================================
// 2. Documentation Extractor
// ============================================

class DocExtractor {
  // Extract documentation from test file
  extractFromTest(file: string, content: string): TestDocumentation {
    return {
      title: this.extractTitle(file),
      description: this.extractFileDescription(content),
      file,
      tests: this.extractTests(content),
      pageObjects: this.extractPageObjects(content),
      fixtures: this.extractFixtures(content),
      generatedAt: new Date(),
    };
  }

  private extractTitle(file: string): string {
    // Convert filename to title
    return file
      .replace(/\.spec\.ts$/, '')
      .replace(/[-_]/g, ' ')
      .replace(/\b\w/g, c => c.toUpperCase());
  }

  private extractFileDescription(content: string): string {
    // Extract from file-level JSDoc
    const match = content.match(/\/\*\*\s*\n([^*]*(?:\*(?!\/)[^*]*)*)\*\//);
    if (match) {
      return match[1]
        .split('\n')
        .map(l => l.replace(/^\s*\*\s?/, ''))
        .filter(l => !l.startsWith('@'))
        .join(' ')
        .trim();
    }
    return '';
  }

  private extractTests(content: string): TestDoc[] {
    const tests: TestDoc[] = [];
    const testRegex = /test\s*\(\s*(['"])([^'"]+)\1\s*,\s*async/g;

    let match;
    while ((match = testRegex.exec(content)) !== null) {
      const testName = match[2];
      const testBlock = this.extractBlock(content, match.index);

      tests.push({
        name: testName,
        description: this.extractTestDescription(testName),
        tags: this.extractTags(testName),
        steps: this.extractSteps(testBlock),
        assertions: this.extractAssertions(testBlock),
        prerequisites: this.extractPrerequisites(testBlock),
        dataRequirements: this.extractDataRequirements(testBlock),
      });
    }

    return tests;
  }

  private extractBlock(content: string, startIndex: number): string {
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

  private extractTestDescription(name: string): string {
    // Generate description from test name
    return name
      .replace(/^should\s+/i, 'Verifies that the system ')
      .replace(/^can\s+/i, 'Tests the ability to ')
      .replace(/^when\s+/i, 'Tests behavior when ');
  }

  private extractTags(name: string): string[] {
    const tagMatch = name.match(/@(\w+)/g);
    return tagMatch ? tagMatch.map(t => t.substring(1)) : [];
  }

  private extractSteps(block: string): string[] {
    const steps: string[] = [];
    const lines = block.split('\n');

    for (const line of lines) {
      if (line.includes('await page.goto')) {
        const url = line.match(/goto\(['"]([^'"]+)['"]\)/)?.[1];
        steps.push(`Navigate to ${url || 'page'}`);
      } else if (line.includes('.fill(')) {
        const match = line.match(/\.fill\(['"]([^'"]+)['"]\)/);
        steps.push(`Enter "${match?.[1] || 'value'}" in field`);
      } else if (line.includes('.click(')) {
        steps.push('Click element');
      } else if (line.includes('.selectOption(')) {
        steps.push('Select option from dropdown');
      }
    }

    return steps;
  }

  private extractAssertions(block: string): string[] {
    const assertions: string[] = [];
    const lines = block.split('\n');

    for (const line of lines) {
      if (line.includes('expect(')) {
        if (line.includes('toBeVisible')) assertions.push('Element is visible');
        else if (line.includes('toHaveText')) assertions.push('Element has expected text');
        else if (line.includes('toHaveURL')) assertions.push('Page has expected URL');
        else if (line.includes('toBeEnabled')) assertions.push('Element is enabled');
        else assertions.push('Custom assertion');
      }
    }

    return assertions;
  }

  private extractPrerequisites(block: string): string[] {
    const prereqs: string[] = [];

    if (block.includes('login') || block.includes('authenticate')) {
      prereqs.push('User must be logged in');
    }
    if (block.includes('beforeEach')) {
      prereqs.push('Setup completed in beforeEach');
    }

    return prereqs;
  }

  private extractDataRequirements(block: string): string[] {
    const data: string[] = [];

    if (block.includes('testData') || block.includes('fixture')) {
      data.push('Test data fixture required');
    }
    if (block.includes('user') || block.includes('credentials')) {
      data.push('User credentials required');
    }

    return data;
  }

  private extractPageObjects(content: string): PageObjectDoc[] {
    const pageObjects: PageObjectDoc[] = [];
    const classRegex = /class\s+(\w+Page)\s*{/g;

    let match;
    while ((match = classRegex.exec(content)) !== null) {
      const className = match[1];
      const classBlock = this.extractBlock(content, match.index);

      pageObjects.push({
        name: className,
        description: `Page object for ${className.replace('Page', '')} page`,
        file: '',
        methods: this.extractMethods(classBlock),
        selectors: this.extractSelectors(classBlock),
      });
    }

    return pageObjects;
  }

  private extractMethods(block: string): MethodDoc[] {
    const methods: MethodDoc[] = [];
    const methodRegex = /async\s+(\w+)\s*\(([^)]*)\)/g;

    let match;
    while ((match = methodRegex.exec(block)) !== null) {
      methods.push({
        name: match[1],
        description: this.methodNameToDescription(match[1]),
        parameters: match[2] ? match[2].split(',').map(p => p.trim()) : [],
        returns: 'Promise<void>',
      });
    }

    return methods;
  }

  private methodNameToDescription(name: string): string {
    return name
      .replace(/([A-Z])/g, ' $1')
      .toLowerCase()
      .trim();
  }

  private extractSelectors(block: string): SelectorDoc[] {
    const selectors: SelectorDoc[] = [];
    const selectorRegex = /(\w+)\s*=\s*this\.page\.locator\(['"]([^'"]+)['"]\)/g;

    let match;
    while ((match = selectorRegex.exec(block)) !== null) {
      selectors.push({
        name: match[1],
        selector: match[2],
        description: `Locator for ${match[1]}`,
      });
    }

    return selectors;
  }

  private extractFixtures(content: string): FixtureDoc[] {
    const fixtures: FixtureDoc[] = [];
    const fixtureRegex = /test\.extend<\{([^}]+)\}>/g;

    let match;
    while ((match = fixtureRegex.exec(content)) !== null) {
      const fixtureNames = match[1].split(',').map(f => f.split(':')[0].trim());

      for (const name of fixtureNames) {
        fixtures.push({
          name,
          description: `Custom fixture: ${name}`,
          scope: 'test',
          provides: [name],
        });
      }
    }

    return fixtures;
  }
}

// ============================================
// 3. Documentation Generator
// ============================================

class DocGenerator {
  // Generate Markdown documentation
  generateMarkdown(doc: TestDocumentation): string {
    let md = `# ${doc.title}\n\n`;

    if (doc.description) {
      md += `${doc.description}\n\n`;
    }

    md += `**File:** \`${doc.file}\`  \n`;
    md += `**Generated:** ${doc.generatedAt.toISOString()}\n\n`;

    // Tests section
    if (doc.tests.length > 0) {
      md += `## Tests (${doc.tests.length})\n\n`;

      for (const test of doc.tests) {
        md += `### ${test.name}\n\n`;
        md += `${test.description}\n\n`;

        if (test.tags.length > 0) {
          md += `**Tags:** ${test.tags.map(t => `\`${t}\``).join(', ')}\n\n`;
        }

        if (test.steps.length > 0) {
          md += `**Steps:**\n`;
          test.steps.forEach((step, i) => {
            md += `${i + 1}. ${step}\n`;
          });
          md += '\n';
        }

        if (test.assertions.length > 0) {
          md += `**Assertions:**\n`;
          test.assertions.forEach(a => {
            md += `- ${a}\n`;
          });
          md += '\n';
        }
      }
    }

    // Page Objects section
    if (doc.pageObjects.length > 0) {
      md += `## Page Objects\n\n`;

      for (const po of doc.pageObjects) {
        md += `### ${po.name}\n\n`;
        md += `${po.description}\n\n`;

        if (po.methods.length > 0) {
          md += `**Methods:**\n`;
          po.methods.forEach(m => {
            md += `- \`${m.name}(${m.parameters.join(', ')})\`: ${m.description}\n`;
          });
          md += '\n';
        }
      }
    }

    return md;
  }

  // Generate JSON documentation
  generateJSON(doc: TestDocumentation): string {
    return JSON.stringify(doc, null, 2);
  }
}

// ============================================
// 4. Example Usage
// ============================================

function exampleDocumentation() {
  console.log('='.repeat(50));
  console.log('📚 AUTOMATED TEST DOCUMENTATION');
  console.log('='.repeat(50));

  const extractor = new DocExtractor();
  const generator = new DocGenerator();

  const testContent = `
/**
 * Login functionality tests
 * Tests user authentication flows
 */
import { test, expect } from '@playwright/test';

test('should login with valid credentials @smoke', async ({ page }) => {
  await page.goto('/login');
  await page.locator('#username').fill('admin');
  await page.locator('#password').fill('secret');
  await page.locator('button[type="submit"]').click();
  await expect(page).toHaveURL('/dashboard');
  await expect(page.locator('.welcome')).toBeVisible();
});

test('should show error for invalid login', async ({ page }) => {
  await page.goto('/login');
  await page.locator('#username').fill('invalid');
  await page.locator('#password').fill('wrong');
  await page.locator('button[type="submit"]').click();
  await expect(page.locator('.error')).toHaveText('Invalid credentials');
});
`;

  const doc = extractor.extractFromTest('login.spec.ts', testContent);
  const markdown = generator.generateMarkdown(doc);

  console.log('\n📝 Generated Documentation:\n');
  console.log(markdown);
}

/**
 * EXERCISE:
 * 1. Add HTML documentation generation
 * 2. Implement documentation search
 * 3. Create documentation website generator
 * 4. Add diagram generation (flowcharts)
 * 5. Implement documentation versioning
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you keep documentation in sync with code?
 * A1: Generate docs automatically on CI, use pre-commit
 *     hooks, compare generated vs committed docs, and
 *     fail builds on drift.
 *
 * Q2: What makes good test documentation?
 * A2: Clear descriptions, step-by-step instructions,
 *     prerequisites listed, data requirements noted,
 *     and searchable tags.
 */

/**
 * LEARNING:
 * - Auto-generation ensures accuracy
 * - Multiple formats serve different needs
 * - Searchability improves discoverability
 * - Sync prevents documentation drift
 *
 * ONE LINER:
 * "Documentation: Let code tell its own story."
 */

export { DocExtractor, DocGenerator };
