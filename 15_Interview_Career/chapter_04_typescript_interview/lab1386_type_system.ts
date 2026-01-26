/**
 * Lab 1386: TypeScript Type System (Interview)
 *
 * CONCEPT:
 * TypeScript's structural type system provides compile-time type checking.
 * Understanding type inference, narrowing, and type guards is crucial.
 *
 * BULLET POINTS:
 * - Primitive and complex types
 * - Type inference
 * - Type narrowing
 * - Type guards
 * - Structural typing
 *
 * EXAMPLES:
 * - Basic types
 * - Union and intersection
 * - Type assertions
 */

// ============================================
// 1. Interview Questions - Type System
// ============================================

interface InterviewQuestion {
  question: string;
  answer: string;
  difficulty: 'easy' | 'medium' | 'hard';
  codeExample?: string;
}

const TYPE_SYSTEM_QUESTIONS: InterviewQuestion[] = [
  {
    question: 'What is structural typing in TypeScript?',
    answer: `TypeScript uses structural typing (duck typing).
Types are compatible if they have the same structure,
regardless of explicit declarations.`,
    difficulty: 'medium',
    codeExample: `interface Point { x: number; y: number; }
interface Coordinate { x: number; y: number; }

const p: Point = { x: 1, y: 2 };
const c: Coordinate = p;  // OK - same structure`,
  },
  {
    question: 'What is the difference between any, unknown, and never?',
    answer: `any: Disables type checking, anything goes
unknown: Type-safe any, must narrow before use
never: Represents values that never occur (unreachable code)`,
    difficulty: 'medium',
    codeExample: `let anyVal: any = 'hello';
anyVal.foo();  // OK, no checking

let unknownVal: unknown = 'hello';
// unknownVal.foo();  // Error, must narrow first
if (typeof unknownVal === 'string') {
  unknownVal.toUpperCase();  // OK after narrowing
}`,
  },
  {
    question: 'How does type narrowing work?',
    answer: `TypeScript narrows types using control flow analysis:
typeof, instanceof, in operator, equality checks,
truthiness checks, and custom type guards.`,
    difficulty: 'medium',
    codeExample: `function process(val: string | number) {
  if (typeof val === 'string') {
    val.toUpperCase();  // val is string
  } else {
    val.toFixed(2);  // val is number
  }
}`,
  },
  {
    question: 'What are type guards and how do you create custom ones?',
    answer: `Type guards narrow types at runtime. Custom type guards
use 'is' keyword in return type:`,
    difficulty: 'hard',
    codeExample: `interface Cat { meow(): void; }
interface Dog { bark(): void; }

function isCat(pet: Cat | Dog): pet is Cat {
  return (pet as Cat).meow !== undefined;
}

function sound(pet: Cat | Dog) {
  if (isCat(pet)) {
    pet.meow();  // TypeScript knows it's Cat
  }
}`,
  },
  {
    question: 'Explain union and intersection types.',
    answer: `Union (|): Value can be any of the types
Intersection (&): Value must satisfy all types`,
    difficulty: 'easy',
    codeExample: `// Union - OR
type StringOrNumber = string | number;

// Intersection - AND
type Named = { name: string };
type Aged = { age: number };
type Person = Named & Aged;  // Has both name AND age`,
  },
];

// ============================================
// 2. Type System Examples
// ============================================

// Primitive types
type Primitives = string | number | boolean | null | undefined | symbol | bigint;

// Literal types
type Direction = 'north' | 'south' | 'east' | 'west';
type HTTPStatus = 200 | 201 | 400 | 404 | 500;

// Object types
type User = {
  id: number;
  name: string;
  email?: string;  // Optional
  readonly createdAt: Date;  // Read-only
};

// Tuple types
type Point3D = [number, number, number];
type Response = [number, string];  // [status, message]

// Function types
type Callback = (error: Error | null, data?: any) => void;
type AsyncFn = () => Promise<void>;

// Type assertions
const input = document.getElementById('input') as HTMLInputElement;
const value = <string>someValue;  // Alternative syntax

// ============================================
// 3. Type Guards Examples
// ============================================

// typeof guard
function double(val: string | number): string | number {
  return typeof val === 'string' ? val + val : val * 2;
}

// instanceof guard
function formatDate(date: Date | string): string {
  return date instanceof Date ? date.toISOString() : new Date(date).toISOString();
}

// in guard
type Fish = { swim: () => void };
type Bird = { fly: () => void };

function move(animal: Fish | Bird): void {
  if ('swim' in animal) {
    animal.swim();
  } else {
    animal.fly();
  }
}

// Custom type guard
function isString(val: unknown): val is string {
  return typeof val === 'string';
}

// ============================================
// 4. Quick Reference
// ============================================

const TYPE_CHEATSHEET = {
  basics: ['string', 'number', 'boolean', 'null', 'undefined', 'any', 'unknown', 'never', 'void'],
  operators: ['| union', '& intersection', '? optional', 'readonly'],
  narrowing: ['typeof', 'instanceof', 'in', 'is (type guard)', 'equality checks'],
  assertions: ['as Type', '<Type>value', '! non-null assertion'],
};

// ============================================
// 5. Example Usage
// ============================================

function reviewTypeSystem(): void {
  console.log('='.repeat(50));
  console.log('🔷 TYPESCRIPT TYPE SYSTEM - INTERVIEW REVIEW');
  console.log('='.repeat(50));

  // Questions
  console.log('\n1️⃣ Interview Questions:\n');
  TYPE_SYSTEM_QUESTIONS.slice(0, 3).forEach((q, i) => {
    console.log(`   Q${i + 1} [${q.difficulty}]: ${q.question}`);
    console.log(`   A: ${q.answer.split('\n')[0]}...\n`);
  });

  // Cheatsheet
  console.log('2️⃣ Quick Reference:\n');
  Object.entries(TYPE_CHEATSHEET).forEach(([cat, items]) => {
    console.log(`   ${cat}: ${items.slice(0, 4).join(', ')}`);
  });
}

// Run review
reviewTypeSystem();

/**
 * EXERCISE:
 * 1. Practice type narrowing
 * 2. Create custom type guards
 * 3. Understand any vs unknown
 * 4. Use literal types
 * 5. Whiteboard type problems
 */

/**
 * LEARNING:
 * - TypeScript uses structural typing
 * - Prefer unknown over any
 * - Use type guards for narrowing
 * - Literal types for specificity
 *
 * ONE LINER:
 * "TypeScript: Catch bugs at compile time, not runtime."
 */

export { TYPE_SYSTEM_QUESTIONS, TYPE_CHEATSHEET, isString };
