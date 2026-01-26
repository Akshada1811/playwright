/**
 * Lab 1151: Mutation Testing Introduction
 *
 * CONCEPT:
 * Mutation testing evaluates the quality of your tests by introducing small
 * changes (mutations) to your code and checking if tests catch them. If a
 * mutation survives (tests still pass), your tests have a gap.
 *
 * BULLET POINTS:
 * - Mutants: Small code changes (e.g., > to >=, true to false)
 * - Killed mutants: Tests fail, detecting the change (good!)
 * - Survived mutants: Tests pass despite change (test gap!)
 * - Mutation score: % of mutants killed (higher = better tests)
 * - Stryker: Popular mutation testing framework for JS/TS
 *
 * EXAMPLES:
 * - Change `>` to `>=` in a comparison
 * - Change `true` to `false` in a return
 * - Remove a function call
 */

// ============================================
// 1. Understanding Mutations
// ============================================

// Original code
function calculateDiscount(price: number, quantity: number): number {
  if (quantity > 10) {
    return price * 0.9; // 10% discount
  }
  if (quantity > 5) {
    return price * 0.95; // 5% discount
  }
  return price;
}

// Mutation 1: Change > to >= (Boundary mutation)
function calculateDiscount_mutant1(price: number, quantity: number): number {
  if (quantity >= 10) {  // MUTATED: > to >=
    return price * 0.9;
  }
  if (quantity > 5) {
    return price * 0.95;
  }
  return price;
}

// Mutation 2: Change 0.9 to 0.95 (Arithmetic mutation)
function calculateDiscount_mutant2(price: number, quantity: number): number {
  if (quantity > 10) {
    return price * 0.95;  // MUTATED: 0.9 to 0.95
  }
  if (quantity > 5) {
    return price * 0.95;
  }
  return price;
}

// Mutation 3: Remove condition (Statement deletion)
function calculateDiscount_mutant3(price: number, quantity: number): number {
  // MUTATED: First if block removed
  if (quantity > 5) {
    return price * 0.95;
  }
  return price;
}

// ============================================
// 2. Test Suite Analysis
// ============================================

// Weak test suite - many mutants survive
const weakTests = {
  'test basic discount': () => {
    const result = calculateDiscount(100, 15);
    // Only checks that some discount is applied
    return result < 100;
  },
};

// Strong test suite - kills most mutants
const strongTests = {
  'test no discount for quantity <= 5': () => {
    const result = calculateDiscount(100, 5);
    return result === 100; // Exact value check
  },

  'test 5% discount for quantity 6-10': () => {
    const result = calculateDiscount(100, 6);
    return result === 95; // Exact value check
  },

  'test 10% discount for quantity > 10': () => {
    const result = calculateDiscount(100, 11);
    return result === 90; // Exact value check
  },

  'test boundary at quantity 10': () => {
    const result = calculateDiscount(100, 10);
    return result === 95; // Tests boundary - kills >= mutation
  },
};

// ============================================
// 3. Mutation Types
// ============================================

interface MutationType {
  name: string;
  description: string;
  example: { original: string; mutated: string };
}

const MUTATION_TYPES: MutationType[] = [
  {
    name: 'Arithmetic Operator',
    description: 'Replace +, -, *, / with each other',
    example: { original: 'a + b', mutated: 'a - b' },
  },
  {
    name: 'Relational Operator',
    description: 'Replace <, >, <=, >=, ==, != with each other',
    example: { original: 'a > b', mutated: 'a >= b' },
  },
  {
    name: 'Logical Operator',
    description: 'Replace &&, ||, ! with each other',
    example: { original: 'a && b', mutated: 'a || b' },
  },
  {
    name: 'Boolean Literal',
    description: 'Replace true with false and vice versa',
    example: { original: 'return true', mutated: 'return false' },
  },
  {
    name: 'String Literal',
    description: 'Replace string with empty string',
    example: { original: '"hello"', mutated: '""' },
  },
  {
    name: 'Statement Deletion',
    description: 'Remove entire statements',
    example: { original: 'doSomething();', mutated: '// removed' },
  },
  {
    name: 'Return Value',
    description: 'Change return values',
    example: { original: 'return x', mutated: 'return 0' },
  },
];

// ============================================
// 4. Mutation Score Calculator
// ============================================

interface MutationResult {
  mutantId: string;
  status: 'killed' | 'survived' | 'timeout' | 'error';
  killedBy?: string;
}

class MutationScoreCalculator {
  private results: MutationResult[] = [];

  addResult(result: MutationResult): void {
    this.results.push(result);
  }

  getScore(): number {
    const killed = this.results.filter(r => r.status === 'killed').length;
    const total = this.results.filter(r =>
      r.status === 'killed' || r.status === 'survived'
    ).length;

    return total > 0 ? (killed / total) * 100 : 0;
  }

  getReport(): string {
    const killed = this.results.filter(r => r.status === 'killed').length;
    const survived = this.results.filter(r => r.status === 'survived').length;
    const timeout = this.results.filter(r => r.status === 'timeout').length;
    const error = this.results.filter(r => r.status === 'error').length;

    return `
📊 MUTATION TESTING REPORT
==========================
Total Mutants: ${this.results.length}
✅ Killed: ${killed}
❌ Survived: ${survived}
⏱️ Timeout: ${timeout}
⚠️ Error: ${error}

Mutation Score: ${this.getScore().toFixed(2)}%

${survived > 0 ? '⚠️ Surviving mutants indicate test gaps!' : '✅ All mutants killed!'}
    `.trim();
  }

  getSurvivedMutants(): MutationResult[] {
    return this.results.filter(r => r.status === 'survived');
  }
}

// ============================================
// 5. Example Usage
// ============================================

function demonstrateMutationTesting() {
  const calculator = new MutationScoreCalculator();

  // Simulate mutation testing results
  calculator.addResult({ mutantId: 'M1', status: 'killed', killedBy: 'test boundary' });
  calculator.addResult({ mutantId: 'M2', status: 'killed', killedBy: 'test exact value' });
  calculator.addResult({ mutantId: 'M3', status: 'survived' }); // Test gap!
  calculator.addResult({ mutantId: 'M4', status: 'killed', killedBy: 'test no discount' });
  calculator.addResult({ mutantId: 'M5', status: 'timeout' });

  console.log(calculator.getReport());

  // Show surviving mutants
  const survived = calculator.getSurvivedMutants();
  if (survived.length > 0) {
    console.log('\n🔍 Surviving Mutants (need better tests):');
    survived.forEach(m => console.log(`  - ${m.mutantId}`));
  }
}

/**
 * EXERCISE:
 * 1. Install Stryker: npm install @stryker-mutator/core
 * 2. Configure stryker.conf.json for your project
 * 3. Run mutation testing on your test suite
 * 4. Analyze surviving mutants and improve tests
 * 5. Aim for 80%+ mutation score
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What's the difference between code coverage and mutation score?
 * A1: Code coverage shows which lines are executed. Mutation score
 *     shows if tests actually verify the code's behavior. You can
 *     have 100% coverage but low mutation score.
 *
 * Q2: Why might a mutant survive?
 * A2: Tests don't check the specific behavior that was mutated.
 *     For example, testing `result < 100` instead of `result === 90`.
 */

/**
 * LEARNING:
 * - Mutation testing measures test quality, not just coverage
 * - Surviving mutants reveal test gaps
 * - Boundary mutations often survive weak tests
 * - Aim for high mutation score, not just coverage
 *
 * ONE LINER:
 * "Mutation testing: If your tests don't catch bugs, they're not testing."
 */

export { MutationScoreCalculator, MUTATION_TYPES, calculateDiscount };
