/**
 * Lab 1302: Output Handling in CrewAI
 *
 * CONCEPT:
 * Output handling transforms raw agent outputs into structured,
 * usable formats. For test automation, this means parsing test
 * results, formatting reports, and preparing data for next steps.
 *
 * BULLET POINTS:
 * - Parsing: Extract structured data from LLM output
 * - Validation: Ensure output meets expected schema
 * - Transformation: Convert between formats
 * - Aggregation: Combine outputs from multiple agents
 * - Persistence: Save outputs for later use
 *
 * EXAMPLES:
 * - Parse generated test code from LLM response
 * - Validate test results match expected schema
 * - Aggregate coverage reports from multiple runs
 */

// ============================================
// 1. Output Types
// ============================================

interface AgentOutput {
  agentName: string;
  taskId: string;
  rawOutput: string;
  timestamp: Date;
}

interface ParsedOutput<T> {
  success: boolean;
  data?: T;
  errors?: string[];
  warnings?: string[];
}

interface TestCodeOutput {
  testName: string;
  testCode: string;
  imports: string[];
  dependencies: string[];
}

interface TestResultOutput {
  passed: number;
  failed: number;
  skipped: number;
  duration: number;
  failures: FailureDetail[];
}

interface FailureDetail {
  testName: string;
  error: string;
  stack?: string;
  screenshot?: string;
}

// ============================================
// 2. Output Parser
// ============================================

class OutputParser {
  // Parse test code from LLM output
  static parseTestCode(raw: string): ParsedOutput<TestCodeOutput> {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Extract code block
    const codeMatch = raw.match(/```(?:typescript|ts)?\n([\s\S]*?)```/);
    if (!codeMatch) {
      errors.push('No code block found in output');
      return { success: false, errors };
    }

    const code = codeMatch[1].trim();

    // Extract test name
    const testNameMatch = code.match(/test\(['"](.+?)['"]/);
    if (!testNameMatch) {
      errors.push('No test name found');
      return { success: false, errors };
    }

    // Extract imports
    const imports: string[] = [];
    const importMatches = code.matchAll(/import\s+{([^}]+)}\s+from\s+['"]([^'"]+)['"]/g);
    for (const match of importMatches) {
      imports.push(match[2]);
    }

    // Check for common issues
    if (!code.includes('await')) {
      warnings.push('Test may be missing async operations');
    }

    if (!code.includes('expect')) {
      warnings.push('Test may be missing assertions');
    }

    return {
      success: true,
      data: {
        testName: testNameMatch[1],
        testCode: code,
        imports,
        dependencies: [],
      },
      warnings: warnings.length > 0 ? warnings : undefined,
    };
  }

  // Parse test results from JSON
  static parseTestResults(raw: string): ParsedOutput<TestResultOutput> {
    try {
      // Try to extract JSON from output
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        return { success: false, errors: ['No JSON found in output'] };
      }

      const data = JSON.parse(jsonMatch[0]);

      // Validate required fields
      const required = ['passed', 'failed'];
      const missing = required.filter(f => !(f in data));
      if (missing.length > 0) {
        return {
          success: false,
          errors: [`Missing required fields: ${missing.join(', ')}`],
        };
      }

      return {
        success: true,
        data: {
          passed: data.passed || 0,
          failed: data.failed || 0,
          skipped: data.skipped || 0,
          duration: data.duration || 0,
          failures: data.failures || [],
        },
      };
    } catch (error: any) {
      return { success: false, errors: [`JSON parse error: ${error.message}`] };
    }
  }

  // Parse list from LLM output
  static parseList(raw: string): ParsedOutput<string[]> {
    const items: string[] = [];

    // Try numbered list
    const numberedMatches = raw.matchAll(/^\d+\.\s*(.+)$/gm);
    for (const match of numberedMatches) {
      items.push(match[1].trim());
    }

    // Try bullet list
    if (items.length === 0) {
      const bulletMatches = raw.matchAll(/^[-*]\s*(.+)$/gm);
      for (const match of bulletMatches) {
        items.push(match[1].trim());
      }
    }

    if (items.length === 0) {
      return { success: false, errors: ['No list items found'] };
    }

    return { success: true, data: items };
  }
}

// ============================================
// 3. Output Transformer
// ============================================

class OutputTransformer {
  // Transform test code to file content
  static toTestFile(output: TestCodeOutput): string {
    const imports = output.imports.length > 0
      ? output.imports.map(i => `import { test, expect } from '${i}';`).join('\n')
      : "import { test, expect } from '@playwright/test';";

    return `${imports}\n\n${output.testCode}`;
  }

  // Transform test results to markdown report
  static toMarkdownReport(results: TestResultOutput): string {
    const total = results.passed + results.failed + results.skipped;
    const passRate = total > 0 ? ((results.passed / total) * 100).toFixed(1) : '0';

    let report = `# Test Results Report\n\n`;
    report += `## Summary\n\n`;
    report += `| Metric | Value |\n`;
    report += `|--------|-------|\n`;
    report += `| Total Tests | ${total} |\n`;
    report += `| Passed | ${results.passed} ✅ |\n`;
    report += `| Failed | ${results.failed} ❌ |\n`;
    report += `| Skipped | ${results.skipped} ⏭️ |\n`;
    report += `| Pass Rate | ${passRate}% |\n`;
    report += `| Duration | ${results.duration}s |\n\n`;

    if (results.failures.length > 0) {
      report += `## Failures\n\n`;
      results.failures.forEach((f, i) => {
        report += `### ${i + 1}. ${f.testName}\n\n`;
        report += `**Error:** ${f.error}\n\n`;
        if (f.stack) {
          report += `\`\`\`\n${f.stack}\n\`\`\`\n\n`;
        }
      });
    }

    return report;
  }

  // Transform to JSON
  static toJSON(data: any): string {
    return JSON.stringify(data, null, 2);
  }
}

// ============================================
// 4. Output Aggregator
// ============================================

class OutputAggregator {
  private outputs: Map<string, any[]> = new Map();

  // Add output
  add(category: string, output: any): void {
    if (!this.outputs.has(category)) {
      this.outputs.set(category, []);
    }
    this.outputs.get(category)!.push(output);
  }

  // Aggregate test results
  aggregateTestResults(): TestResultOutput {
    const results = this.outputs.get('testResults') || [];

    return results.reduce(
      (acc, r) => ({
        passed: acc.passed + (r.passed || 0),
        failed: acc.failed + (r.failed || 0),
        skipped: acc.skipped + (r.skipped || 0),
        duration: acc.duration + (r.duration || 0),
        failures: [...acc.failures, ...(r.failures || [])],
      }),
      { passed: 0, failed: 0, skipped: 0, duration: 0, failures: [] }
    );
  }

  // Get all outputs for category
  get(category: string): any[] {
    return this.outputs.get(category) || [];
  }

  // Clear all outputs
  clear(): void {
    this.outputs.clear();
  }
}

// ============================================
// 5. Example Usage
// ============================================

function exampleOutputHandling() {
  // Parse test code from LLM output
  const llmOutput = `
Here's the test code:

\`\`\`typescript
import { test, expect } from '@playwright/test';

test('user can login successfully', async ({ page }) => {
  await page.goto('/login');
  await page.fill('#username', 'testuser');
  await page.fill('#password', 'password123');
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL('/dashboard');
});
\`\`\`
`;

  const parsed = OutputParser.parseTestCode(llmOutput);
  console.log('Parsed:', parsed);

  if (parsed.success && parsed.data) {
    const fileContent = OutputTransformer.toTestFile(parsed.data);
    console.log('\nFile Content:\n', fileContent);
  }

  // Parse and transform test results
  const resultsOutput = `
Test run completed:
{"passed": 15, "failed": 2, "skipped": 1, "duration": 45.2, "failures": [
  {"testName": "login test", "error": "Element not found"}
]}
`;

  const results = OutputParser.parseTestResults(resultsOutput);
  if (results.success && results.data) {
    const report = OutputTransformer.toMarkdownReport(results.data);
    console.log('\nMarkdown Report:\n', report);
  }
}

/**
 * EXERCISE:
 * 1. Add XML output format support
 * 2. Implement output caching
 * 3. Create output validation schemas
 * 4. Add output diffing for comparisons
 * 5. Implement streaming output handling
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you handle malformed LLM output?
 * A1: Use flexible parsing with fallbacks, validate
 *     against schemas, provide clear error messages,
 *     and request regeneration if needed.
 *
 * Q2: How do you aggregate outputs from multiple agents?
 * A2: Collect outputs by category, merge compatible
 *     data structures, resolve conflicts with rules,
 *     and produce unified reports.
 */

/**
 * LEARNING:
 * - Parsing extracts structure from raw output
 * - Validation ensures data quality
 * - Transformation enables format flexibility
 * - Aggregation combines multi-agent results
 *
 * ONE LINER:
 * "Output handling: Turn raw LLM text into actionable data."
 */

export { OutputParser, OutputTransformer, OutputAggregator };
