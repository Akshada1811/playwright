/**
 * Lab 1387: Interfaces vs Types (TypeScript Interview)
 *
 * CONCEPT:
 * Both interfaces and type aliases define object shapes, but have
 * different capabilities. Understanding when to use each is key.
 *
 * BULLET POINTS:
 * - Interface declaration
 * - Type alias
 * - Extending/merging
 * - When to use each
 *
 * EXAMPLES:
 * - Object shapes
 * - Inheritance patterns
 * - Declaration merging
 */

// ============================================
// 1. Interview Questions
// ============================================

interface InterviewQuestion {
  question: string;
  answer: string;
  difficulty: 'easy' | 'medium' | 'hard';
  codeExample?: string;
}

const INTERFACE_TYPE_QUESTIONS: InterviewQuestion[] = [
  {
    question: 'What is the difference between interface and type?',
    answer: `Interface: Extendable, can be merged, better error messages
Type: Can be union/intersection, tuple, mapped, conditional
Both define object shapes, interface for OOP, type for FP`,
    difficulty: 'medium',
    codeExample: `interface User { name: string; }
type User2 = { name: string };

// Only interface supports declaration merging
interface User { age: number; }  // Merges
// type User2 = { age: number };  // Error: duplicate`,
  },
  {
    question: 'What is declaration merging?',
    answer: `Declaration merging combines multiple interface declarations
with the same name into a single definition. Types cannot merge.`,
    difficulty: 'medium',
    codeExample: `interface Box { height: number; }
interface Box { width: number; }
interface Box { depth: number; }
// Result: Box has height, width, and depth

const box: Box = { height: 1, width: 2, depth: 3 };`,
  },
  {
    question: 'How do you extend interfaces and types?',
    answer: `Interface: Use extends keyword
Type: Use intersection (&)`,
    difficulty: 'easy',
    codeExample: `// Interface extension
interface Animal { name: string; }
interface Dog extends Animal { breed: string; }

// Type extension
type Animal2 = { name: string };
type Dog2 = Animal2 & { breed: string };

// Interface extending type works too
interface Cat extends Animal2 { meow(): void; }`,
  },
  {
    question: 'When should you use interface vs type?',
    answer: `Use interface: Object shapes, class contracts, API definitions
Use type: Unions, tuples, mapped types, complex transformations
General rule: Use interface by default, type for advanced cases`,
    difficulty: 'medium',
  },
  {
    question: 'Can you implement a type alias with a class?',
    answer: `Yes, classes can implement type aliases (if they describe object shape),
just like interfaces:`,
    difficulty: 'hard',
    codeExample: `type Printable = {
  print(): void;
};

class Document implements Printable {
  print() { console.log('Printing...'); }
}`,
  },
];

// ============================================
// 2. Interface Examples
// ============================================

// Basic interface
interface Person {
  name: string;
  age: number;
  greet(): string;
}

// Optional and readonly
interface Config {
  readonly id: string;
  host: string;
  port?: number;  // Optional
}

// Index signature
interface StringMap {
  [key: string]: string;
}

// Function interface
interface Calculator {
  (a: number, b: number): number;
}

// Extending interfaces
interface Employee extends Person {
  employeeId: string;
  department: string;
}

// ============================================
// 3. Type Alias Examples
// ============================================

// Basic type alias
type Point = {
  x: number;
  y: number;
};

// Union types (interfaces can't do this)
type StringOrNumber = string | number;
type Status = 'pending' | 'success' | 'error';

// Tuple types
type Coordinate = [number, number];
type Response = [number, string, any?];

// Mapped types
type Readonly2<T> = {
  readonly [K in keyof T]: T[K];
};

// Conditional types
type NonNullable2<T> = T extends null | undefined ? never : T;

// Intersection
type Named = { name: string };
type Aged = { age: number };
type PersonType = Named & Aged;

// ============================================
// 4. Comparison Table
// ============================================

const COMPARISON = {
  feature: ['Declaration merging', 'Extends', 'Implements', 'Union types',
            'Tuple types', 'Mapped types', 'Computed properties'],
  interface: ['✅', '✅ extends', '✅', '❌', '❌', '❌', '❌'],
  type: ['❌', '✅ &', '✅', '✅', '✅', '✅', '✅'],
};

// ============================================
// 5. Example Usage
// ============================================

function reviewInterfacesTypes(): void {
  console.log('='.repeat(50));
  console.log('🔷 INTERFACES vs TYPES - INTERVIEW REVIEW');
  console.log('='.repeat(50));

  // Questions
  console.log('\n1️⃣ Interview Questions:\n');
  INTERFACE_TYPE_QUESTIONS.slice(0, 3).forEach((q, i) => {
    console.log(`   Q${i + 1} [${q.difficulty}]: ${q.question}`);
    console.log(`   A: ${q.answer.split('\n')[0]}...\n`);
  });

  // Comparison
  console.log('2️⃣ Feature Comparison:\n');
  COMPARISON.feature.slice(0, 4).forEach((f, i) => {
    console.log(`   ${f}: interface=${COMPARISON.interface[i]}, type=${COMPARISON.type[i]}`);
  });

  // Best practices
  console.log('\n3️⃣ Best Practices:\n');
  console.log('   • Use interface for object shapes and APIs');
  console.log('   • Use type for unions, tuples, and complex types');
  console.log('   • Be consistent within a codebase');
}

// Run review
reviewInterfacesTypes();

/**
 * EXERCISE:
 * 1. Define same shape with both
 * 2. Practice declaration merging
 * 3. Create union and intersection types
 * 4. Implement interfaces in classes
 * 5. Explain differences clearly
 */

/**
 * LEARNING:
 * - Interface for objects and OOP
 * - Type for unions and FP patterns
 * - Both work for most cases
 * - Pick one and be consistent
 *
 * ONE LINER:
 * "Interface for shapes, type for transformations."
 */

export { INTERFACE_TYPE_QUESTIONS, COMPARISON };
