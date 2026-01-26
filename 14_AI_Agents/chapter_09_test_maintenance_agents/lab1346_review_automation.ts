/**
 * Lab 1346: Automated Code Review for Tests
 *
 * CONCEPT:
 * Automated code review analyzes test code changes and provides
 * feedback before merge. An AI agent can check for best practices,
 * potential issues, and suggest improvements.
 *
 * BULLET POINTS:
 * - PR analysis: Review test changes automatically
 * - Best practices: Enforce coding standards
 * - Issue detection: Find potential problems
 * - Suggestions: Recommend improvements
 * - Integration: Work with GitHub/GitLab
 *
 * EXAMPLES:
 * - Check for missing assertions
 * - Detect hardcoded test data
 * - Suggest better selectors
 */

// ============================================
// 1. Review Types
// ============================================

interface ReviewComment {
  file: string;
  line: number;
  severity: 'error' | 'warning' | 'suggestion' | 'info';
  category: ReviewCategory;
  message: string;
  suggestion?: string;
  codeSnippet?: string;
}

type ReviewCategory =
  | 'best-practice'
  | 'performance'
  | 'maintainability'
  | 'reliability'
  | 'security'
  | 'style';

interface ReviewResult {
  file: string;
  comments: ReviewComment[];
  score: number;
  approved: boolean;
  summary: string;
}

interface ReviewRule {
  id: string;
  name: string;
  category: ReviewCategory;
  severity: 'error' | 'warning' | 'suggestion';
  check: (content: string, lines: string[]) => ReviewComment[];
}

// ============================================
// 2. Review Rules
// ============================================

const REVIEW_RULES: ReviewRule[] = [
  {
    id: 'no-hardcoded-timeout',
    name: 'No Hardcoded Timeouts',
    category: 'reliability',
    severity: 'warning',
    check: (content, lines) => {
      const comments: ReviewComment[] = [];
      lines.forEach((line, i) => {
        if (line.includes('waitForTimeout')) {
          comments.push({
            file: '',
            line: i + 1,
            severity: 'warning',
            category: 'reliability',
            message: 'Avoid hardcoded timeouts',
            suggestion: 'Use explicit waits like waitForSelector or expect assertions',
            codeSnippet: line.trim(),
          });
        }
      });
      return comments;
    },
  },
  {
    id: 'require-assertions',
    name: 'Tests Must Have Assertions',
    category: 'best-practice',
    severity: 'error',
    check: (content, lines) => {
      const comments: ReviewComment[] = [];
      const testRegex = /test\s*\(\s*['"]([^'"]+)['"]/g;

      let match;
      while ((match = testRegex.exec(content)) !== null) {
        const testStart = content.substring(0, match.index).split('\n').length;
        const testBlock = extractTestBlock(content, match.index);

        if (!testBlock.includes('expect(')) {
          comments.push({
            file: '',
            line: testStart,
            severity: 'error',
            category: 'best-practice',
            message: `Test "${match[1]}" has no assertions`,
            suggestion: 'Add expect() assertions to verify behavior',
          });
        }
      }
      return comments;
    },
  },
  {
    id: 'no-hardcoded-credentials',
    name: 'No Hardcoded Credentials',
    category: 'security',
    severity: 'error',
    check: (content, lines) => {
      const comments: ReviewComment[] = [];
      const patterns = [
        /password\s*[:=]\s*['"][^'"]+['"]/gi,
        /apiKey\s*[:=]\s*['"][^'"]+['"]/gi,
        /secret\s*[:=]\s*['"][^'"]+['"]/gi,
      ];

      lines.forEach((line, i) => {
        for (const pattern of patterns) {
          if (pattern.test(line) && !line.includes('process.env')) {
            comments.push({
              file: '',
              line: i + 1,
              severity: 'error',
              category: 'security',
              message: 'Hardcoded credentials detected',
              suggestion: 'Use environment variables or secure vault',
              codeSnippet: line.trim(),
            });
          }
        }
      });
      return comments;
    },
  },
  {
    id: 'prefer-locator',
    name: 'Prefer Locator API',
    category: 'maintainability',
    severity: 'suggestion',
    check: (content, lines) => {
      const comments: ReviewComment[] = [];
      lines.forEach((line, i) => {
        if (line.includes('page.$') || line.includes('page.$$')) {
          comments.push({
            file: '',
            line: i + 1,
            severity: 'suggestion',
            category: 'maintainability',
            message: 'Use page.locator() instead of page.$()',
            suggestion: 'page.locator() provides better auto-waiting and retry',
            codeSnippet: line.trim(),
          });
        }
      });
      return comments;
    },
  },
  {
    id: 'descriptive-test-names',
    name: 'Descriptive Test Names',
    category: 'maintainability',
    severity: 'suggestion',
    check: (content, lines) => {
      const comments: ReviewComment[] = [];
      const testRegex = /test\s*\(\s*['"]([^'"]+)['"]/g;

      let match;
      while ((match = testRegex.exec(content)) !== null) {
        const testName = match[1];
        if (testName.length < 10 || !testName.includes(' ')) {
          const line = content.substring(0, match.index).split('\n').length;
          comments.push({
            file: '',
            line,
            severity: 'suggestion',
            category: 'maintainability',
            message: `Test name "${testName}" could be more descriptive`,
            suggestion: 'Use format: "should [action] when [condition]"',
          });
        }
      }
      return comments;
    },
  },
];

// Helper function
function extractTestBlock(content: string, startIndex: number): string {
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

// ============================================
// 3. Code Reviewer
// ============================================

class TestCodeReviewer {
  private rules: ReviewRule[];

  constructor(rules: ReviewRule[] = REVIEW_RULES) {
    this.rules = rules;
  }

  // Review a file
  review(file: string, content: string): ReviewResult {
    const lines = content.split('\n');
    const comments: ReviewComment[] = [];

    for (const rule of this.rules) {
      const ruleComments = rule.check(content, lines);
      ruleComments.forEach(c => {
        c.file = file;
        comments.push(c);
      });
    }

    // Calculate score
    const score = this.calculateScore(comments);
    const approved = score >= 70 && !comments.some(c => c.severity === 'error');

    return {
      file,
      comments,
      score,
      approved,
      summary: this.generateSummary(comments, score),
    };
  }

  private calculateScore(comments: ReviewComment[]): number {
    let score = 100;

    for (const comment of comments) {
      switch (comment.severity) {
        case 'error':
          score -= 20;
          break;
        case 'warning':
          score -= 10;
          break;
        case 'suggestion':
          score -= 2;
          break;
      }
    }

    return Math.max(0, score);
  }

  private generateSummary(comments: ReviewComment[], score: number): string {
    const errors = comments.filter(c => c.severity === 'error').length;
    const warnings = comments.filter(c => c.severity === 'warning').length;
    const suggestions = comments.filter(c => c.severity === 'suggestion').length;

    if (errors === 0 && warnings === 0) {
      return `✅ Looks good! Score: ${score}/100`;
    }

    return `Review needed: ${errors} errors, ${warnings} warnings, ${suggestions} suggestions. Score: ${score}/100`;
  }

  // Add custom rule
  addRule(rule: ReviewRule): void {
    this.rules.push(rule);
  }
}

// ============================================
// 4. PR Review Generator
// ============================================

class PRReviewGenerator {
  // Generate GitHub-style review
  generateGitHubReview(results: ReviewResult[]): GitHubReview {
    const allComments = results.flatMap(r => r.comments);
    const avgScore = results.reduce((sum, r) => sum + r.score, 0) / results.length;
    const hasErrors = allComments.some(c => c.severity === 'error');

    return {
      event: hasErrors ? 'REQUEST_CHANGES' : avgScore >= 80 ? 'APPROVE' : 'COMMENT',
      body: this.generateReviewBody(results, avgScore),
      comments: allComments.map(c => ({
        path: c.file,
        line: c.line,
        body: this.formatComment(c),
      })),
    };
  }

  private generateReviewBody(results: ReviewResult[], avgScore: number): string {
    let body = '## 🤖 Automated Test Review\n\n';

    body += `**Overall Score:** ${avgScore.toFixed(0)}/100\n\n`;

    body += '### Files Reviewed\n\n';
    body += '| File | Score | Status |\n';
    body += '|------|-------|--------|\n';

    for (const result of results) {
      const status = result.approved ? '✅' : '❌';
      body += `| ${result.file} | ${result.score} | ${status} |\n`;
    }

    body += '\n### Summary\n\n';

    const totalComments = results.reduce((sum, r) => sum + r.comments.length, 0);
    const errors = results.flatMap(r => r.comments).filter(c => c.severity === 'error').length;
    const warnings = results.flatMap(r => r.comments).filter(c => c.severity === 'warning').length;

    body += `- Total issues: ${totalComments}\n`;
    body += `- Errors: ${errors}\n`;
    body += `- Warnings: ${warnings}\n`;

    return body;
  }

  private formatComment(comment: ReviewComment): string {
    const icon = {
      error: '❌',
      warning: '⚠️',
      suggestion: '💡',
      info: 'ℹ️',
    }[comment.severity];

    let body = `${icon} **${comment.category}**: ${comment.message}\n`;

    if (comment.suggestion) {
      body += `\n**Suggestion:** ${comment.suggestion}\n`;
    }

    if (comment.codeSnippet) {
      body += `\n\`\`\`typescript\n${comment.codeSnippet}\n\`\`\`\n`;
    }

    return body;
  }
}

interface GitHubReview {
  event: 'APPROVE' | 'REQUEST_CHANGES' | 'COMMENT';
  body: string;
  comments: { path: string; line: number; body: string }[];
}

// ============================================
// 5. Example Usage
// ============================================

function exampleReviewAutomation() {
  console.log('='.repeat(50));
  console.log('🔍 AUTOMATED CODE REVIEW');
  console.log('='.repeat(50));

  const reviewer = new TestCodeReviewer();
  const prGenerator = new PRReviewGenerator();

  const testContent = `
import { test, expect } from '@playwright/test';

test('login', async ({ page }) => {
  await page.goto('/login');
  const username = await page.$('#username');
  await username?.fill('admin');
  await page.fill('#password', 'secret123');
  await page.click('button');
  await page.waitForTimeout(2000);
});

test('should display dashboard after login', async ({ page }) => {
  await page.goto('/login');
  await page.locator('#username').fill(process.env.USER);
  await page.locator('#password').fill(process.env.PASS);
  await page.locator('button[type="submit"]').click();
  await expect(page).toHaveURL('/dashboard');
  await expect(page.locator('.welcome')).toBeVisible();
});
`;

  const result = reviewer.review('login.spec.ts', testContent);

  console.log(`\n📊 Review Result for ${result.file}:`);
  console.log(`   Score: ${result.score}/100`);
  console.log(`   Approved: ${result.approved ? 'Yes' : 'No'}`);
  console.log(`   Summary: ${result.summary}`);

  console.log('\n📝 Comments:');
  result.comments.forEach(c => {
    const icon = c.severity === 'error' ? '❌' : c.severity === 'warning' ? '⚠️' : '💡';
    console.log(`   ${icon} Line ${c.line}: ${c.message}`);
    if (c.suggestion) console.log(`      → ${c.suggestion}`);
  });

  // Generate PR review
  const prReview = prGenerator.generateGitHubReview([result]);
  console.log(`\n🔄 PR Review Event: ${prReview.event}`);
}

/**
 * EXERCISE:
 * 1. Add AI-powered review suggestions
 * 2. Implement custom rule configuration
 * 3. Create GitHub Action integration
 * 4. Add review history tracking
 * 5. Implement auto-fix for simple issues
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you balance strictness vs productivity?
 * A1: Use severity levels, allow rule configuration,
 *     provide clear suggestions, and focus on high-impact
 *     issues rather than style nitpicks.
 *
 * Q2: How do you handle false positives?
 * A2: Allow inline suppressions, track false positive
 *     rates, refine rules based on feedback, and
 *     provide easy override mechanisms.
 */

/**
 * LEARNING:
 * - Automated review catches issues early
 * - Consistent standards improve quality
 * - Suggestions help developers learn
 * - Integration with PR workflow is key
 *
 * ONE LINER:
 * "Code review: Catch issues before they catch you."
 */

export { TestCodeReviewer, PRReviewGenerator };
