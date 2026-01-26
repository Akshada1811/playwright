/**
 * Lab 1153: Mutant Types and Operators
 *
 * CONCEPT:
 * Mutation testing creates different types of mutants by applying mutation
 * operators to your code. Understanding these types helps you write tests
 * that catch specific categories of bugs.
 *
 * BULLET POINTS:
 * - Arithmetic operators: +, -, *, /, %
 * - Relational operators: <, >, <=, >=, ==, !=
 * - Logical operators: &&, ||, !
 * - Literal mutations: true/false, strings, numbers
 * - Statement mutations: deletion, duplication
 *
 * EXAMPLES:
 * - Each mutation type with code examples
 * - Tests that kill each type
 * - Common surviving patterns
 */

// ============================================
// 1. Mutation Operator Categories
// ============================================

interface MutationOperator {
  name: string;
  category: string;
  description: string;
  original: string;
  mutations: string[];
  testStrategy: string;
}

const MUTATION_OPERATORS: MutationOperator[] = [
  // Arithmetic Operators
  {
    name: 'ArithmeticOperator',
    category: 'Arithmetic',
    description: 'Replace arithmetic operators',
    original: 'a + b',
    mutations: ['a - b', 'a * b', 'a / b', 'a % b'],
    testStrategy: 'Test with values where different operators give different results',
  },
  {
    name: 'UnaryOperator',
    category: 'Arithmetic',
    description: 'Replace unary operators',
    original: '-a',
    mutations: ['+a', 'a'],
    testStrategy: 'Test with positive and negative numbers',
  },

  // Relational Operators
  {
    name: 'EqualityOperator',
    category: 'Relational',
    description: 'Replace equality operators',
    original: 'a === b',
    mutations: ['a !== b', 'true', 'false'],
    testStrategy: 'Test equal and unequal values',
  },
  {
    name: 'RelationalOperator',
    category: 'Relational',
    description: 'Replace comparison operators',
    original: 'a < b',
    mutations: ['a <= b', 'a > b', 'a >= b', 'true', 'false'],
    testStrategy: 'Test boundary values (a=b, a=b-1, a=b+1)',
  },

  // Logical Operators
  {
    name: 'LogicalOperator',
    category: 'Logical',
    description: 'Replace logical operators',
    original: 'a && b',
    mutations: ['a || b', 'a', 'b', 'true', 'false'],
    testStrategy: 'Test all combinations: TT, TF, FT, FF',
  },
  {
    name: 'ConditionalExpression',
    category: 'Logical',
    description: 'Replace conditional expressions',
    original: 'a ? b : c',
    mutations: ['a ? c : b', 'b', 'c'],
    testStrategy: 'Test both branches of conditional',
  },

  // Literal Mutations
  {
    name: 'BooleanLiteral',
    category: 'Literal',
    description: 'Replace boolean literals',
    original: 'true',
    mutations: ['false'],
    testStrategy: 'Assert specific boolean values',
  },
  {
    name: 'StringLiteral',
    category: 'Literal',
    description: 'Replace string literals',
    original: '"hello"',
    mutations: ['""', '"Stryker was here!"'],
    testStrategy: 'Assert exact string values',
  },
  {
    name: 'ArrayDeclaration',
    category: 'Literal',
    description: 'Replace array declarations',
    original: '[1, 2, 3]',
    mutations: ['[]'],
    testStrategy: 'Test array length and contents',
  },

  // Statement Mutations
  {
    name: 'BlockStatement',
    category: 'Statement',
    description: 'Remove block statements',
    original: 'if (x) { doSomething(); }',
    mutations: ['if (x) { }'],
    testStrategy: 'Verify side effects of block',
  },
  {
    name: 'OptionalChaining',
    category: 'Statement',
    description: 'Remove optional chaining',
    original: 'obj?.prop',
    mutations: ['obj.prop'],
    testStrategy: 'Test with null/undefined objects',
  },
];

// ============================================
// 2. Code Examples for Each Type
// ============================================

// Original function with multiple mutation points
function processOrder(quantity: number, price: number, isPremium: boolean): {
  total: number;
  discount: number;
  message: string;
} {
  let discount = 0;
  let message = 'Standard order';

  // Arithmetic mutation point
  let total = quantity * price;

  // Relational mutation point
  if (quantity > 10) {
    discount = total * 0.1;
  }

  // Logical mutation point
  if (isPremium && quantity >= 5) {
    discount += total * 0.05;
    message = 'Premium discount applied';
  }

  // Boolean mutation point
  const hasDiscount = discount > 0;

  return {
    total: total - discount,
    discount,
    message: hasDiscount ? message : 'No discount',
  };
}

// ============================================
// 3. Tests That Kill Each Mutant Type
// ============================================

const MUTANT_KILLING_TESTS = {
  // Kills arithmetic mutations
  arithmeticTests: [
    {
      name: 'multiplication vs addition',
      test: () => {
        const result = processOrder(3, 10, false);
        // 3 * 10 = 30, but 3 + 10 = 13
        return result.total === 30;
      },
    },
  ],

  // Kills relational mutations
  relationalTests: [
    {
      name: 'boundary at quantity 10',
      test: () => {
        const at10 = processOrder(10, 10, false);
        const at11 = processOrder(11, 10, false);
        // quantity > 10 means 10 gets no discount, 11 gets discount
        return at10.discount === 0 && at11.discount > 0;
      },
    },
  ],

  // Kills logical mutations
  logicalTests: [
    {
      name: 'premium AND quantity check',
      test: () => {
        const premiumLowQty = processOrder(4, 10, true);
        const premiumHighQty = processOrder(5, 10, true);
        const nonPremiumHighQty = processOrder(5, 10, false);
        // Both conditions must be true
        return (
          premiumLowQty.message === 'No discount' &&
          premiumHighQty.message === 'Premium discount applied' &&
          nonPremiumHighQty.message === 'No discount'
        );
      },
    },
  ],

  // Kills string literal mutations
  stringTests: [
    {
      name: 'exact message check',
      test: () => {
        const result = processOrder(5, 10, true);
        return result.message === 'Premium discount applied';
      },
    },
  ],
};

// ============================================
// 4. Mutant Type Analyzer
// ============================================

class MutantTypeAnalyzer {
  static getMutationsForCode(code: string): string[] {
    const mutations: string[] = [];

    // Check for arithmetic operators
    if (/[+\-*/%]/.test(code)) {
      mutations.push('ArithmeticOperator');
    }

    // Check for relational operators
    if (/[<>]=?|[!=]==?/.test(code)) {
      mutations.push('RelationalOperator', 'EqualityOperator');
    }

    // Check for logical operators
    if (/&&|\|\||!/.test(code)) {
      mutations.push('LogicalOperator');
    }

    // Check for boolean literals
    if (/\b(true|false)\b/.test(code)) {
      mutations.push('BooleanLiteral');
    }

    // Check for string literals
    if (/"[^"]*"|'[^']*'/.test(code)) {
      mutations.push('StringLiteral');
    }

    return mutations;
  }

  static getTestStrategy(mutationType: string): string {
    const operator = MUTATION_OPERATORS.find(op => op.name === mutationType);
    return operator?.testStrategy || 'Unknown mutation type';
  }
}

// ============================================
// 5. Example Usage
// ============================================

function exampleMutantTypes(): void {
  console.log('='.repeat(50));
  console.log('🧬 MUTANT TYPES AND OPERATORS');
  console.log('='.repeat(50));

  // Show categories
  const categories = [...new Set(MUTATION_OPERATORS.map(op => op.category))];
  console.log('\n📂 Categories:', categories.join(', '));

  // Show operators by category
  categories.forEach(cat => {
    console.log(`\n${cat}:`);
    MUTATION_OPERATORS
      .filter(op => op.category === cat)
      .forEach(op => {
        console.log(`  ${op.name}: ${op.original} → ${op.mutations[0]}`);
      });
  });

  // Analyze sample code
  console.log('\n🔍 Analyzing sample code...');
  const sampleCode = 'if (x > 10 && y === true) { return x + y; }';
  const mutations = MutantTypeAnalyzer.getMutationsForCode(sampleCode);
  console.log(`   Potential mutations: ${mutations.join(', ')}`);
}

// Run example
exampleMutantTypes();

/**
 * EXERCISE:
 * 1. Identify mutation points in your code
 * 2. Write tests that kill each mutation type
 * 3. Focus on boundary conditions for relational operators
 * 4. Test all branches for logical operators
 * 5. Assert exact values, not just truthy/falsy
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: Which mutation type is hardest to kill?
 * A1: Boundary mutations (> to >=) often survive because
 *     tests don't check exact boundary values.
 *
 * Q2: Should you exclude any mutation types?
 * A2: StringLiteral mutations often create noise.
 *     Exclude them if they don't add value.
 */

/**
 * LEARNING:
 * - Different mutation types test different aspects
 * - Boundary mutations require boundary tests
 * - Logical mutations need all condition combinations
 * - Assert exact values, not just truthiness
 *
 * ONE LINER:
 * "Know your mutants: Each type reveals a different test gap."
 */

export { MUTATION_OPERATORS, MutantTypeAnalyzer, processOrder };
