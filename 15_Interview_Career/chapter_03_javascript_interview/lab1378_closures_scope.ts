/**
 * Lab 1378: Closures & Scope (JavaScript Interview)
 *
 * CONCEPT:
 * Closures and scope are fundamental JavaScript concepts tested in interviews.
 * A closure is a function that has access to variables from its outer scope.
 *
 * BULLET POINTS:
 * - Lexical scope
 * - Closure creation
 * - Scope chain
 * - var vs let vs const
 * - IIFE pattern
 *
 * EXAMPLES:
 * - Private variables
 * - Function factories
 * - Event handlers
 */

// ============================================
// 1. Interview Questions - Closures & Scope
// ============================================

interface InterviewQuestion {
  question: string;
  answer: string;
  difficulty: 'easy' | 'medium' | 'hard';
  codeExample?: string;
}

const CLOSURE_QUESTIONS: InterviewQuestion[] = [
  {
    question: 'What is a closure in JavaScript?',
    answer: `A closure is a function that retains access to variables from its
lexical scope even after the outer function has returned. It "closes over"
the variables it needs.`,
    difficulty: 'easy',
    codeExample: `function createCounter() {
  let count = 0;  // Private variable
  return function() {
    return ++count;  // Closure accesses count
  };
}

const counter = createCounter();
console.log(counter()); // 1
console.log(counter()); // 2`,
  },
  {
    question: 'What is the output of this code?',
    answer: `Output: 5, 5, 5, 5, 5 (all fives)
Because var is function-scoped, all callbacks share the same i.
When they execute, i is already 5.`,
    difficulty: 'medium',
    codeExample: `for (var i = 0; i < 5; i++) {
  setTimeout(function() {
    console.log(i);
  }, 100);
}

// Fix with let (block-scoped):
for (let i = 0; i < 5; i++) {
  setTimeout(() => console.log(i), 100);
} // Output: 0, 1, 2, 3, 4`,
  },
  {
    question: 'How do you create private variables in JavaScript?',
    answer: `Use closures to encapsulate private state:`,
    difficulty: 'medium',
    codeExample: `function createBankAccount(initial) {
  let balance = initial;  // Private

  return {
    deposit(amount) { balance += amount; },
    withdraw(amount) {
      if (amount <= balance) {
        balance -= amount;
        return true;
      }
      return false;
    },
    getBalance() { return balance; }
  };
}`,
  },
  {
    question: 'Explain the scope chain in JavaScript.',
    answer: `When accessing a variable, JavaScript looks in:
1. Local scope (current function)
2. Outer function scopes (if nested)
3. Global scope
This chain is determined at definition time (lexical), not call time.`,
    difficulty: 'medium',
  },
  {
    question: 'What is an IIFE and why use it?',
    answer: `IIFE = Immediately Invoked Function Expression.
Creates a private scope to avoid polluting global namespace.`,
    difficulty: 'easy',
    codeExample: `(function() {
  var privateVar = 'secret';
  // Module code here
})();

// Modern alternative: ES6 modules or block scope with let/const`,
  },
];

// ============================================
// 2. Closure Examples
// ============================================

// Example 1: Function Factory
function multiplier(factor: number): (n: number) => number {
  return (n: number) => n * factor;  // Closure over 'factor'
}

const double = multiplier(2);
const triple = multiplier(3);

// Example 2: Memoization with Closure
function memoize<T>(fn: (arg: string) => T): (arg: string) => T {
  const cache: Record<string, T> = {};  // Private cache

  return (arg: string): T => {
    if (arg in cache) {
      console.log('   Cache hit!');
      return cache[arg];
    }
    console.log('   Computing...');
    cache[arg] = fn(arg);
    return cache[arg];
  };
}

// Example 3: Event Handler Factory
function createButtonHandler(buttonId: string) {
  let clickCount = 0;  // Private state per button

  return function handleClick() {
    clickCount++;
    console.log(`Button ${buttonId} clicked ${clickCount} times`);
  };
}

// ============================================
// 3. Common Pitfalls
// ============================================

const CLOSURE_PITFALLS = [
  {
    issue: 'Loop variable capture with var',
    wrong: `for (var i = 0; i < 3; i++) { setTimeout(() => log(i), 100); }`,
    correct: `for (let i = 0; i < 3; i++) { setTimeout(() => log(i), 100); }`,
  },
  {
    issue: 'Memory leaks with large closures',
    wrong: `function bad() { const largeData = [...]; return () => largeData[0]; }`,
    correct: `function good() { const needed = largeData[0]; return () => needed; }`,
  },
  {
    issue: 'Accidental global variables',
    wrong: `function bad() { x = 5; } // Creates global x`,
    correct: `function good() { let x = 5; } // Local x`,
  },
];

// ============================================
// 4. Example Usage
// ============================================

function reviewClosures(): void {
  console.log('='.repeat(50));
  console.log('🔒 CLOSURES & SCOPE - INTERVIEW REVIEW');
  console.log('='.repeat(50));

  // Questions
  console.log('\n1️⃣ Interview Questions:\n');
  CLOSURE_QUESTIONS.slice(0, 3).forEach((q, i) => {
    console.log(`   Q${i + 1} [${q.difficulty}]: ${q.question}`);
    console.log(`   A: ${q.answer.split('\n')[0]}...\n`);
  });

  // Examples
  console.log('2️⃣ Closure Examples:\n');
  console.log(`   double(5) = ${double(5)}`);
  console.log(`   triple(5) = ${triple(5)}`);

  // Memoization demo
  console.log('\n   Memoization:');
  const memoizedFn = memoize((s: string) => s.toUpperCase());
  console.log(`   First call: ${memoizedFn('hello')}`);
  console.log(`   Second call: ${memoizedFn('hello')}`);

  // Pitfalls
  console.log('\n3️⃣ Common Pitfalls:\n');
  CLOSURE_PITFALLS.forEach(p => {
    console.log(`   ⚠️ ${p.issue}`);
  });
}

// Run review
reviewClosures();

/**
 * EXERCISE:
 * 1. Explain closures without jargon
 * 2. Write a debounce function using closures
 * 3. Implement a module pattern
 * 4. Fix closure bugs in examples
 * 5. Practice whiteboard coding
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: Implement a once() function that only runs a function once.
 * A1: function once(fn) {
 *       let called = false, result;
 *       return (...args) => {
 *         if (!called) { called = true; result = fn(...args); }
 *         return result;
 *       };
 *     }
 *
 * Q2: What's the difference between lexical and dynamic scope?
 * A2: Lexical scope is determined at write time (JS uses this).
 *     Dynamic scope would be based on call stack (JS doesn't use this).
 */

/**
 * LEARNING:
 * - Closures = function + lexical environment
 * - Use let/const to avoid var scoping issues
 * - Closures enable private state and factories
 * - Be mindful of memory with large closures
 *
 * ONE LINER:
 * "Closures: Functions that remember their birthplace."
 */

export { CLOSURE_QUESTIONS, CLOSURE_PITFALLS, multiplier, memoize, createButtonHandler };
