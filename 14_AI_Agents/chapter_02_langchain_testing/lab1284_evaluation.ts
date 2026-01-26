/**
 * Lab 1284: LangChain Evaluation
 *
 * CONCEPT:
 * Evaluation measures the quality of LLM outputs. For test automation,
 * we evaluate generated tests for correctness, coverage, maintainability,
 * and adherence to best practices.
 *
 * BULLET POINTS:
 * - Criteria-based: Score against specific criteria
 * - Reference-based: Compare to expected output
 * - LLM-as-judge: Use LLM to evaluate outputs
 * - Custom metrics: Define domain-specific metrics
 * - Aggregate scoring: Combine multiple evaluations
 *
 * EXAMPLES:
 * - Evaluate test code quality
 * - Score test coverage completeness
 * - Assess test maintainability
 */

// ============================================
// 1. Evaluation Types
// ============================================

interface EvaluationResult {
  score: number; // 0-1
  passed: boolean;
  feedback: string;
  details?: Record<string, any>;
}

interface Evaluator {
  name: string;
  evaluate(input: string, output: string, reference?: string): Promise<EvaluationResult>;
}

interface EvaluationCriteria {
  name: string;
  description: string;
  weight: number;
  threshold: number;
}

// ============================================
// 2. Test Code Evaluators
// ============================================

// Syntax Evaluator
class SyntaxEvaluator implements Evaluator {
  name = 'SyntaxEvaluator';

  async evaluate(input: string, output: string): Promise<EvaluationResult> {
    const issues: string[] = [];
    let score = 1.0;

    // Check for test structure
    if (!output.includes('test(') && !output.includes('it(')) {
      issues.push('Missing test function');
      score -= 0.3;
    }

    // Check for assertions
    if (!output.includes('expect(')) {
      issues.push('Missing assertions');
      score -= 0.3;
    }

    // Check for async/await
    if (output.includes('page.') && !output.includes('await')) {
      issues.push('Missing await for async operations');
      score -= 0.2;
    }

    // Check for proper imports
    if (!output.includes('import') && !output.includes('require')) {
      issues.push('Missing imports');
      score -= 0.1;
    }

    score = Math.max(0, score);

    return {
      score,
      passed: score >= 0.7,
      feedback: issues.length > 0
        ? `Issues found: ${issues.join(', ')}`
        : 'Syntax looks good',
      details: { issues },
    };
  }
}

// Coverage Evaluator
class CoverageEvaluator implements Evaluator {
  name = 'CoverageEvaluator';

  async evaluate(input: string, output: string): Promise<EvaluationResult> {
    // Extract scenarios from input
    const inputScenarios = this.extractScenarios(input);
    const coveredScenarios = this.extractCoveredScenarios(output);

    const coverage = inputScenarios.length > 0
      ? coveredScenarios.length / inputScenarios.length
      : 0;

    const missing = inputScenarios.filter(s =>
      !coveredScenarios.some(c => c.toLowerCase().includes(s.toLowerCase()))
    );

    return {
      score: coverage,
      passed: coverage >= 0.8,
      feedback: coverage >= 0.8
        ? `Good coverage: ${(coverage * 100).toFixed(0)}%`
        : `Low coverage: ${(coverage * 100).toFixed(0)}%. Missing: ${missing.join(', ')}`,
      details: {
        inputScenarios,
        coveredScenarios,
        missing,
        coveragePercent: coverage * 100,
      },
    };
  }

  private extractScenarios(input: string): string[] {
    const scenarios: string[] = [];

    // Extract from JSON
    try {
      const parsed = JSON.parse(input);
      if (parsed.scenarios) {
        return parsed.scenarios;
      }
    } catch {
      // Not JSON, try other patterns
    }

    // Extract from bullet points
    const bulletMatches = input.matchAll(/[-*]\s*(.+)/g);
    for (const match of bulletMatches) {
      scenarios.push(match[1].trim());
    }

    return scenarios;
  }

  private extractCoveredScenarios(output: string): string[] {
    const scenarios: string[] = [];

    // Extract test names
    const testMatches = output.matchAll(/test\(['"]([^'"]+)['"]/g);
    for (const match of testMatches) {
      scenarios.push(match[1]);
    }

    return scenarios;
  }
}

// Best Practices Evaluator
class BestPracticesEvaluator implements Evaluator {
  name = 'BestPracticesEvaluator';

  private practices = [
    { name: 'descriptive_names', check: (code: string) => /test\(['"][a-z].*[a-z]['"]/.test(code) },
    { name: 'page_object', check: (code: string) => code.includes('Page') || code.includes('page.') },
    { name: 'explicit_waits', check: (code: string) => code.includes('waitFor') || code.includes('toBeVisible') },
    { name: 'data_testid', check: (code: string) => code.includes('data-testid') || code.includes('getByTestId') },
    { name: 'error_handling', check: (code: string) => code.includes('try') || code.includes('catch') },
  ];

  async evaluate(input: string, output: string): Promise<EvaluationResult> {
    const results = this.practices.map(p => ({
      name: p.name,
      passed: p.check(output),
    }));

    const passedCount = results.filter(r => r.passed).length;
    const score = passedCount / this.practices.length;

    const failed = results.filter(r => !r.passed).map(r => r.name);

    return {
      score,
      passed: score >= 0.6,
      feedback: failed.length > 0
        ? `Missing best practices: ${failed.join(', ')}`
        : 'Follows best practices',
      details: { results, passedCount, total: this.practices.length },
    };
  }
}

// ============================================
// 3. Evaluation Pipeline
// ============================================

class EvaluationPipeline {
  private evaluators: Evaluator[] = [];
  private weights: Map<string, number> = new Map();

  addEvaluator(evaluator: Evaluator, weight: number = 1): this {
    this.evaluators.push(evaluator);
    this.weights.set(evaluator.name, weight);
    return this;
  }

  async evaluate(
    input: string,
    output: string,
    reference?: string
  ): Promise<{
    overallScore: number;
    passed: boolean;
    results: Record<string, EvaluationResult>;
  }> {
    const results: Record<string, EvaluationResult> = {};
    let weightedSum = 0;
    let totalWeight = 0;

    for (const evaluator of this.evaluators) {
      const result = await evaluator.evaluate(input, output, reference);
      results[evaluator.name] = result;

      const weight = this.weights.get(evaluator.name) || 1;
      weightedSum += result.score * weight;
      totalWeight += weight;
    }

    const overallScore = totalWeight > 0 ? weightedSum / totalWeight : 0;

    return {
      overallScore,
      passed: overallScore >= 0.7,
      results,
    };
  }
}

// ============================================
// 4. Test Quality Evaluator
// ============================================

class TestQualityEvaluator {
  private pipeline: EvaluationPipeline;

  constructor() {
    this.pipeline = new EvaluationPipeline()
      .addEvaluator(new SyntaxEvaluator(), 1.5)
      .addEvaluator(new CoverageEvaluator(), 2.0)
      .addEvaluator(new BestPracticesEvaluator(), 1.0);
  }

  async evaluateTest(
    requirements: string,
    generatedTest: string
  ): Promise<{
    score: number;
    grade: string;
    feedback: string[];
    details: Record<string, EvaluationResult>;
  }> {
    const result = await this.pipeline.evaluate(requirements, generatedTest);

    const grade = this.scoreToGrade(result.overallScore);
    const feedback: string[] = [];

    for (const [name, evalResult] of Object.entries(result.results)) {
      if (!evalResult.passed) {
        feedback.push(`${name}: ${evalResult.feedback}`);
      }
    }

    return {
      score: result.overallScore,
      grade,
      feedback,
      details: result.results,
    };
  }

  private scoreToGrade(score: number): string {
    if (score >= 0.9) return 'A';
    if (score >= 0.8) return 'B';
    if (score >= 0.7) return 'C';
    if (score >= 0.6) return 'D';
    return 'F';
  }
}

// ============================================
// 5. Example Usage
// ============================================

async function exampleEvaluation() {
  const evaluator = new TestQualityEvaluator();

  const requirements = JSON.stringify({
    scenarios: ['login success', 'login failure', 'password reset'],
  });

  const generatedTest = `
import { test, expect } from '@playwright/test';

test('login success', async ({ page }) => {
  await page.goto('/login');
  await page.getByTestId('email').fill('user@example.com');
  await page.getByTestId('password').fill('password123');
  await page.getByTestId('submit').click();
  await expect(page).toHaveURL('/dashboard');
});

test('login failure', async ({ page }) => {
  await page.goto('/login');
  await page.getByTestId('email').fill('wrong@example.com');
  await page.getByTestId('password').fill('wrongpass');
  await page.getByTestId('submit').click();
  await expect(page.getByText('Invalid credentials')).toBeVisible();
});
  `.trim();

  const result = await evaluator.evaluateTest(requirements, generatedTest);

  console.log('=== Test Evaluation Results ===\n');
  console.log(`Score: ${(result.score * 100).toFixed(1)}%`);
  console.log(`Grade: ${result.grade}`);
  console.log('\nFeedback:');
  result.feedback.forEach(f => console.log(`  - ${f}`));

  console.log('\nDetailed Results:');
  for (const [name, detail] of Object.entries(result.details)) {
    console.log(`  ${name}: ${(detail.score * 100).toFixed(0)}% - ${detail.feedback}`);
  }
}

/**
 * EXERCISE:
 * 1. Add LLM-based evaluation for code quality
 * 2. Implement reference comparison evaluator
 * 3. Create performance evaluation metrics
 * 4. Add evaluation result persistence
 * 5. Implement evaluation dashboards
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you evaluate subjective qualities?
 * A1: Use LLM-as-judge with clear criteria, multiple
 *     evaluators for consensus, and human review for
 *     calibration. Define rubrics for consistency.
 *
 * Q2: How do you handle evaluation disagreements?
 * A2: Weight evaluators by reliability, use majority
 *     voting, flag significant disagreements for
 *     human review, and track evaluator accuracy.
 */

/**
 * LEARNING:
 * - Evaluation ensures output quality
 * - Multiple evaluators catch different issues
 * - Weighted scoring reflects priorities
 * - Feedback enables improvement
 *
 * ONE LINER:
 * "Evaluation: Measure quality, drive improvement."
 */

export { TestQualityEvaluator, EvaluationPipeline, SyntaxEvaluator };
