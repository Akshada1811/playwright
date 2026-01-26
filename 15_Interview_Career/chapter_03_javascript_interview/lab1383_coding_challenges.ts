/**
 * Lab 1383: JavaScript Coding Challenges (Interview)
 *
 * CONCEPT:
 * Common JavaScript coding challenges that appear in technical interviews.
 * Practice these patterns to build problem-solving confidence.
 *
 * BULLET POINTS:
 * - Array manipulation
 * - String problems
 * - Object transformations
 * - Recursion
 * - Algorithm basics
 *
 * EXAMPLES:
 * - Common interview problems
 * - Solutions with explanations
 * - Time complexity analysis
 */

// ============================================
// 1. Array Challenges
// ============================================

interface CodingChallenge {
  name: string;
  difficulty: 'easy' | 'medium' | 'hard';
  timeComplexity: string;
  solution: string;
}

// Flatten nested array
function flatten(arr: any[]): any[] {
  return arr.reduce((flat, item) =>
    flat.concat(Array.isArray(item) ? flatten(item) : item), []);
}

// Remove duplicates
function unique<T>(arr: T[]): T[] {
  return [...new Set(arr)];
}

// Array intersection
function intersection<T>(arr1: T[], arr2: T[]): T[] {
  const set = new Set(arr2);
  return arr1.filter(x => set.has(x));
}

// Group by property
function groupBy<T>(arr: T[], key: keyof T): Record<string, T[]> {
  return arr.reduce((groups, item) => {
    const group = String(item[key]);
    groups[group] = groups[group] || [];
    groups[group].push(item);
    return groups;
  }, {} as Record<string, T[]>);
}

// ============================================
// 2. String Challenges
// ============================================

// Reverse string
function reverseString(str: string): string {
  return str.split('').reverse().join('');
}

// Check palindrome
function isPalindrome(str: string): boolean {
  const clean = str.toLowerCase().replace(/[^a-z0-9]/g, '');
  return clean === clean.split('').reverse().join('');
}

// Anagram check
function areAnagrams(str1: string, str2: string): boolean {
  const sort = (s: string) => s.toLowerCase().replace(/\s/g, '').split('').sort().join('');
  return sort(str1) === sort(str2);
}

// Count characters
function charCount(str: string): Record<string, number> {
  return str.split('').reduce((counts, char) => {
    counts[char] = (counts[char] || 0) + 1;
    return counts;
  }, {} as Record<string, number>);
}

// ============================================
// 3. Object Challenges
// ============================================

// Deep clone
function deepClone<T>(obj: T): T {
  if (obj === null || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(deepClone) as any;
  return Object.fromEntries(
    Object.entries(obj).map(([k, v]) => [k, deepClone(v)])
  ) as T;
}

// Deep equal
function deepEqual(a: any, b: any): boolean {
  if (a === b) return true;
  if (typeof a !== typeof b) return false;
  if (typeof a !== 'object' || a === null || b === null) return false;
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  return keysA.every(key => deepEqual(a[key], b[key]));
}

// Merge objects deeply
function deepMerge<T extends object>(target: T, source: Partial<T>): T {
  const result = { ...target };
  for (const key in source) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
      result[key] = deepMerge(result[key] as any || {}, source[key] as any);
    } else {
      result[key] = source[key] as any;
    }
  }
  return result;
}

// ============================================
// 4. Classic Algorithm Challenges
// ============================================

// Debounce
function debounce(fn: Function, delay: number) {
  let timeoutId: ReturnType<typeof setTimeout>;
  return function(...args: any[]) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

// Throttle
function throttle(fn: Function, limit: number) {
  let inThrottle = false;
  return function(...args: any[]) {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

// Curry
function curry(fn: Function) {
  return function curried(...args: any[]): any {
    if (args.length >= fn.length) return fn(...args);
    return (...moreArgs: any[]) => curried(...args, ...moreArgs);
  };
}

// Compose
function compose(...fns: Function[]) {
  return (x: any) => fns.reduceRight((acc, fn) => fn(acc), x);
}

// ============================================
// 5. Challenge Reference
// ============================================

const CODING_CHALLENGES: CodingChallenge[] = [
  { name: 'Two Sum', difficulty: 'easy', timeComplexity: 'O(n)',
    solution: 'Use a Map to store complements while iterating' },
  { name: 'Flatten Array', difficulty: 'medium', timeComplexity: 'O(n)',
    solution: 'Recursive reduce with Array.isArray check' },
  { name: 'Deep Clone', difficulty: 'medium', timeComplexity: 'O(n)',
    solution: 'Recursive clone handling objects and arrays' },
  { name: 'Debounce', difficulty: 'medium', timeComplexity: 'O(1)',
    solution: 'Clear timeout and set new one on each call' },
  { name: 'Curry Function', difficulty: 'hard', timeComplexity: 'O(1)',
    solution: 'Return curried function until all args received' },
];

// ============================================
// 6. Example Usage
// ============================================

function reviewCodingChallenges(): void {
  console.log('='.repeat(50));
  console.log('💻 JS CODING CHALLENGES - INTERVIEW REVIEW');
  console.log('='.repeat(50));

  // Arrays
  console.log('\n1️⃣ Array Challenges:\n');
  console.log(`   flatten([1,[2,[3]]]): [${flatten([1, [2, [3]]])}]`);
  console.log(`   unique([1,1,2,2,3]): [${unique([1, 1, 2, 2, 3])}]`);
  console.log(`   intersection([1,2],[2,3]): [${intersection([1, 2], [2, 3])}]`);

  // Strings
  console.log('\n2️⃣ String Challenges:\n');
  console.log(`   reverseString('hello'): ${reverseString('hello')}`);
  console.log(`   isPalindrome('A man a plan'): ${isPalindrome('A man a plan a canal Panama')}`);
  console.log(`   areAnagrams('listen','silent'): ${areAnagrams('listen', 'silent')}`);

  // Objects
  console.log('\n3️⃣ Object Challenges:\n');
  console.log(`   deepEqual({a:1},{a:1}): ${deepEqual({ a: 1 }, { a: 1 })}`);

  // Reference
  console.log('\n4️⃣ Challenge Reference:\n');
  CODING_CHALLENGES.slice(0, 3).forEach(c => {
    console.log(`   ${c.name} [${c.difficulty}]: ${c.timeComplexity}`);
  });
}

// Run review
reviewCodingChallenges();

/**
 * EXERCISE:
 * 1. Implement Two Sum problem
 * 2. Practice flatten and deep clone
 * 3. Master debounce and throttle
 * 4. Understand time complexity
 * 5. Whiteboard these solutions
 */

/**
 * LEARNING:
 * - Know common patterns: reduce, recursion, Map
 * - Understand time/space complexity
 * - Practice explaining your approach
 * - Test edge cases
 *
 * ONE LINER:
 * "Practice makes permanent in coding interviews."
 */

export { flatten, unique, isPalindrome, deepClone, debounce, throttle, curry, CODING_CHALLENGES };
