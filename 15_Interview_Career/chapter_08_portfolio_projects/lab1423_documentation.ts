/**
 * Lab 1423: Project Documentation Best Practices
 *
 * CONCEPT:
 * Great documentation makes your projects accessible and professional.
 * A well-documented project shows attention to detail and makes it
 * easy for others (and future you) to understand and use your code.
 *
 * BULLET POINTS:
 * - README structure
 * - Code documentation
 * - API documentation
 * - Architecture diagrams
 * - Contributing guidelines
 *
 * EXAMPLES:
 * - README templates
 * - JSDoc comments
 * - Architecture diagrams
 */

// ============================================
// 1. README Template
// ============================================

interface ReadmeSection {
  name: string;
  required: boolean;
  description: string;
  template: string;
}

const README_SECTIONS: ReadmeSection[] = [
  {
    name: 'Title & Badges',
    required: true,
    description: 'Project name with status badges',
    template: `# Project Name

![CI](https://github.com/user/repo/workflows/CI/badge.svg)
![Coverage](https://codecov.io/gh/user/repo/branch/main/graph/badge.svg)
![License](https://img.shields.io/badge/license-MIT-blue.svg)`,
  },
  {
    name: 'Description',
    required: true,
    description: 'Brief overview of what the project does',
    template: `## Description

A brief description of what this project does and who it's for.
Include the problem it solves and key features.`,
  },
  {
    name: 'Features',
    required: true,
    description: 'Key features and capabilities',
    template: `## Features

- ✅ Feature 1 - Brief description
- ✅ Feature 2 - Brief description
- ✅ Feature 3 - Brief description`,
  },
  {
    name: 'Installation',
    required: true,
    description: 'How to install and set up',
    template: `## Installation

\`\`\`bash
# Clone the repository
git clone https://github.com/user/repo.git

# Install dependencies
npm install

# Set up environment
cp .env.example .env
\`\`\``,
  },
  {
    name: 'Usage',
    required: true,
    description: 'How to use the project',
    template: `## Usage

\`\`\`typescript
import { TestFramework } from './src';

const framework = new TestFramework();
await framework.run();
\`\`\``,
  },
  {
    name: 'Configuration',
    required: false,
    description: 'Configuration options',
    template: `## Configuration

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| timeout | number | 30000 | Test timeout in ms |
| retries | number | 2 | Number of retries |`,
  },
  {
    name: 'API Reference',
    required: false,
    description: 'API documentation',
    template: `## API Reference

### \`runTests(options)\`

Runs the test suite with the given options.

**Parameters:**
- \`options.parallel\` (boolean): Run tests in parallel
- \`options.reporter\` (string): Reporter type`,
  },
  {
    name: 'Contributing',
    required: false,
    description: 'How to contribute',
    template: `## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests
5. Submit a pull request`,
  },
  {
    name: 'License',
    required: true,
    description: 'License information',
    template: `## License

MIT License - see [LICENSE](LICENSE) for details.`,
  },
];

// ============================================
// 2. Code Documentation
// ============================================

interface CodeDocExample {
  type: string;
  description: string;
  example: string;
}

const CODE_DOC_EXAMPLES: CodeDocExample[] = [
  {
    type: 'Function Documentation',
    description: 'Document function purpose, params, and return',
    example: `/**
 * Executes a test case with retry logic.
 *
 * @param testCase - The test case to execute
 * @param options - Execution options
 * @param options.retries - Number of retry attempts (default: 2)
 * @param options.timeout - Timeout in milliseconds (default: 30000)
 * @returns Promise resolving to test result
 * @throws {TimeoutError} When test exceeds timeout
 *
 * @example
 * const result = await executeTest(myTest, { retries: 3 });
 * console.log(result.status); // 'passed' | 'failed'
 */
async function executeTest(
  testCase: TestCase,
  options: ExecutionOptions = {}
): Promise<TestResult> {
  // Implementation
}`,
  },
  {
    type: 'Class Documentation',
    description: 'Document class purpose and usage',
    example: `/**
 * Page Object for the Login page.
 *
 * Provides methods for interacting with the login form
 * and verifying authentication state.
 *
 * @example
 * const loginPage = new LoginPage(page);
 * await loginPage.login('user@example.com', 'password');
 * await loginPage.expectLoggedIn();
 */
class LoginPage {
  /** The Playwright page instance */
  private page: Page;

  /**
   * Creates a new LoginPage instance.
   * @param page - Playwright page object
   */
  constructor(page: Page) {
    this.page = page;
  }
}`,
  },
  {
    type: 'Interface Documentation',
    description: 'Document interface properties',
    example: `/**
 * Configuration options for test execution.
 */
interface TestConfig {
  /** Maximum time to wait for test completion (ms) */
  timeout: number;

  /** Number of retry attempts for failed tests */
  retries: number;

  /** Run tests in parallel */
  parallel: boolean;

  /** Browser to use for E2E tests */
  browser: 'chromium' | 'firefox' | 'webkit';

  /** Environment-specific settings */
  environment: {
    /** Base URL for the application */
    baseUrl: string;
    /** API endpoint */
    apiUrl: string;
  };
}`,
  },
];

// ============================================
// 3. README Generator
// ============================================

interface ProjectInfo {
  name: string;
  description: string;
  features: string[];
  installation: string[];
  usage: string;
  author: string;
  license: string;
}

class ReadmeGenerator {
  generate(info: ProjectInfo): string {
    const sections: string[] = [];

    // Title
    sections.push(`# ${info.name}\n`);

    // Badges
    sections.push(`![CI](https://github.com/${info.author}/${info.name}/workflows/CI/badge.svg)`);
    sections.push(`![License](https://img.shields.io/badge/license-${info.license}-blue.svg)\n`);

    // Description
    sections.push(`## Description\n\n${info.description}\n`);

    // Features
    sections.push('## Features\n');
    info.features.forEach(f => sections.push(`- ✅ ${f}`));
    sections.push('');

    // Installation
    sections.push('## Installation\n');
    sections.push('```bash');
    info.installation.forEach(cmd => sections.push(cmd));
    sections.push('```\n');

    // Usage
    sections.push('## Usage\n');
    sections.push('```typescript');
    sections.push(info.usage);
    sections.push('```\n');

    // License
    sections.push(`## License\n\n${info.license} License\n`);

    return sections.join('\n');
  }
}

// ============================================
// 4. Documentation Checker
// ============================================

interface DocCheckResult {
  file: string;
  issues: DocIssue[];
  score: number;
}

interface DocIssue {
  type: 'missing' | 'incomplete' | 'outdated';
  location: string;
  message: string;
  severity: 'error' | 'warning' | 'info';
}

class DocumentationChecker {
  checkReadme(content: string): DocCheckResult {
    const issues: DocIssue[] = [];

    // Check required sections
    const requiredSections = README_SECTIONS.filter(s => s.required);

    for (const section of requiredSections) {
      const sectionPattern = new RegExp(`##?\\s*${section.name}`, 'i');
      if (!sectionPattern.test(content)) {
        issues.push({
          type: 'missing',
          location: 'README.md',
          message: `Missing required section: ${section.name}`,
          severity: 'error',
        });
      }
    }

    // Check for code examples
    if (!content.includes('```')) {
      issues.push({
        type: 'incomplete',
        location: 'README.md',
        message: 'No code examples found',
        severity: 'warning',
      });
    }

    // Check for badges
    if (!content.includes('![')) {
      issues.push({
        type: 'incomplete',
        location: 'README.md',
        message: 'No badges found',
        severity: 'info',
      });
    }

    // Calculate score
    const maxScore = 100;
    const errorPenalty = 20;
    const warningPenalty = 10;
    const infoPenalty = 5;

    const score = Math.max(0, maxScore -
      issues.filter(i => i.severity === 'error').length * errorPenalty -
      issues.filter(i => i.severity === 'warning').length * warningPenalty -
      issues.filter(i => i.severity === 'info').length * infoPenalty
    );

    return { file: 'README.md', issues, score };
  }

  checkCodeDocs(code: string): DocCheckResult {
    const issues: DocIssue[] = [];

    // Check for JSDoc comments
    const functionPattern = /(?:async\s+)?function\s+(\w+)/g;
    const jsdocPattern = /\/\*\*[\s\S]*?\*\//g;

    const functions = code.match(functionPattern) || [];
    const jsdocs = code.match(jsdocPattern) || [];

    if (functions.length > jsdocs.length) {
      issues.push({
        type: 'missing',
        location: 'source code',
        message: `${functions.length - jsdocs.length} functions missing JSDoc`,
        severity: 'warning',
      });
    }

    // Check for @param tags
    jsdocs.forEach((doc, i) => {
      if (!doc.includes('@param') && !doc.includes('@returns')) {
        issues.push({
          type: 'incomplete',
          location: `JSDoc #${i + 1}`,
          message: 'Missing @param or @returns tags',
          severity: 'info',
        });
      }
    });

    const score = Math.max(0, 100 - issues.length * 10);

    return { file: 'source', issues, score };
  }
}

// ============================================
// 5. Example Usage
// ============================================

function exampleDocumentation(): void {
  console.log('='.repeat(60));
  console.log('📝 PROJECT DOCUMENTATION');
  console.log('='.repeat(60));

  // 1. README Sections
  console.log('\n1️⃣ Required README Sections:\n');
  README_SECTIONS.filter(s => s.required).forEach(s =>
    console.log(`   ✓ ${s.name}`)
  );

  // 2. Generate README
  console.log('\n2️⃣ Generated README Preview:\n');
  const generator = new ReadmeGenerator();
  const readme = generator.generate({
    name: 'playwright-framework',
    description: 'A complete E2E testing framework built with Playwright',
    features: [
      'Page Object Model',
      'Custom fixtures',
      'HTML reporting',
    ],
    installation: [
      'git clone https://github.com/user/playwright-framework.git',
      'cd playwright-framework',
      'npm install',
    ],
    usage: `import { test } from './fixtures';
test('example', async ({ loginPage }) => {
  await loginPage.login('user', 'pass');
});`,
    author: 'username',
    license: 'MIT',
  });

  console.log(readme.split('\n').slice(0, 10).map(l => `   ${l}`).join('\n'));
  console.log('   ...');

  // 3. Check documentation
  console.log('\n3️⃣ Documentation Check:\n');
  const checker = new DocumentationChecker();
  const result = checker.checkReadme(readme);

  console.log(`   Score: ${result.score}/100`);
  console.log(`   Issues: ${result.issues.length}`);
  result.issues.forEach(i =>
    console.log(`   ${i.severity.toUpperCase()}: ${i.message}`)
  );
}

// Run example
exampleDocumentation();

/**
 * EXERCISE:
 * 1. Create a README for your project
 * 2. Add JSDoc to all functions
 * 3. Create architecture diagram
 * 4. Write contributing guide
 * 5. Add code examples
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What makes good documentation?
 * A1: Clear structure, code examples, up-to-date
 *     information, and answers common questions.
 *     Good docs reduce support burden.
 *
 * Q2: How do you keep docs in sync with code?
 * A2: Generate docs from code (JSDoc), include
 *     doc updates in PR reviews, use CI to
 *     check for outdated docs.
 */

/**
 * LEARNING:
 * - README is your project's front door
 * - Code comments explain why, not what
 * - Examples are worth 1000 words
 * - Keep docs updated with code
 *
 * ONE LINER:
 * "Documentation is a love letter to your future self."
 */

export { ReadmeGenerator, DocumentationChecker, README_SECTIONS };
