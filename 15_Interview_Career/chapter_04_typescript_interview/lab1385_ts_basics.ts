/**
 * Lab 1385: TypeScript Basics Interview Questions
 *
 * CONCEPT:
 * TypeScript adds static typing to JavaScript. Understanding types,
 * interfaces, and type inference is essential for interviews.
 *
 * BULLET POINTS:
 * - Type annotations: Explicit type declarations
 * - Type inference: TypeScript guesses types automatically
 * - Interfaces vs Types: Both define object shapes
 * - Union & Intersection: Combine types
 * - Generics: Reusable type-safe code
 *
 * EXAMPLES:
 * Common interview questions with detailed solutions.
 */

// ============================================
// Q1: What's the difference between `any` and `unknown`?
// ============================================

// `any` - Disables type checking (avoid!)
let anyValue: any = 'hello';
anyValue = 42;
anyValue.nonExistentMethod(); // No error, but will crash at runtime!

// `unknown` - Type-safe alternative to `any`
let unknownValue: unknown = 'hello';
unknownValue = 42;
// unknownValue.nonExistentMethod(); // Error! Must narrow type first

// Type narrowing with unknown
if (typeof unknownValue === 'string') {
  console.log(unknownValue.toUpperCase()); // OK - TypeScript knows it's string
}

// ANSWER: `unknown` is safer because it requires type checking before use.
// Use `unknown` for values of unknown type, never `any`.

// ============================================
// Q2: Explain interface vs type alias
// ============================================

// Interface - Can be extended and merged
interface User {
  id: number;
  name: string;
}

interface User {  // Declaration merging - adds to existing interface
  email: string;
}

interface Admin extends User {  // Inheritance
  permissions: string[];
}

// Type alias - More flexible, can't be merged
type Point = {
  x: number;
  y: number;
};

type ID = string | number;  // Union type - interfaces can't do this

type Coordinates = Point & { z: number };  // Intersection

// ANSWER: Use interfaces for object shapes that might be extended.
// Use type aliases for unions, intersections, and complex types.

// ============================================
// Q3: What are union and intersection types?
// ============================================

// Union: Value can be ONE of several types
type StringOrNumber = string | number;

function formatValue(value: StringOrNumber): string {
  if (typeof value === 'string') {
    return value.toUpperCase();
  }
  return value.toFixed(2);
}

// Intersection: Value must satisfy ALL types
type Named = { name: string };
type Aged = { age: number };
type Person = Named & Aged;  // Must have both name AND age

const person: Person = { name: 'John', age: 30 };

// ANSWER: Union (|) = OR, Intersection (&) = AND

// ============================================
// Q4: Explain type narrowing
// ============================================

type Animal = { type: 'dog'; bark: () => void } | { type: 'cat'; meow: () => void };

function makeSound(animal: Animal): void {
  // Type guard using discriminated union
  if (animal.type === 'dog') {
    animal.bark();  // TypeScript knows it's a dog
  } else {
    animal.meow();  // TypeScript knows it's a cat
  }
}

// typeof guard
function processValue(value: string | number): void {
  if (typeof value === 'string') {
    console.log(value.length);  // string methods available
  } else {
    console.log(value.toFixed(2));  // number methods available
  }
}

// instanceof guard
class Dog { bark() { console.log('Woof!'); } }
class Cat { meow() { console.log('Meow!'); } }

function handlePet(pet: Dog | Cat): void {
  if (pet instanceof Dog) {
    pet.bark();
  } else {
    pet.meow();
  }
}

// ANSWER: Type narrowing uses guards (typeof, instanceof, discriminated unions)
// to tell TypeScript the specific type within a block.

// ============================================
// Q5: What are generics and why use them?
// ============================================

// Without generics - loses type information
function firstElementAny(arr: any[]): any {
  return arr[0];
}
const resultAny = firstElementAny([1, 2, 3]);  // type is `any`

// With generics - preserves type information
function firstElement<T>(arr: T[]): T | undefined {
  return arr[0];
}
const resultNumber = firstElement([1, 2, 3]);  // type is `number`
const resultString = firstElement(['a', 'b']);  // type is `string`

// Generic constraints
interface HasLength {
  length: number;
}

function logLength<T extends HasLength>(item: T): void {
  console.log(item.length);
}

logLength('hello');  // OK - string has length
logLength([1, 2, 3]);  // OK - array has length
// logLength(123);  // Error - number doesn't have length

// ANSWER: Generics create reusable, type-safe code that works with
// multiple types while preserving type information.

// ============================================
// Q6: Explain `readonly` and `const`
// ============================================

// const - Variable can't be reassigned
const x = 10;
// x = 20;  // Error!

const arr = [1, 2, 3];
arr.push(4);  // OK - array contents can change
// arr = [5, 6];  // Error - can't reassign

// readonly - Property can't be modified
interface ReadonlyUser {
  readonly id: number;
  name: string;
}

const user: ReadonlyUser = { id: 1, name: 'John' };
user.name = 'Jane';  // OK
// user.id = 2;  // Error!

// ReadonlyArray
const readonlyArr: ReadonlyArray<number> = [1, 2, 3];
// readonlyArr.push(4);  // Error!
// readonlyArr[0] = 10;  // Error!

// ANSWER: `const` prevents reassignment of variables.
// `readonly` prevents modification of properties.

// ============================================
// Q7: What is the `never` type?
// ============================================

// Function that never returns
function throwError(message: string): never {
  throw new Error(message);
}

// Infinite loop
function infiniteLoop(): never {
  while (true) {}
}

// Exhaustive checking
type Shape = 'circle' | 'square' | 'triangle';

function getArea(shape: Shape): number {
  switch (shape) {
    case 'circle': return Math.PI * 10 * 10;
    case 'square': return 10 * 10;
    case 'triangle': return (10 * 10) / 2;
    default:
      // If we add a new shape and forget to handle it,
      // TypeScript will error here
      const _exhaustive: never = shape;
      return _exhaustive;
  }
}

// ANSWER: `never` represents values that never occur.
// Used for functions that don't return and exhaustive checks.

// ============================================
// Q8: Explain optional chaining and nullish coalescing
// ============================================

interface Company {
  name: string;
  address?: {
    city?: string;
    country?: string;
  };
}

const company: Company = { name: 'Acme' };

// Optional chaining (?.) - Safe property access
const city = company.address?.city;  // undefined, no error

// Nullish coalescing (??) - Default for null/undefined only
const displayCity = company.address?.city ?? 'Unknown';

// Difference from || (OR)
const value1 = 0 || 'default';   // 'default' (0 is falsy)
const value2 = 0 ?? 'default';   // 0 (only null/undefined trigger default)

const value3 = '' || 'default';  // 'default' ('' is falsy)
const value4 = '' ?? 'default';  // '' (only null/undefined trigger default)

// ANSWER: ?. safely accesses nested properties.
// ?? provides defaults only for null/undefined, not other falsy values.

/**
 * EXERCISE:
 * 1. Create a generic Stack<T> class with push, pop, peek
 * 2. Implement a type-safe event emitter with generics
 * 3. Create a discriminated union for API responses
 * 4. Write a function with proper type narrowing
 * 5. Use mapped types to make all properties optional
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q: How do you make all properties of an interface optional?
 * A: Use Partial<T> utility type or mapped type:
 *    type Optional<T> = { [K in keyof T]?: T[K] }
 *
 * Q: How do you extract keys of an interface?
 * A: Use keyof: type UserKeys = keyof User; // 'id' | 'name' | 'email'
 */

/**
 * LEARNING:
 * - TypeScript adds type safety to JavaScript
 * - Use unknown over any for type safety
 * - Generics enable reusable, type-safe code
 * - Type narrowing helps TypeScript understand types
 *
 * ONE LINER:
 * "TypeScript: JavaScript with superpowers for catching bugs at compile time."
 */

export { formatValue, firstElement, logLength };
