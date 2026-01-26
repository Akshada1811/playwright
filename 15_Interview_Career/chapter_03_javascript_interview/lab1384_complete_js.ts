/**
 * Lab 1384: Complete JavaScript Review (Interview)
 *
 * CONCEPT:
 * Comprehensive JavaScript interview preparation combining all key topics:
 * closures, prototypes, ES6+, async, DOM, and common patterns.
 *
 * BULLET POINTS:
 * - Topic summary
 * - Quick reference
 * - Common questions
 * - Interview tips
 *
 * EXAMPLES:
 * - Complete review checklist
 * - Must-know concepts
 */

// ============================================
// 1. JavaScript Topics Summary
// ============================================

interface TopicSummary {
  topic: string;
  keyPoints: string[];
  commonQuestions: string[];
}

const JS_TOPICS: TopicSummary[] = [
  {
    topic: 'Closures & Scope',
    keyPoints: [
      'Closure: function + its lexical environment',
      'var is function-scoped, let/const are block-scoped',
      'Hoisting: declarations moved to top',
      'IIFE for private scope',
    ],
    commonQuestions: [
      'What is a closure and why use it?',
      'Explain hoisting',
      'var vs let vs const',
    ],
  },
  {
    topic: 'Prototypes & Inheritance',
    keyPoints: [
      'Prototype chain for property lookup',
      '__proto__ vs prototype',
      'Object.create() for inheritance',
      'ES6 classes are syntactic sugar',
    ],
    commonQuestions: [
      'How does prototype inheritance work?',
      'What is the prototype chain?',
      'How do classes relate to prototypes?',
    ],
  },
  {
    topic: 'ES6+ Features',
    keyPoints: [
      'Arrow functions: lexical this',
      'Destructuring: arrays and objects',
      'Spread/rest operators',
      'async/await for Promises',
    ],
    commonQuestions: [
      'Arrow vs regular functions',
      'Explain destructuring',
      'How does async/await work?',
    ],
  },
  {
    topic: 'Async JavaScript',
    keyPoints: [
      'Event loop: call stack, task queue, microtasks',
      'Promise states: pending, fulfilled, rejected',
      'async/await is Promise syntactic sugar',
      'Promise.all, Promise.race, Promise.allSettled',
    ],
    commonQuestions: [
      'Explain the event loop',
      'What are microtasks vs macrotasks?',
      'Promise vs async/await',
    ],
  },
  {
    topic: 'Error Handling',
    keyPoints: [
      'try/catch/finally blocks',
      'Custom error classes',
      'Async error handling patterns',
      'Global error handlers',
    ],
    commonQuestions: [
      'How to handle async errors?',
      'When to use finally?',
      'Create custom errors',
    ],
  },
];

// ============================================
// 2. Quick Reference Cheatsheet
// ============================================

const JS_CHEATSHEET = {
  closures: `
// Closure example
function counter() {
  let count = 0;
  return () => ++count;
}
const inc = counter();
inc(); // 1
inc(); // 2`,

  prototypes: `
// Prototype inheritance
function Animal(name) { this.name = name; }
Animal.prototype.speak = function() { return 'Sound'; };
const dog = new Animal('Rex');
dog.speak(); // 'Sound'`,

  es6: `
// ES6 features
const { name, age = 18 } = user;  // Destructuring
const merged = [...arr1, ...arr2]; // Spread
const double = x => x * 2;  // Arrow function`,

  async: `
// Async/await
async function fetchData() {
  try {
    const res = await fetch(url);
    return await res.json();
  } catch (err) {
    console.error(err);
  }
}`,

  eventLoop: `
// Event loop order
console.log('1');        // Sync
setTimeout(() => console.log('2'), 0);  // Macro
Promise.resolve().then(() => console.log('3'));  // Micro
// Output: 1, 3, 2`,
};

// ============================================
// 3. Interview Tips
// ============================================

const INTERVIEW_TIPS = [
  'Explain your thought process out loud',
  'Ask clarifying questions before coding',
  'Start with brute force, then optimize',
  'Discuss time and space complexity',
  'Test with edge cases',
  'Use meaningful variable names',
  'Don\'t be afraid to say "I don\'t know"',
  'Practice writing code on whiteboard/paper',
];

// ============================================
// 4. Must-Know Concepts
// ============================================

const MUST_KNOW = {
  fundamentals: ['Closures', 'Prototypes', 'this keyword', 'Event loop', 'Hoisting'],
  es6Plus: ['Arrow functions', 'Destructuring', 'Spread/rest', 'Promises', 'async/await'],
  dataStructures: ['Arrays', 'Objects', 'Maps', 'Sets', 'WeakMap/WeakSet'],
  patterns: ['Module pattern', 'Factory pattern', 'Observer pattern', 'Singleton'],
  algorithms: ['Array methods (map, filter, reduce)', 'Recursion', 'Debounce/throttle', 'Memoization'],
};

// ============================================
// 5. Example Usage
// ============================================

function reviewJavaScript(): void {
  console.log('='.repeat(50));
  console.log('📚 COMPLETE JAVASCRIPT - INTERVIEW REVIEW');
  console.log('='.repeat(50));

  // Topics
  console.log('\n1️⃣ Key Topics:\n');
  JS_TOPICS.forEach(t => {
    console.log(`   📌 ${t.topic}`);
    console.log(`      Key: ${t.keyPoints[0]}`);
  });

  // Must Know
  console.log('\n2️⃣ Must-Know Concepts:\n');
  Object.entries(MUST_KNOW).slice(0, 3).forEach(([cat, items]) => {
    console.log(`   ${cat}: ${items.slice(0, 3).join(', ')}`);
  });

  // Tips
  console.log('\n3️⃣ Interview Tips:\n');
  INTERVIEW_TIPS.slice(0, 4).forEach(tip => {
    console.log(`   ✅ ${tip}`);
  });
}

// Run review
reviewJavaScript();

/**
 * EXERCISE:
 * 1. Review each topic thoroughly
 * 2. Practice explaining concepts
 * 3. Code solutions from memory
 * 4. Mock interview practice
 * 5. Time yourself solving problems
 */

/**
 * LEARNING:
 * - Know the fundamentals deeply
 * - Be able to explain and code
 * - Practice under time pressure
 * - Stay calm and think out loud
 *
 * ONE LINER:
 * "JavaScript mastery: understand deeply, explain clearly, code confidently."
 */

export { JS_TOPICS, JS_CHEATSHEET, INTERVIEW_TIPS, MUST_KNOW };
