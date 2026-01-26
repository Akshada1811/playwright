/**
 * Lab 1376: JavaScript Fundamentals Interview Questions
 *
 * CONCEPT:
 * JavaScript fundamentals are essential for any SDET/QA role.
 * Interviewers test your understanding of core concepts like
 * hoisting, closures, this keyword, and event loop.
 *
 * BULLET POINTS:
 * - Hoisting: Variable and function declarations move to top
 * - Closures: Functions remember their lexical scope
 * - this: Context depends on how function is called
 * - Event Loop: How JS handles async operations
 * - Prototypes: JavaScript's inheritance mechanism
 *
 * EXAMPLES:
 * Common interview questions with detailed explanations.
 */

// ============================================
// Q1: Explain var, let, and const
// ============================================

// var - Function scoped, hoisted, can be redeclared
function varExample() {
  console.log(x); // undefined (hoisted)
  var x = 10;
  var x = 20; // OK - can redeclare

  if (true) {
    var y = 30; // Function scoped, not block scoped
  }
  console.log(y); // 30 - accessible outside block
}

// let - Block scoped, not hoisted (TDZ), can't redeclare
function letExample() {
  // console.log(a); // ReferenceError - Temporal Dead Zone
  let a = 10;
  // let a = 20; // Error - can't redeclare

  if (true) {
    let b = 30; // Block scoped
  }
  // console.log(b); // Error - not accessible
}

// const - Block scoped, must initialize, can't reassign
function constExample() {
  const PI = 3.14;
  // PI = 3.15; // Error - can't reassign

  const arr = [1, 2, 3];
  arr.push(4); // OK - can modify contents
  // arr = [5, 6]; // Error - can't reassign
}

// ANSWER: Use const by default, let when reassignment needed, avoid var.

// ============================================
// Q2: What is hoisting?
// ============================================

// Function declarations are fully hoisted
sayHello(); // Works!
function sayHello() {
  console.log('Hello!');
}

// Function expressions are NOT hoisted
// sayGoodbye(); // Error: sayGoodbye is not a function
var sayGoodbye = function() {
  console.log('Goodbye!');
};

// var is hoisted but not initialized
console.log(hoistedVar); // undefined
var hoistedVar = 'I am hoisted';

// let/const are hoisted but in TDZ
// console.log(hoistedLet); // ReferenceError
let hoistedLet = 'I am in TDZ until here';

// ANSWER: Hoisting moves declarations to top of scope.
// Functions are fully hoisted, var is hoisted as undefined,
// let/const are hoisted but in Temporal Dead Zone.

// ============================================
// Q3: Explain closures
// ============================================

function createCounter() {
  let count = 0; // Private variable

  return {
    increment: function() {
      count++;
      return count;
    },
    decrement: function() {
      count--;
      return count;
    },
    getCount: function() {
      return count;
    }
  };
}

const counter = createCounter();
console.log(counter.increment()); // 1
console.log(counter.increment()); // 2
console.log(counter.getCount()); // 2
// console.log(count); // Error - count is private

// Common interview trap: Closures in loops
function loopProblem() {
  for (var i = 0; i < 3; i++) {
    setTimeout(() => console.log(i), 100); // Prints: 3, 3, 3
  }
}

function loopSolution() {
  for (let i = 0; i < 3; i++) {
    setTimeout(() => console.log(i), 100); // Prints: 0, 1, 2
  }
}

// ANSWER: Closures allow inner functions to access outer scope
// even after the outer function has returned.

// ============================================
// Q4: Explain 'this' keyword
// ============================================

const obj = {
  name: 'Object',
  regularFunction: function() {
    console.log(this.name); // 'Object' - this refers to obj
  },
  arrowFunction: () => {
    console.log(this); // Window/global - arrow functions don't have own this
  }
};

// this in different contexts
function showThis() {
  console.log(this);
}

showThis(); // Window (non-strict) or undefined (strict mode)
obj.regularFunction(); // obj
showThis.call({ name: 'Custom' }); // { name: 'Custom' }
showThis.bind({ name: 'Bound' })(); // { name: 'Bound' }

// ANSWER: 'this' depends on how function is called:
// - Regular function: depends on caller
// - Arrow function: inherits from enclosing scope
// - call/apply/bind: explicitly set this

// ============================================
// Q5: Explain the Event Loop
// ============================================

console.log('1'); // Sync - runs first

setTimeout(() => console.log('2'), 0); // Macro task - runs last

Promise.resolve().then(() => console.log('3')); // Micro task - runs second

console.log('4'); // Sync - runs first

// Output: 1, 4, 3, 2

/*
Event Loop Order:
1. Call Stack (synchronous code)
2. Microtask Queue (Promises, queueMicrotask)
3. Macrotask Queue (setTimeout, setInterval, I/O)
*/

// ANSWER: Event loop processes: sync code → microtasks → macrotasks

// ============================================
// Q6: == vs === (Equality)
// ============================================

console.log(1 == '1');   // true - type coercion
console.log(1 === '1');  // false - strict equality

console.log(null == undefined);  // true
console.log(null === undefined); // false

console.log([] == false);  // true ([] → '' → 0, false → 0)
console.log([] === false); // false

// Tricky cases
console.log(NaN === NaN); // false - NaN is not equal to itself
console.log(Object.is(NaN, NaN)); // true - use Object.is for NaN

// ANSWER: Always use === (strict equality) to avoid type coercion bugs.

// ============================================
// Q7: Array methods (map, filter, reduce)
// ============================================

const numbers = [1, 2, 3, 4, 5];

// map - Transform each element
const doubled = numbers.map(n => n * 2);
// [2, 4, 6, 8, 10]

// filter - Keep elements that pass test
const evens = numbers.filter(n => n % 2 === 0);
// [2, 4]

// reduce - Accumulate to single value
const sum = numbers.reduce((acc, n) => acc + n, 0);
// 15

// Chaining
const result = numbers
  .filter(n => n > 2)
  .map(n => n * 2)
  .reduce((acc, n) => acc + n, 0);
// (3*2) + (4*2) + (5*2) = 24

// ANSWER: map transforms, filter selects, reduce accumulates.
// They don't mutate the original array.

// ============================================
// Q8: Spread and Rest operators
// ============================================

// Spread (...) - Expands array/object
const arr1 = [1, 2, 3];
const arr2 = [...arr1, 4, 5]; // [1, 2, 3, 4, 5]

const obj1 = { a: 1, b: 2 };
const obj2 = { ...obj1, c: 3 }; // { a: 1, b: 2, c: 3 }

// Rest (...) - Collects remaining arguments
function sum2(...numbers: number[]): number {
  return numbers.reduce((a, b) => a + b, 0);
}
sum2(1, 2, 3, 4); // 10

// Destructuring with rest
const [first, ...rest] = [1, 2, 3, 4];
// first = 1, rest = [2, 3, 4]

// ANSWER: Spread expands, Rest collects. Same syntax, different context.

// ============================================
// Q9: Promises and async/await
// ============================================

// Promise
function fetchData(): Promise<string> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      resolve('Data loaded');
    }, 1000);
  });
}

// Promise chaining
fetchData()
  .then(data => console.log(data))
  .catch(error => console.error(error));

// async/await - Cleaner syntax
async function loadData() {
  try {
    const data = await fetchData();
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// ANSWER: async/await is syntactic sugar over Promises.
// Makes async code look synchronous and easier to read.

// ============================================
// Q10: Debounce and Throttle
// ============================================

// Debounce - Wait until user stops
function debounce<T extends (...args: any[]) => any>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout;

  return function(...args: Parameters<T>) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

// Throttle - Execute at most once per interval
function throttle<T extends (...args: any[]) => any>(
  fn: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false;

  return function(...args: Parameters<T>) {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

// ANSWER: Debounce waits for pause, throttle limits frequency.
// Use debounce for search input, throttle for scroll events.

/**
 * EXERCISE:
 * 1. Implement a deep clone function
 * 2. Write a function to flatten nested arrays
 * 3. Implement Promise.all from scratch
 * 4. Create a memoization function
 * 5. Implement a simple pub/sub pattern
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q: What's the output of: typeof null?
 * A: 'object' - This is a historical bug in JavaScript.
 *
 * Q: What's the output of: 0.1 + 0.2 === 0.3?
 * A: false - Floating point precision issue. Use toFixed() or epsilon comparison.
 */

/**
 * LEARNING:
 * - Understand scope (var vs let/const)
 * - Master closures for data privacy
 * - Know how 'this' works in different contexts
 * - Understand event loop for async behavior
 *
 * ONE LINER:
 * "JavaScript: The language where [] + [] = '' and [] + {} = '[object Object]'."
 */

export { createCounter, debounce, throttle };
