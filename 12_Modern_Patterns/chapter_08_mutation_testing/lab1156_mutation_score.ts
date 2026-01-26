/**
 * Lab 1156: Understanding Mutation Score
 *
 * CONCEPT:
 * Mutation score is the primary metric for test suite quality in mutation
 * testing. It measures the percentage of mutants killed by your tests.
 * A higher score indicates better test effectiveness.
 *
 * BULLET POINTS:
 * - Mutation score formula
 * - Mutant states: killed, survived, timeout, no coverage
 * - Score interpretation
 * - Setting quality thresholds
 * - Tracking score over time
 *
 * EXAMPLES:
 * - Score calculation
 * - Threshold configuration
 * - Score improvement strategies
 */

// ============================================
// 1. Mutant States
// ============================================

type MutantState = 'Killed' | 'Survived' | 'Timeout' | 'NoCoverage' | 'RuntimeError' | 'CompileError';

interface Mutant {
  id: string;
  file: string;
  line: number;
  operator: string;
  original: string;
  replacement: string;
  state: MutantState;
  killedBy?: string[];
}

const MUTANT_STATES: Record<MutantState, { description: string; countsInScore: boolean }> = {
  Killed: {
    description: 'Test failed when mutant was applied - GOOD!',
    countsInScore: true,
  },
  Survived: {
    description: 'All tests passed with mutant - test gap!',
    countsInScore: true,
  },
  Timeout: {
    description: 'Tests took too long - likely infinite loop',
    countsInScore: true,
  },
  NoCoverage: {
    description: 'No tests cover this code - dead code or test gap',
    countsInScore: false,
  },
  RuntimeError: {
    description: 'Mutant caused runtime error',
    countsInScore: false,
  },
  CompileError: {
    description: 'Mutant caused compile error',
    countsInScore: false,
  },
};

// ============================================
// 2. Mutation Score Calculator
// ============================================

interface MutationScoreResult {
  totalMutants: number;
  killed: number;
  survived: number;
  timeout: number;
  noCoverage: number;
  runtimeError: number;
  compileError: number;
  score: number;
  scoreWithNoCoverage: number;
}

class MutationScoreCalculator {
  private mutants: Mutant[] = [];

  addMutant(mutant: Mutant): void {
    this.mutants.push(mutant);
  }

  addMutants(mutants: Mutant[]): void {
    this.mutants.push(...mutants);
  }

  calculate(): MutationScoreResult {
    const counts = {
      Killed: 0,
      Survived: 0,
      Timeout: 0,
      NoCoverage: 0,
      RuntimeError: 0,
      CompileError: 0,
    };

    this.mutants.forEach(m => counts[m.state]++);

    // Standard score: (killed + timeout) / (killed + survived + timeout)
    const detected = counts.Killed + counts.Timeout;
    const total = detected + counts.Survived;
    const score = total > 0 ? (detected / total) * 100 : 0;

    // Score including no coverage
    const totalWithNoCoverage = total + counts.NoCoverage;
    const scoreWithNoCoverage = totalWithNoCoverage > 0
      ? (detected / totalWithNoCoverage) * 100
      : 0;

    return {
      totalMutants: this.mutants.length,
      killed: counts.Killed,
      survived: counts.Survived,
      timeout: counts.Timeout,
      noCoverage: counts.NoCoverage,
      runtimeError: counts.RuntimeError,
      compileError: counts.CompileError,
      score: Math.round(score * 10) / 10,
      scoreWithNoCoverage: Math.round(scoreWithNoCoverage * 10) / 10,
    };
  }

  getSurvivedMutants(): Mutant[] {
    return this.mutants.filter(m => m.state === 'Survived');
  }

  getUncoveredMutants(): Mutant[] {
    return this.mutants.filter(m => m.state === 'NoCoverage');
  }
}

// ============================================
// 3. Score Thresholds
// ============================================

interface ScoreThresholds {
  high: number;  // Green - excellent
  low: number;   // Yellow - acceptable
  break: number; // Red - fail CI
}

const RECOMMENDED_THRESHOLDS: ScoreThresholds = {
  high: 80,  // 80%+ is excellent
  low: 60,   // 60-80% is acceptable
  break: 50, // Below 50% fails CI
};

function evaluateScore(score: number, thresholds: ScoreThresholds): {
  status: 'excellent' | 'acceptable' | 'poor' | 'failing';
  color: 'green' | 'yellow' | 'orange' | 'red';
  message: string;
} {
  if (score >= thresholds.high) {
    return { status: 'excellent', color: 'green', message: 'Test suite is highly effective' };
  }
  if (score >= thresholds.low) {
    return { status: 'acceptable', color: 'yellow', message: 'Test suite is adequate but could improve' };
  }
  if (score >= thresholds.break) {
    return { status: 'poor', color: 'orange', message: 'Test suite needs improvement' };
  }
  return { status: 'failing', color: 'red', message: 'Test suite is ineffective - CI should fail' };
}

// ============================================
// 4. Stryker Threshold Configuration
// ============================================

const STRYKER_THRESHOLD_CONFIG = `
{
  "thresholds": {
    "high": 80,
    "low": 60,
    "break": 50
  }
}

// In CI, Stryker will:
// - Exit with code 0 if score >= break
// - Exit with code 1 if score < break
// - Show green for score >= high
// - Show yellow for low <= score < high
// - Show red for score < low
`;

// ============================================
// 5. Score Tracking Over Time
// ============================================

interface ScoreHistory {
  date: string;
  commit: string;
  score: number;
  mutants: number;
  killed: number;
  survived: number;
}

class ScoreTracker {
  private history: ScoreHistory[] = [];

  addEntry(entry: ScoreHistory): void {
    this.history.push(entry);
  }

  getTrend(): 'improving' | 'stable' | 'declining' {
    if (this.history.length < 2) return 'stable';

    const recent = this.history.slice(-5);
    const firstScore = recent[0].score;
    const lastScore = recent[recent.length - 1].score;
    const diff = lastScore - firstScore;

    if (diff > 5) return 'improving';
    if (diff < -5) return 'declining';
    return 'stable';
  }

  getAverageScore(): number {
    if (this.history.length === 0) return 0;
    const sum = this.history.reduce((acc, h) => acc + h.score, 0);
    return Math.round((sum / this.history.length) * 10) / 10;
  }
}

// ============================================
// 6. Example Usage
// ============================================

function exampleMutationScore(): void {
  console.log('='.repeat(50));
  console.log('📊 MUTATION SCORE ANALYSIS');
  console.log('='.repeat(50));

  // Create calculator
  const calculator = new MutationScoreCalculator();

  // Add sample mutants
  const sampleMutants: Mutant[] = [
    { id: 'M1', file: 'calc.ts', line: 10, operator: 'Arithmetic', original: '+', replacement: '-', state: 'Killed', killedBy: ['test1'] },
    { id: 'M2', file: 'calc.ts', line: 11, operator: 'Arithmetic', original: '*', replacement: '/', state: 'Killed', killedBy: ['test2'] },
    { id: 'M3', file: 'calc.ts', line: 15, operator: 'Relational', original: '>', replacement: '>=', state: 'Survived' },
    { id: 'M4', file: 'calc.ts', line: 20, operator: 'Boolean', original: 'true', replacement: 'false', state: 'Killed', killedBy: ['test3'] },
    { id: 'M5', file: 'calc.ts', line: 25, operator: 'Logical', original: '&&', replacement: '||', state: 'Timeout' },
    { id: 'M6', file: 'calc.ts', line: 30, operator: 'String', original: '"hello"', replacement: '""', state: 'NoCoverage' },
  ];

  calculator.addMutants(sampleMutants);
  const result = calculator.calculate();

  // Display results
  console.log('\n1️⃣ Mutation Score Results:\n');
  console.log(`   Total Mutants: ${result.totalMutants}`);
  console.log(`   Killed: ${result.killed}`);
  console.log(`   Survived: ${result.survived}`);
  console.log(`   Timeout: ${result.timeout}`);
  console.log(`   No Coverage: ${result.noCoverage}`);
  console.log(`\n   📈 MUTATION SCORE: ${result.score}%`);

  // Evaluate
  const evaluation = evaluateScore(result.score, RECOMMENDED_THRESHOLDS);
  console.log(`   Status: ${evaluation.status.toUpperCase()}`);
  console.log(`   ${evaluation.message}`);

  // Survived mutants
  console.log('\n2️⃣ Survived Mutants (Test Gaps):\n');
  calculator.getSurvivedMutants().forEach(m => {
    console.log(`   ${m.file}:${m.line} - ${m.original} → ${m.replacement}`);
  });

  // Formula
  console.log('\n3️⃣ Score Formula:\n');
  console.log('   Score = (Killed + Timeout) / (Killed + Survived + Timeout) × 100');
  console.log(`   Score = (${result.killed} + ${result.timeout}) / (${result.killed} + ${result.survived} + ${result.timeout}) × 100`);
  console.log(`   Score = ${result.score}%`);
}

// Run example
exampleMutationScore();

/**
 * EXERCISE:
 * 1. Run Stryker and analyze your mutation score
 * 2. Review survived mutants and add tests to kill them
 * 3. Set appropriate thresholds for your project
 * 4. Track score over time in CI
 * 5. Aim for 80%+ mutation score
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: Why are NoCoverage mutants excluded from the score?
 * A1: They indicate code that isn't tested at all. Including them
 *     would conflate "untested code" with "weak tests". They should
 *     be addressed separately.
 *
 * Q2: Is 100% mutation score achievable?
 * A2: Rarely. Some mutants are "equivalent" (same behavior as original).
 *     80%+ is excellent for most projects.
 */

/**
 * LEARNING:
 * - Mutation score = killed / (killed + survived + timeout)
 * - Higher score = more effective tests
 * - Survived mutants reveal specific test gaps
 * - Set thresholds to enforce quality in CI
 *
 * ONE LINER:
 * "Mutation score: The true measure of test effectiveness."
 */

export { MutationScoreCalculator, evaluateScore, RECOMMENDED_THRESHOLDS };
