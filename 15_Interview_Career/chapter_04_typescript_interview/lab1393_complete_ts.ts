/**
 * Lab 1393: Complete TypeScript Review (Interview)
 *
 * CONCEPT:
 * Comprehensive TypeScript interview preparation combining all topics:
 * types, interfaces, generics, decorators, and advanced patterns.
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
// 1. TypeScript Topics Summary
// ============================================

interface TopicSummary {
  topic: string;
  keyPoints: string[];
  commonQuestions: string[];
}

const TS_TOPICS: TopicSummary[] = [
  {
    topic: 'Type System',
    keyPoints: [
      'Structural typing (duck typing)',
      'any vs unknown vs never',
      'Type narrowing and guards',
      'Literal and union types',
    ],
    commonQuestions: [
      'What is structural typing?',
      'Difference between any and unknown?',
      'How does type narrowing work?',
    ],
  },
  {
    topic: 'Interfaces vs Types',
    keyPoints: [
      'Interface: extensible, mergeable',
      'Type: unions, tuples, mapped types',
      'Both work for object shapes',
      'Use interface by default',
    ],
    commonQuestions: [
      'When to use interface vs type?',
      'What is declaration merging?',
      'Can you extend a type with interface?',
    ],
  },
  {
    topic: 'Generics',
    keyPoints: [
      'Type parameters for reusability',
      'Constraints with extends',
      'keyof for property access',
      'Inference reduces explicit types',
    ],
    commonQuestions: [
      'Why use generics?',
      'How do constraints work?',
      'What is keyof?',
    ],
  },
  {
    topic: 'Utility Types',
    keyPoints: [
      'Partial, Required, Readonly',
      'Pick, Omit, Record',
      'Extract, Exclude, NonNullable',
      'ReturnType, Parameters',
    ],
    commonQuestions: [
      'What does Partial do?',
      'Difference between Pick and Omit?',
      'How to implement Partial?',
    ],
  },
  {
    topic: 'Advanced Patterns',
    keyPoints: [
      'Conditional types (T extends U ? X : Y)',
      'infer for type extraction',
      'Mapped types transform properties',
      'Discriminated unions',
    ],
    commonQuestions: [
      'What are conditional types?',
      'How does infer work?',
      'What are discriminated unions?',
    ],
  },
];

// ============================================
// 2. Quick Reference Cheatsheet
// ============================================

const TS_CHEATSHEET = {
  types: `
// Primitive types
let str: string = 'hello';
let num: number = 42;
let bool: boolean = true;

// Union and intersection
type StringOrNumber = string | number;
type Combined = TypeA & TypeB;`,

  generics: `
// Generic function
function identity<T>(arg: T): T { return arg; }

// Generic constraint
function length<T extends { length: number }>(arg: T): number {
  return arg.length;
}`,

  utilities: `
// Common utility types
type PartialUser = Partial<User>;
type ReadonlyUser = Readonly<User>;
type PickedUser = Pick<User, 'name' | 'email'>;
type OmittedUser = Omit<User, 'password'>;`,

  conditional: `
// Conditional type
type IsString<T> = T extends string ? true : false;

// With infer
type Unwrap<T> = T extends Promise<infer U> ? U : T;`,

  discriminated: `
// Discriminated union
type Result<T> =
  | { ok: true; value: T }
  | { ok: false; error: Error };`,
};

// ============================================
// 3. Must-Know Concepts
// ============================================

const MUST_KNOW = {
  basics: [
    'Type annotations and inference',
    'Union and intersection types',
    'Type narrowing and guards',
    'any vs unknown vs never',
  ],
  intermediate: [
    'Generics with constraints',
    'Utility types (Partial, Pick, etc.)',
    'Interface vs type alias',
    'Declaration merging',
  ],
  advanced: [
    'Conditional types',
    'Mapped types',
    'infer keyword',
    'Template literal types',
    'Discriminated unions',
  ],
  practical: [
    'tsconfig.json settings',
    'Strict mode options',
    'Declaration files (.d.ts)',
    'Type assertions',
  ],
};

// ============================================
// 4. Interview Tips
// ============================================

const INTERVIEW_TIPS = [
  'Explain why TypeScript over JavaScript',
  'Know structural vs nominal typing',
  'Understand when types are erased',
  'Practice implementing utility types',
  'Know common tsconfig options',
  'Explain generics with real examples',
  'Understand declaration merging',
  'Practice type-level challenges',
];

// ============================================
// 5. Example Usage
// ============================================

function reviewTypeScript(): void {
  console.log('='.repeat(50));
  console.log('📚 COMPLETE TYPESCRIPT - INTERVIEW REVIEW');
  console.log('='.repeat(50));

  // Topics
  console.log('\n1️⃣ Key Topics:\n');
  TS_TOPICS.forEach(t => {
    console.log(`   📌 ${t.topic}`);
    console.log(`      Key: ${t.keyPoints[0]}`);
  });

  // Must Know
  console.log('\n2️⃣ Must-Know Concepts:\n');
  Object.entries(MUST_KNOW).slice(0, 3).forEach(([level, items]) => {
    console.log(`   ${level}: ${items.slice(0, 2).join(', ')}`);
  });

  // Tips
  console.log('\n3️⃣ Interview Tips:\n');
  INTERVIEW_TIPS.slice(0, 4).forEach(tip => {
    console.log(`   ✅ ${tip}`);
  });
}

// Run review
reviewTypeScript();

/**
 * EXERCISE:
 * 1. Review each topic thoroughly
 * 2. Practice explaining concepts
 * 3. Implement utility types from scratch
 * 4. Mock interview practice
 * 5. Solve type challenges
 */

/**
 * LEARNING:
 * - Know fundamentals deeply
 * - Practice type-level thinking
 * - Understand structural typing
 * - Be ready to whiteboard types
 *
 * ONE LINER:
 * "TypeScript mastery: Think in types, code with confidence."
 */

export { TS_TOPICS, TS_CHEATSHEET, MUST_KNOW, INTERVIEW_TIPS };
