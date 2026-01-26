/**
 * Lab 1392: TypeScript Coding Challenges (Interview)
 *
 * CONCEPT:
 * TypeScript-specific coding challenges that test type system knowledge
 * and practical implementation skills.
 *
 * BULLET POINTS:
 * - Type-level challenges
 * - Generic implementations
 * - Utility type creation
 * - Real-world scenarios
 *
 * EXAMPLES:
 * - Implement utility types
 * - Type-safe functions
 * - Generic patterns
 */

// ============================================
// 1. Type-Level Challenges
// ============================================

// Challenge 1: Implement DeepReadonly
type DeepReadonly<T> = {
  readonly [K in keyof T]: T[K] extends object
    ? T[K] extends Function
      ? T[K]
      : DeepReadonly<T[K]>
    : T[K];
};

// Challenge 2: Implement TupleToUnion
type TupleToUnion<T extends readonly any[]> = T[number];

// Challenge 3: Implement First and Last
type First<T extends any[]> = T extends [infer F, ...any[]] ? F : never;
type Last<T extends any[]> = T extends [...any[], infer L] ? L : never;

// Challenge 4: Implement Length for tuples
type Length<T extends readonly any[]> = T['length'];

// Challenge 5: Implement Concat
type Concat<T extends any[], U extends any[]> = [...T, ...U];

// ============================================
// 2. Generic Function Challenges
// ============================================

// Type-safe get function
function get<T, K1 extends keyof T>(obj: T, k1: K1): T[K1];
function get<T, K1 extends keyof T, K2 extends keyof T[K1]>(
  obj: T, k1: K1, k2: K2
): T[K1][K2];
function get(obj: any, ...keys: string[]): any {
  return keys.reduce((acc, key) => acc?.[key], obj);
}

// Type-safe merge function
function merge<T extends object, U extends object>(obj1: T, obj2: U): T & U {
  return { ...obj1, ...obj2 };
}

// Type-safe pick function
function pick<T, K extends keyof T>(obj: T, keys: K[]): Pick<T, K> {
  const result = {} as Pick<T, K>;
  keys.forEach(key => { result[key] = obj[key]; });
  return result;
}

// Type-safe omit function
function omit<T, K extends keyof T>(obj: T, keys: K[]): Omit<T, K> {
  const result = { ...obj };
  keys.forEach(key => { delete (result as any)[key]; });
  return result as Omit<T, K>;
}

// ============================================
// 3. Advanced Challenges
// ============================================

// Challenge: Implement Flatten type
type Flatten<T> = T extends (infer U)[] ? U : T;

// Challenge: Implement Awaited (unwrap Promise)
type Awaited2<T> = T extends Promise<infer U> ? Awaited2<U> : T;

// Challenge: Implement StringToUnion
type StringToUnion<S extends string> =
  S extends `${infer C}${infer Rest}` ? C | StringToUnion<Rest> : never;

// Challenge: Type-safe event emitter
interface TypedEventEmitter<Events extends Record<string, any>> {
  on<E extends keyof Events>(event: E, callback: (data: Events[E]) => void): void;
  emit<E extends keyof Events>(event: E, data: Events[E]): void;
}

// Challenge: Builder pattern with types
class TypedBuilder<T extends object> {
  private data: Partial<T> = {};

  set<K extends keyof T>(key: K, value: T[K]): this {
    this.data[key] = value;
    return this;
  }

  build(): T {
    return this.data as T;
  }
}

// ============================================
// 4. Practical Challenges
// ============================================

interface Challenge {
  name: string;
  difficulty: 'easy' | 'medium' | 'hard';
  description: string;
  hint: string;
}

const TS_CHALLENGES: Challenge[] = [
  {
    name: 'Implement Partial<T>',
    difficulty: 'easy',
    description: 'Create a type that makes all properties optional',
    hint: 'Use mapped types with ? modifier',
  },
  {
    name: 'Implement Pick<T, K>',
    difficulty: 'easy',
    description: 'Create a type with only selected keys',
    hint: 'Use K in keyof T constraint',
  },
  {
    name: 'Implement ReturnType<F>',
    difficulty: 'medium',
    description: 'Extract return type from function type',
    hint: 'Use infer keyword in conditional type',
  },
  {
    name: 'Implement DeepPartial<T>',
    difficulty: 'hard',
    description: 'Recursively make all nested properties optional',
    hint: 'Check if property is object, recurse if so',
  },
  {
    name: 'Type-safe Object.keys()',
    difficulty: 'hard',
    description: 'Create typed version returning (keyof T)[]',
    hint: 'Use type assertion with generic constraint',
  },
];

// ============================================
// 5. Example Usage
// ============================================

function reviewTSChallenges(): void {
  console.log('='.repeat(50));
  console.log('💻 TS CODING CHALLENGES - INTERVIEW REVIEW');
  console.log('='.repeat(50));

  // Type challenges
  console.log('\n1️⃣ Type-Level Challenges:\n');
  console.log('   • DeepReadonly<T>: Recursive readonly');
  console.log('   • TupleToUnion<T>: [1,2,3] → 1|2|3');
  console.log('   • First<T>/Last<T>: Extract first/last element');

  // Function challenges
  console.log('\n2️⃣ Generic Function Challenges:\n');
  const user = { name: 'John', age: 30 };
  console.log(`   pick(user, ['name']): ${JSON.stringify(pick(user, ['name']))}`);
  console.log(`   merge({a:1}, {b:2}): ${JSON.stringify(merge({ a: 1 }, { b: 2 }))}`);

  // Challenge list
  console.log('\n3️⃣ Practice Challenges:\n');
  TS_CHALLENGES.slice(0, 4).forEach(c => {
    console.log(`   [${c.difficulty}] ${c.name}`);
  });
}

// Run review
reviewTSChallenges();

/**
 * EXERCISE:
 * 1. Implement utility types from scratch
 * 2. Practice infer patterns
 * 3. Build type-safe generic functions
 * 4. Solve type challenges
 * 5. Whiteboard type solutions
 */

/**
 * LEARNING:
 * - Mapped types + conditionals = powerful
 * - infer for type extraction
 * - Recursive types for deep operations
 * - Practice type-level thinking
 *
 * ONE LINER:
 * "TypeScript challenges: Code at the type level."
 */

export { TS_CHALLENGES, pick, omit, merge, TypedBuilder };
