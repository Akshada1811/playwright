/**
 * Lab 1391: Advanced TypeScript Patterns (Interview)
 *
 * CONCEPT:
 * Advanced TypeScript patterns including conditional types, mapped types,
 * template literals, and discriminated unions.
 *
 * BULLET POINTS:
 * - Conditional types
 * - Mapped types
 * - Template literal types
 * - Discriminated unions
 * - Infer keyword
 *
 * EXAMPLES:
 * - Complex type manipulation
 * - Real-world patterns
 */

// ============================================
// 1. Interview Questions - Advanced Patterns
// ============================================

interface InterviewQuestion {
  question: string;
  answer: string;
  difficulty: 'easy' | 'medium' | 'hard';
  codeExample?: string;
}

const ADVANCED_PATTERN_QUESTIONS: InterviewQuestion[] = [
  {
    question: 'What are conditional types?',
    answer: `Conditional types select one of two types based on a condition:
T extends U ? X : Y
If T is assignable to U, type is X, otherwise Y.`,
    difficulty: 'hard',
    codeExample: `type IsString<T> = T extends string ? true : false;
type A = IsString<'hello'>;  // true
type B = IsString<42>;       // false

// Distributive behavior over unions
type NonNullable<T> = T extends null | undefined ? never : T;`,
  },
  {
    question: 'What is the infer keyword?',
    answer: `infer declares a type variable within a conditional type
that can be inferred from the condition:`,
    difficulty: 'hard',
    codeExample: `type ReturnType<T> = T extends (...args: any[]) => infer R ? R : never;
type ArrayElement<T> = T extends (infer E)[] ? E : never;

type Fn = () => string;
type R = ReturnType<Fn>;  // string

type Arr = number[];
type E = ArrayElement<Arr>;  // number`,
  },
  {
    question: 'What are discriminated unions?',
    answer: `A union of types with a common property (discriminant)
that TypeScript can use for type narrowing:`,
    difficulty: 'medium',
    codeExample: `type Shape =
  | { kind: 'circle'; radius: number }
  | { kind: 'square'; size: number }
  | { kind: 'rectangle'; width: number; height: number };

function area(shape: Shape): number {
  switch (shape.kind) {
    case 'circle': return Math.PI * shape.radius ** 2;
    case 'square': return shape.size ** 2;
    case 'rectangle': return shape.width * shape.height;
  }
}`,
  },
  {
    question: 'How do template literal types work?',
    answer: `Template literal types create new string literal types
from combinations of string literals:`,
    difficulty: 'medium',
    codeExample: `type Color = 'red' | 'blue';
type Size = 'sm' | 'lg';
type ColoredSize = \`\${Color}-\${Size}\`;  // 'red-sm' | 'red-lg' | 'blue-sm' | 'blue-lg'

type EventName<T extends string> = \`on\${Capitalize<T>}\`;
type ClickEvent = EventName<'click'>;  // 'onClick'`,
  },
  {
    question: 'What are mapped types?',
    answer: `Mapped types create new types by transforming each property
of an existing type:`,
    difficulty: 'hard',
    codeExample: `type Readonly<T> = { readonly [K in keyof T]: T[K] };
type Optional<T> = { [K in keyof T]?: T[K] };

// With key remapping (TS 4.1+)
type Getters<T> = {
  [K in keyof T as \`get\${Capitalize<string & K>}\`]: () => T[K]
};`,
  },
];

// ============================================
// 2. Conditional Type Examples
// ============================================

// Basic conditional
type IsArray<T> = T extends any[] ? true : false;

// With infer
type Unwrap<T> = T extends Promise<infer U> ? U : T;
type ArrayType<T> = T extends (infer E)[] ? E : never;
type FunctionReturn<T> = T extends (...args: any[]) => infer R ? R : never;

// Distributive conditional
type ToArray<T> = T extends any ? T[] : never;
// ToArray<string | number> = string[] | number[]

// Non-distributive
type ToArrayNonDist<T> = [T] extends [any] ? T[] : never;
// ToArrayNonDist<string | number> = (string | number)[]

// ============================================
// 3. Mapped Type Examples
// ============================================

// Basic mapped type
type Stringify<T> = { [K in keyof T]: string };

// With modifiers
type Mutable<T> = { -readonly [K in keyof T]: T[K] };
type Required2<T> = { [K in keyof T]-?: T[K] };

// Key remapping
type Getters<T> = {
  [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K];
};

// Filter keys
type FilterByType<T, U> = {
  [K in keyof T as T[K] extends U ? K : never]: T[K];
};

// ============================================
// 4. Discriminated Union Examples
// ============================================

// Action pattern (Redux-style)
type Action =
  | { type: 'INCREMENT'; payload: number }
  | { type: 'DECREMENT'; payload: number }
  | { type: 'RESET' };

function reducer(state: number, action: Action): number {
  switch (action.type) {
    case 'INCREMENT': return state + action.payload;
    case 'DECREMENT': return state - action.payload;
    case 'RESET': return 0;
  }
}

// API Response pattern
type ApiResponse<T> =
  | { status: 'success'; data: T }
  | { status: 'error'; error: string }
  | { status: 'loading' };

// ============================================
// 5. Template Literal Examples
// ============================================

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';
type Endpoint = '/users' | '/posts';
type Route = `${HttpMethod} ${Endpoint}`;
// 'GET /users' | 'GET /posts' | 'POST /users' | ...

type PropEventSource<T> = {
  on<K extends string & keyof T>(
    event: `${K}Changed`,
    callback: (newValue: T[K]) => void
  ): void;
};

// ============================================
// 6. Example Usage
// ============================================

function reviewAdvancedPatterns(): void {
  console.log('='.repeat(50));
  console.log('🔷 ADVANCED TS PATTERNS - INTERVIEW REVIEW');
  console.log('='.repeat(50));

  // Questions
  console.log('\n1️⃣ Interview Questions:\n');
  ADVANCED_PATTERN_QUESTIONS.slice(0, 3).forEach((q, i) => {
    console.log(`   Q${i + 1} [${q.difficulty}]: ${q.question}`);
    console.log(`   A: ${q.answer.split('\n')[0]}...\n`);
  });

  // Patterns
  console.log('2️⃣ Pattern Examples:\n');
  console.log('   • Conditional: IsArray<T> = T extends any[] ? true : false');
  console.log('   • Infer: Unwrap<Promise<T>> = T');
  console.log('   • Mapped: Getters<T> creates get* methods');
  console.log('   • Discriminated: { type: "X" } | { type: "Y" }');
}

// Run review
reviewAdvancedPatterns();

/**
 * EXERCISE:
 * 1. Write conditional types
 * 2. Use infer for extraction
 * 3. Create mapped types
 * 4. Build discriminated unions
 * 5. Practice template literals
 */

/**
 * LEARNING:
 * - Conditional types for branching
 * - infer extracts types from patterns
 * - Mapped types transform properties
 * - Discriminated unions for type-safe switching
 *
 * ONE LINER:
 * "Advanced patterns: Type-level programming."
 */

export { ADVANCED_PATTERN_QUESTIONS, reducer };
