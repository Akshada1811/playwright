/**
 * Lab 1390: TypeScript Utility Types (Interview)
 *
 * CONCEPT:
 * TypeScript provides built-in utility types for common type transformations.
 * Understanding these is essential for interviews and daily development.
 *
 * BULLET POINTS:
 * - Partial, Required, Readonly
 * - Pick, Omit
 * - Record, Extract, Exclude
 * - ReturnType, Parameters
 * - NonNullable
 *
 * EXAMPLES:
 * - Built-in utilities
 * - Custom utility types
 */

// ============================================
// 1. Interview Questions - Utility Types
// ============================================

interface InterviewQuestion {
  question: string;
  answer: string;
  difficulty: 'easy' | 'medium' | 'hard';
  codeExample?: string;
}

const UTILITY_TYPE_QUESTIONS: InterviewQuestion[] = [
  {
    question: 'What is Partial<T> and when would you use it?',
    answer: `Partial<T> makes all properties optional.
Use for update operations where only some fields are provided.`,
    difficulty: 'easy',
    codeExample: `interface User { name: string; age: number; }

function updateUser(id: string, updates: Partial<User>) {
  // updates can have name, age, or both, or neither
}

updateUser('1', { name: 'John' });  // OK
updateUser('1', {});  // OK`,
  },
  {
    question: 'What is the difference between Pick and Omit?',
    answer: `Pick<T, K>: Creates type with only specified keys from T
Omit<T, K>: Creates type with all keys except specified ones`,
    difficulty: 'easy',
    codeExample: `interface User { id: string; name: string; email: string; password: string; }

type PublicUser = Omit<User, 'password'>;  // id, name, email
type Credentials = Pick<User, 'email' | 'password'>;  // email, password`,
  },
  {
    question: 'How does Record<K, V> work?',
    answer: `Record<K, V> creates an object type with keys of type K
and values of type V. Useful for dictionaries and maps.`,
    difficulty: 'medium',
    codeExample: `type Status = 'pending' | 'success' | 'error';
type StatusMessages = Record<Status, string>;

const messages: StatusMessages = {
  pending: 'Loading...',
  success: 'Done!',
  error: 'Failed'
};`,
  },
  {
    question: 'What are Extract and Exclude?',
    answer: `Extract<T, U>: Types in T that are assignable to U
Exclude<T, U>: Types in T that are NOT assignable to U`,
    difficulty: 'medium',
    codeExample: `type T = string | number | boolean;

type StringOrNumber = Extract<T, string | number>;  // string | number
type OnlyBoolean = Exclude<T, string | number>;  // boolean`,
  },
  {
    question: 'How do you implement Partial yourself?',
    answer: `Use mapped types with optional modifier:`,
    difficulty: 'hard',
    codeExample: `type MyPartial<T> = {
  [K in keyof T]?: T[K];
};

type MyRequired<T> = {
  [K in keyof T]-?: T[K];  // -? removes optional
};`,
  },
];

// ============================================
// 2. Built-in Utility Type Examples
// ============================================

interface User {
  id: string;
  name: string;
  email: string;
  age: number;
  isAdmin: boolean;
}

// Partial - all optional
type PartialUser = Partial<User>;

// Required - all required
type RequiredUser = Required<Partial<User>>;

// Readonly - all readonly
type ReadonlyUser = Readonly<User>;

// Pick - select properties
type UserSummary = Pick<User, 'id' | 'name'>;

// Omit - exclude properties
type UserWithoutId = Omit<User, 'id'>;

// Record - dictionary type
type UserRoles = Record<string, 'admin' | 'user' | 'guest'>;

// Extract - keep matching
type StringKeys = Extract<keyof User, string>;

// Exclude - remove matching
type NonIdKeys = Exclude<keyof User, 'id'>;

// NonNullable - remove null/undefined
type NonNullString = NonNullable<string | null | undefined>;

// ReturnType - function return type
type FnReturn = ReturnType<() => Promise<User>>;

// Parameters - function parameters
type FnParams = Parameters<(a: string, b: number) => void>;

// ============================================
// 3. Custom Utility Types
// ============================================

// Make specific properties optional
type PartialBy<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

// Make specific properties required
type RequiredBy<T, K extends keyof T> = T & Required<Pick<T, K>>;

// Deep partial
type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

// Nullable type
type Nullable<T> = T | null;

// Deep readonly
type DeepReadonly<T> = {
  readonly [K in keyof T]: T[K] extends object ? DeepReadonly<T[K]> : T[K];
};

// ============================================
// 4. Quick Reference
// ============================================

const UTILITY_CHEATSHEET = {
  transform: [
    'Partial<T>      - All props optional',
    'Required<T>     - All props required',
    'Readonly<T>     - All props readonly',
  ],
  select: [
    'Pick<T, K>      - Keep only K props',
    'Omit<T, K>      - Remove K props',
    'Record<K, V>    - Object with K keys, V values',
  ],
  filter: [
    'Extract<T, U>   - Types in T assignable to U',
    'Exclude<T, U>   - Types in T not assignable to U',
    'NonNullable<T>  - Remove null | undefined',
  ],
  function: [
    'ReturnType<F>   - Return type of function',
    'Parameters<F>   - Tuple of param types',
    'ConstructorParameters<C> - Constructor params',
  ],
};

// ============================================
// 5. Example Usage
// ============================================

function reviewUtilityTypes(): void {
  console.log('='.repeat(50));
  console.log('🔧 UTILITY TYPES - INTERVIEW REVIEW');
  console.log('='.repeat(50));

  // Questions
  console.log('\n1️⃣ Interview Questions:\n');
  UTILITY_TYPE_QUESTIONS.slice(0, 3).forEach((q, i) => {
    console.log(`   Q${i + 1} [${q.difficulty}]: ${q.question}`);
    console.log(`   A: ${q.answer.split('\n')[0]}...\n`);
  });

  // Cheatsheet
  console.log('2️⃣ Quick Reference:\n');
  Object.entries(UTILITY_CHEATSHEET).forEach(([cat, items]) => {
    console.log(`   ${cat}:`);
    items.slice(0, 2).forEach(item => console.log(`     ${item}`));
  });
}

// Run review
reviewUtilityTypes();

/**
 * EXERCISE:
 * 1. Practice all built-in utilities
 * 2. Implement Partial from scratch
 * 3. Create DeepPartial type
 * 4. Combine utilities together
 * 5. Whiteboard utility solutions
 */

/**
 * LEARNING:
 * - Utilities transform existing types
 * - Partial for updates, Pick/Omit for selection
 * - Record for dictionaries
 * - Can be combined and nested
 *
 * ONE LINER:
 * "Utility types: Don't repeat types, transform them."
 */

export { UTILITY_TYPE_QUESTIONS, UTILITY_CHEATSHEET };
