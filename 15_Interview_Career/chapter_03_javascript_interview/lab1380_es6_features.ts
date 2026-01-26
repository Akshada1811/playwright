/**
 * Lab 1380: ES6+ Features (JavaScript Interview)
 *
 * CONCEPT:
 * ES6 (ECMAScript 2015) and later versions introduced major features.
 * Understanding these is essential for modern JavaScript interviews.
 *
 * BULLET POINTS:
 * - let/const vs var
 * - Arrow functions
 * - Destructuring
 * - Spread/Rest operators
 * - Promises and async/await
 * - Template literals
 * - Modules
 *
 * EXAMPLES:
 * - Feature comparisons
 * - Common use cases
 * - Interview code challenges
 */

// ============================================
// 1. Interview Questions - ES6 Features
// ============================================

interface InterviewQuestion {
  question: string;
  answer: string;
  difficulty: 'easy' | 'medium' | 'hard';
  codeExample?: string;
}

const ES6_QUESTIONS: InterviewQuestion[] = [
  {
    question: 'What is the difference between let, const, and var?',
    answer: `var: Function-scoped, hoisted, can be redeclared
let: Block-scoped, not hoisted (TDZ), can be reassigned
const: Block-scoped, not hoisted (TDZ), cannot be reassigned`,
    difficulty: 'easy',
    codeExample: `// var is function-scoped
function test() {
  if (true) { var x = 1; }
  console.log(x); // 1 (accessible)
}

// let/const are block-scoped
function test2() {
  if (true) { let y = 1; }
  console.log(y); // ReferenceError
}`,
  },
  {
    question: 'What are arrow functions and how do they differ from regular functions?',
    answer: `Arrow functions: Shorter syntax, no own 'this' (lexical this),
no 'arguments' object, cannot be used as constructors,
no prototype property.`,
    difficulty: 'medium',
    codeExample: `const obj = {
  name: 'Test',
  regular: function() { return this.name; },  // 'Test'
  arrow: () => this.name  // undefined (lexical this)
};

// Can't use as constructor
const Arrow = () => {};
new Arrow();  // TypeError`,
  },
  {
    question: 'Explain destructuring in JavaScript.',
    answer: `Destructuring extracts values from arrays/objects into variables.`,
    difficulty: 'easy',
    codeExample: `// Array destructuring
const [a, b, ...rest] = [1, 2, 3, 4];  // a=1, b=2, rest=[3,4]

// Object destructuring
const { name, age = 18 } = { name: 'John' };  // name='John', age=18

// Nested destructuring
const { address: { city } } = user;

// Function parameter destructuring
function greet({ name, age }) { return \`\${name} is \${age}\`; }`,
  },
  {
    question: 'What is the spread operator and its uses?',
    answer: `Spread (...) expands iterables into individual elements.
Uses: Copy arrays/objects, merge arrays/objects, function arguments.`,
    difficulty: 'easy',
    codeExample: `// Array spread
const arr1 = [1, 2];
const arr2 = [...arr1, 3, 4];  // [1, 2, 3, 4]

// Object spread
const obj1 = { a: 1 };
const obj2 = { ...obj1, b: 2 };  // { a: 1, b: 2 }

// Function call
Math.max(...[1, 2, 3]);  // 3`,
  },
  {
    question: 'What is the difference between Promise.all, race, allSettled, and any?',
    answer: `all: Resolves when ALL resolve, rejects if ANY rejects
race: Resolves/rejects with FIRST to settle
allSettled: Waits for ALL to settle, never rejects
any: Resolves with FIRST to resolve, rejects if ALL reject`,
    difficulty: 'hard',
    codeExample: `const p1 = Promise.resolve(1);
const p2 = Promise.reject('error');
const p3 = Promise.resolve(3);

Promise.all([p1, p3]);       // [1, 3]
Promise.race([p1, p2]);      // 1 (first to settle)
Promise.allSettled([p1, p2]); // [{status, value}, {status, reason}]
Promise.any([p2, p3]);       // 3 (first to resolve)`,
  },
];

// ============================================
// 2. ES6+ Feature Examples
// ============================================

// Template literals
const name = 'World';
const greeting = `Hello, ${name}!`;
const multiline = `
  Line 1
  Line 2
`;

// Default parameters
function greet(name: string = 'Guest', greeting: string = 'Hello') {
  return `${greeting}, ${name}!`;
}

// Rest parameters
function sum(...numbers: number[]): number {
  return numbers.reduce((a, b) => a + b, 0);
}

// Object shorthand
const x = 1, y = 2;
const point = { x, y };  // { x: 1, y: 2 }

// Computed property names
const prop = 'dynamic';
const obj = { [prop]: 'value' };  // { dynamic: 'value' }

// Optional chaining & nullish coalescing
const user = { address: { city: 'NYC' } };
const city = user?.address?.city ?? 'Unknown';

// Array methods
const numbers = [1, 2, 3, 4, 5];
const doubled = numbers.map(n => n * 2);
const evens = numbers.filter(n => n % 2 === 0);
const total = numbers.reduce((sum, n) => sum + n, 0);
const found = numbers.find(n => n > 3);
const hasEven = numbers.some(n => n % 2 === 0);
const allPositive = numbers.every(n => n > 0);

// ============================================
// 3. Quick Reference
// ============================================

const ES6_CHEATSHEET = {
  variables: [
    'let    - block-scoped, reassignable',
    'const  - block-scoped, not reassignable',
    'var    - function-scoped (avoid)',
  ],
  functions: [
    '() => {}           // Arrow function',
    'fn(a = 1)          // Default parameter',
    'fn(...args)        // Rest parameter',
  ],
  objects: [
    '{ x, y }           // Property shorthand',
    '{ [key]: val }     // Computed property',
    '{ ...obj }         // Spread',
  ],
  arrays: [
    '[a, b, ...rest]    // Destructuring',
    '[...arr]           // Spread/copy',
    'arr.map/filter/reduce/find/some/every',
  ],
};

// ============================================
// 4. Example Usage
// ============================================

function reviewES6(): void {
  console.log('='.repeat(50));
  console.log('✨ ES6+ FEATURES - INTERVIEW REVIEW');
  console.log('='.repeat(50));

  // Questions
  console.log('\n1️⃣ Interview Questions:\n');
  ES6_QUESTIONS.slice(0, 3).forEach((q, i) => {
    console.log(`   Q${i + 1} [${q.difficulty}]: ${q.question}`);
    console.log(`   A: ${q.answer.split('\n')[0]}...\n`);
  });

  // Examples
  console.log('2️⃣ Feature Examples:\n');
  console.log(`   Template: ${greeting}`);
  console.log(`   Default params: ${greet()}`);
  console.log(`   Rest/Sum: ${sum(1, 2, 3, 4, 5)}`);
  console.log(`   Optional chain: ${city}`);

  // Cheatsheet
  console.log('\n3️⃣ Quick Reference:\n');
  Object.entries(ES6_CHEATSHEET).forEach(([category, items]) => {
    console.log(`   ${category}: ${items[0]}`);
  });
}

// Run review
reviewES6();

/**
 * EXERCISE:
 * 1. Convert ES5 code to ES6
 * 2. Use destructuring in function params
 * 3. Implement Promise.all use case
 * 4. Practice spread/rest operators
 * 5. Write async/await examples
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What is the Temporal Dead Zone (TDZ)?
 * A1: The time between entering scope and declaration.
 *     Accessing let/const before declaration throws ReferenceError.
 *
 * Q2: How do you deep clone an object?
 * A2: structuredClone(obj) // Modern
 *     JSON.parse(JSON.stringify(obj)) // Old way, has limitations
 */

/**
 * LEARNING:
 * - Use const by default, let when needed
 * - Arrow functions for callbacks, regular for methods
 * - Destructuring makes code cleaner
 * - async/await over .then() chains
 *
 * ONE LINER:
 * "ES6+: Write less, do more, read easier."
 */

export { ES6_QUESTIONS, ES6_CHEATSHEET, greet, sum };
