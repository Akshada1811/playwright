/**
 * Lab 1388: TypeScript Generics (Interview)
 *
 * CONCEPT:
 * Generics provide type-safe reusable components. They allow creating
 * functions, classes, and interfaces that work with multiple types.
 *
 * BULLET POINTS:
 * - Generic functions
 * - Generic interfaces/classes
 * - Constraints
 * - Default types
 * - Multiple type parameters
 *
 * EXAMPLES:
 * - Common patterns
 * - Constraints and bounds
 * - Real-world usage
 */

// ============================================
// 1. Interview Questions - Generics
// ============================================

interface InterviewQuestion {
  question: string;
  answer: string;
  difficulty: 'easy' | 'medium' | 'hard';
  codeExample?: string;
}

const GENERICS_QUESTIONS: InterviewQuestion[] = [
  {
    question: 'What are generics and why use them?',
    answer: `Generics allow creating reusable components that work with
multiple types while maintaining type safety. They're like
type variables/parameters.`,
    difficulty: 'easy',
    codeExample: `// Without generics - loses type info
function identity(arg: any): any { return arg; }

// With generics - preserves type
function identity<T>(arg: T): T { return arg; }
identity<string>('hello');  // Returns string
identity(42);  // Infers number`,
  },
  {
    question: 'How do generic constraints work?',
    answer: `Constraints limit what types can be used with generics
using 'extends' keyword:`,
    difficulty: 'medium',
    codeExample: `interface HasLength { length: number; }

function logLength<T extends HasLength>(arg: T): number {
  return arg.length;
}

logLength('hello');  // OK, string has length
logLength([1, 2]);   // OK, array has length
// logLength(42);    // Error, number has no length`,
  },
  {
    question: 'What is the keyof constraint pattern?',
    answer: `keyof creates a union of all keys in a type.
Combined with generics, ensures type-safe property access:`,
    difficulty: 'hard',
    codeExample: `function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

const person = { name: 'John', age: 30 };
getProperty(person, 'name');  // OK, returns string
// getProperty(person, 'email'); // Error, 'email' not in keyof`,
  },
  {
    question: 'How do you use multiple type parameters?',
    answer: `Use comma-separated type parameters for functions
that need multiple related types:`,
    difficulty: 'medium',
    codeExample: `function map<T, U>(arr: T[], fn: (item: T) => U): U[] {
  return arr.map(fn);
}

const nums = map(['1', '2', '3'], str => parseInt(str));
// T = string, U = number, returns number[]`,
  },
  {
    question: 'What are generic default types?',
    answer: `Default types provide fallback when type isn't specified:`,
    difficulty: 'medium',
    codeExample: `interface Container<T = string> {
  value: T;
}

const strContainer: Container = { value: 'hello' };  // T = string
const numContainer: Container<number> = { value: 42 };`,
  },
];

// ============================================
// 2. Generic Examples
// ============================================

// Generic function
function first<T>(arr: T[]): T | undefined {
  return arr[0];
}

// Generic interface
interface Box<T> {
  value: T;
  map<U>(fn: (val: T) => U): Box<U>;
}

// Generic class
class Stack<T> {
  private items: T[] = [];
  push(item: T): void { this.items.push(item); }
  pop(): T | undefined { return this.items.pop(); }
  peek(): T | undefined { return this.items[this.items.length - 1]; }
}

// Generic with constraint
interface Comparable<T> {
  compareTo(other: T): number;
}

function max<T extends Comparable<T>>(a: T, b: T): T {
  return a.compareTo(b) > 0 ? a : b;
}

// Multiple type parameters
function zip<T, U>(arr1: T[], arr2: U[]): [T, U][] {
  const length = Math.min(arr1.length, arr2.length);
  const result: [T, U][] = [];
  for (let i = 0; i < length; i++) {
    result.push([arr1[i], arr2[i]]);
  }
  return result;
}

// Generic with keyof
function pick<T, K extends keyof T>(obj: T, keys: K[]): Pick<T, K> {
  const result = {} as Pick<T, K>;
  keys.forEach(key => { result[key] = obj[key]; });
  return result;
}

// ============================================
// 3. Common Generic Patterns
// ============================================

// Factory pattern
function createInstance<T>(ctor: new () => T): T {
  return new ctor();
}

// Result type
type Result<T, E = Error> =
  | { ok: true; value: T }
  | { ok: false; error: E };

// Async wrapper
type AsyncResult<T> = Promise<Result<T>>;

// ============================================
// 4. Quick Reference
// ============================================

const GENERICS_CHEATSHEET = {
  syntax: [
    'function fn<T>(arg: T): T',
    'interface Box<T> { value: T }',
    'class Stack<T> { items: T[] }',
    'type Pair<T, U> = [T, U]',
  ],
  constraints: [
    '<T extends SomeType>',
    '<T extends U>',
    '<T extends keyof U>',
    '<T extends (...args: any[]) => any>',
  ],
  patterns: [
    'Default: <T = string>',
    'Multiple: <T, U, V>',
    'Infer: fn(arg) instead of fn<T>(arg)',
    'Conditional: T extends U ? X : Y',
  ],
};

// ============================================
// 5. Example Usage
// ============================================

function reviewGenerics(): void {
  console.log('='.repeat(50));
  console.log('🔷 TYPESCRIPT GENERICS - INTERVIEW REVIEW');
  console.log('='.repeat(50));

  // Questions
  console.log('\n1️⃣ Interview Questions:\n');
  GENERICS_QUESTIONS.slice(0, 3).forEach((q, i) => {
    console.log(`   Q${i + 1} [${q.difficulty}]: ${q.question}`);
    console.log(`   A: ${q.answer.split('\n')[0]}...\n`);
  });

  // Examples
  console.log('2️⃣ Generic Examples:\n');
  const stack = new Stack<number>();
  stack.push(1); stack.push(2);
  console.log(`   Stack.peek(): ${stack.peek()}`);
  console.log(`   first([1,2,3]): ${first([1, 2, 3])}`);
  console.log(`   zip([1,2],['a','b']): ${JSON.stringify(zip([1, 2], ['a', 'b']))}`);

  // Cheatsheet
  console.log('\n3️⃣ Quick Reference:\n');
  console.log(`   Syntax: ${GENERICS_CHEATSHEET.syntax[0]}`);
  console.log(`   Constraint: ${GENERICS_CHEATSHEET.constraints[0]}`);
}

// Run review
reviewGenerics();

/**
 * EXERCISE:
 * 1. Write generic identity function
 * 2. Create generic Stack class
 * 3. Use constraints with keyof
 * 4. Practice multiple type params
 * 5. Whiteboard generic patterns
 */

/**
 * LEARNING:
 * - Generics preserve type safety
 * - Constraints limit allowed types
 * - keyof for type-safe property access
 * - Let TypeScript infer when possible
 *
 * ONE LINER:
 * "Generics: Write once, use with any type safely."
 */

export { GENERICS_QUESTIONS, GENERICS_CHEATSHEET, Stack, first, zip, pick };
