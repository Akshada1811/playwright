/**
 * Lab 1016: AI-Powered Test Reporter Setup
 *
 * CONCEPT:
 * An AI-powered test reporter analyzes test results, identifies patterns in
 * failures, suggests fixes, and provides intelligent insights. This goes
 * beyond traditional reporters by using LLMs to understand test failures.
 *
 * BULLET POINTS:
 * - Custom Playwright reporter interface
 * - AI-powered failure analysis with OpenAI
 * - Pattern detection across test runs
 * - Automatic fix suggestions
 * - Slack/Email integration for notifications
 *
 * EXAMPLES:
 * - Analyze why a test failed and suggest fixes
 * - Detect flaky tests automatically
 * - Generate human-readable test summaries
 */

import {
  Reporter,
  TestCase,
  TestResult,
  FullResult,
  Suite,
} from '@playwright/test/reporter';

// ============================================
// 1. Test Result Data Structures
// ============================================

interface TestFailure {
  testName: string;
  testFile: string;
  error: string;
  stackTrace: string;
  duration: number;
  retries: number;
  screenshot?: string;
}

interface TestSummary {
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  flaky: number;
  duration: number;
  failures: TestFailure[];
}

// ============================================
// 2. Custom Playwright Reporter
// ============================================

class AITestReporter implements Reporter {
  private summary: TestSummary = {
    total: 0,
    passed: 0,
    failed: 0,
    skipped: 0,
    flaky: 0,
    duration: 0,
    failures: [],
  };

  onBegin(config: any, suite: Suite): void {
    console.log('🚀 AI Test Reporter: Starting test run');
    console.log(`   Total tests: ${suite.allTests().length}`);
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    this.summary.total++;
    this.summary.duration += result.duration;

    switch (result.status) {
      case 'passed':
        this.summary.passed++;
        break;
      case 'failed':
        this.summary.failed++;
        this.summary.failures.push({
          testName: test.title,
          testFile: test.location.file,
          error: result.error?.message || 'Unknown error',
          stackTrace: result.error?.stack || '',
          duration: result.duration,
          retries: result.retry,
        });
        break;
      case 'skipped':
        this.summary.skipped++;
        break;
    }

    // Detect flaky tests (passed after retry)
    if (result.status === 'passed' && result.retry > 0) {
      this.summary.flaky++;
    }
  }

  async onEnd(result: FullResult): Promise<void> {
    console.log('\n📊 Test Run Summary:');
    console.log(`   ✅ Passed: ${this.summary.passed}`);
    console.log(`   ❌ Failed: ${this.summary.failed}`);
    console.log(`   ⏭️  Skipped: ${this.summary.skipped}`);
    console.log(`   🔄 Flaky: ${this.summary.flaky}`);
    console.log(`   ⏱️  Duration: ${(this.summary.duration / 1000).toFixed(2)}s`);

    // Analyze failures with AI
    if (this.summary.failures.length > 0) {
      console.log('\n🤖 AI Analysis of Failures:');
      const analyzer = new AIFailureAnalyzer();

      for (const failure of this.summary.failures) {
        const analysis = await analyzer.analyzeFailure(failure);
        console.log(`\n   Test: ${failure.testName}`);
        console.log(`   Cause: ${analysis.cause}`);
        console.log(`   Fix: ${analysis.suggestedFix}`);
      }
    }
  }
}

// ============================================
// 3. AI Failure Analyzer
// ============================================

interface FailureAnalysis {
  cause: string;
  category: 'locator' | 'timeout' | 'assertion' | 'network' | 'unknown';
  suggestedFix: string;
  confidence: number;
}

class AIFailureAnalyzer {
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.OPENAI_API_KEY || '';
  }

  async analyzeFailure(failure: TestFailure): Promise<FailureAnalysis> {
    // First, try rule-based analysis
    const ruleBasedAnalysis = this.ruleBasedAnalysis(failure);
    if (ruleBasedAnalysis.confidence > 0.8) {
      return ruleBasedAnalysis;
    }

    // Fall back to AI analysis
    return this.aiAnalysis(failure);
  }

  private ruleBasedAnalysis(failure: TestFailure): FailureAnalysis {
    const error = failure.error.toLowerCase();
    const stack = failure.stackTrace.toLowerCase();

    // Locator failures
    if (error.includes('locator') || error.includes('selector') ||
        error.includes('element not found')) {
      return {
        cause: 'Element locator failed - element not found or changed',
        category: 'locator',
        suggestedFix: 'Update the locator or add waitFor before interaction',
        confidence: 0.9,
      };
    }

    // Timeout failures
    if (error.includes('timeout') || error.includes('exceeded')) {
      return {
        cause: 'Operation timed out - page or element took too long',
        category: 'timeout',
        suggestedFix: 'Increase timeout or check if page is loading correctly',
        confidence: 0.85,
      };
    }

    // Assertion failures
    if (error.includes('expect') || error.includes('assertion') ||
        error.includes('tobetruthy') || error.includes('toequal')) {
      return {
        cause: 'Assertion failed - expected value did not match actual',
        category: 'assertion',
        suggestedFix: 'Verify the expected value or check for race conditions',
        confidence: 0.85,
      };
    }

    // Network failures
    if (error.includes('network') || error.includes('fetch') ||
        error.includes('api') || error.includes('500')) {
      return {
        cause: 'Network or API error occurred',
        category: 'network',
        suggestedFix: 'Check API availability and mock responses in tests',
        confidence: 0.8,
      };
    }

    return {
      cause: 'Unknown failure cause',
      category: 'unknown',
      suggestedFix: 'Review the error stack trace for more details',
      confidence: 0.3,
    };
  }

  private async aiAnalysis(failure: TestFailure): Promise<FailureAnalysis> {
    if (!this.apiKey) {
      return this.ruleBasedAnalysis(failure);
    }

    const prompt = `Analyze this Playwright test failure:
Test: ${failure.testName}
Error: ${failure.error}
Stack: ${failure.stackTrace.slice(0, 500)}

Respond in JSON format:
{
  "cause": "brief explanation",
  "category": "locator|timeout|assertion|network|unknown",
  "suggestedFix": "specific fix recommendation"
}`;

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0,
        }),
      });

      const data = await response.json();
      const analysis = JSON.parse(data.choices[0].message.content);
      return { ...analysis, confidence: 0.75 };
    } catch {
      return this.ruleBasedAnalysis(failure);
    }
  }
}

// ============================================
// 4. Reporter Configuration
// ============================================

// playwright.config.ts usage:
// reporter: [['./ai-reporter.ts'], ['html']]

/**
 * EXERCISE:
 * 1. Implement the AITestReporter in your project
 * 2. Add Slack notifications for failures
 * 3. Store failure patterns in a database
 * 4. Build a dashboard to visualize trends
 * 5. Implement automatic issue creation in Jira
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you create a custom Playwright reporter?
 * A1: Implement the Reporter interface with onBegin, onTestEnd,
 *     and onEnd methods. Register in playwright.config.ts.
 *
 * Q2: How can AI help with test failure analysis?
 * A2: AI can categorize failures, suggest fixes, detect patterns
 *     across runs, and generate human-readable summaries.
 */

/**
 * LEARNING:
 * - Custom reporters extend Playwright's built-in reporting
 * - Rule-based analysis handles common cases efficiently
 * - AI analysis provides insights for complex failures
 * - Combine both approaches for best results
 *
 * ONE LINER:
 * "AI reporters: Turn test failures into actionable insights."
 */

export { AITestReporter, AIFailureAnalyzer, TestSummary, TestFailure };
