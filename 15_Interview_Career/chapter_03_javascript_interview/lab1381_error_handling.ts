/**
 * Lab 1381: Error Handling (JavaScript Interview)
 *
 * CONCEPT:
 * Proper error handling is crucial for robust applications. Understanding
 * try/catch, custom errors, and async error handling is key for interviews.
 *
 * BULLET POINTS:
 * - try/catch/finally
 * - Error types
 * - Custom errors
 * - Async error handling
 * - Error propagation
 *
 * EXAMPLES:
 * - Sync and async errors
 * - Custom error classes
 * - Error handling patterns
 */

// ============================================
// 1. Interview Questions - Error Handling
// ============================================

interface InterviewQuestion {
  question: string;
  answer: string;
  difficulty: 'easy' | 'medium' | 'hard';
  codeExample?: string;
}

const ERROR_QUESTIONS: InterviewQuestion[] = [
  {
    question: 'How does try/catch/finally work?',
    answer: `try: Code that might throw
catch: Handles errors if thrown
finally: Always runs (cleanup), even if there's a return`,
    difficulty: 'easy',
    codeExample: `try {
  riskyOperation();
} catch (error) {
  console.error('Failed:', error.message);
} finally {
  cleanup();  // Always runs
}`,
  },
  {
    question: 'What are the built-in Error types in JavaScript?',
    answer: `Error: Base error
TypeError: Wrong type operation
ReferenceError: Undefined variable
SyntaxError: Invalid syntax
RangeError: Number out of range
URIError: Invalid URI
EvalError: eval() error (deprecated)`,
    difficulty: 'easy',
  },
  {
    question: 'How do you create custom errors?',
    answer: `Extend the Error class:`,
    difficulty: 'medium',
    codeExample: `class ValidationError extends Error {
  constructor(message, field) {
    super(message);
    this.name = 'ValidationError';
    this.field = field;
  }
}

throw new ValidationError('Invalid email', 'email');`,
  },
  {
    question: 'How do you handle errors in async/await?',
    answer: `Use try/catch around await, or .catch() on the promise:`,
    difficulty: 'medium',
    codeExample: `// try/catch
async function fetchData() {
  try {
    const data = await fetch(url);
    return await data.json();
  } catch (error) {
    console.error('Fetch failed:', error);
    throw error;  // Re-throw if needed
  }
}

// .catch() alternative
fetchData().catch(err => handleError(err));`,
  },
  {
    question: 'What happens if you throw in a finally block?',
    answer: `The finally throw overrides any previous throw or return.
This is generally considered bad practice.`,
    difficulty: 'hard',
    codeExample: `function tricky() {
  try {
    throw new Error('try error');
  } finally {
    throw new Error('finally error');
  }
}
// Only 'finally error' is thrown`,
  },
];

// ============================================
// 2. Custom Error Classes
// ============================================

class AppError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace?.(this, this.constructor);
  }
}

class ValidationError extends AppError {
  field: string;

  constructor(message: string, field: string) {
    super(message, 400);
    this.name = 'ValidationError';
    this.field = field;
  }
}

class NotFoundError extends AppError {
  constructor(resource: string) {
    super(`${resource} not found`, 404);
    this.name = 'NotFoundError';
  }
}

// ============================================
// 3. Error Handling Patterns
// ============================================

// Pattern 1: Error wrapper for async functions
function asyncHandler(fn: Function) {
  return (...args: any[]) => {
    return Promise.resolve(fn(...args)).catch((err) => {
      console.error('Async error:', err);
      throw err;
    });
  };
}

// Pattern 2: Result type pattern (no throwing)
type Result<T, E = Error> =
  | { success: true; data: T }
  | { success: false; error: E };

function safeParse(json: string): Result<any> {
  try {
    return { success: true, data: JSON.parse(json) };
  } catch (error) {
    return { success: false, error: error as Error };
  }
}

// Pattern 3: Global error handler
function setupGlobalErrorHandlers(): void {
  if (typeof window !== 'undefined') {
    window.onerror = (msg, url, line, col, error) => {
      console.error('Global error:', { msg, url, line, col, error });
    };
    window.onunhandledrejection = (event) => {
      console.error('Unhandled rejection:', event.reason);
    };
  }
}

// ============================================
// 4. Example Usage
// ============================================

function reviewErrorHandling(): void {
  console.log('='.repeat(50));
  console.log('⚠️ ERROR HANDLING - INTERVIEW REVIEW');
  console.log('='.repeat(50));

  // Questions
  console.log('\n1️⃣ Interview Questions:\n');
  ERROR_QUESTIONS.slice(0, 3).forEach((q, i) => {
    console.log(`   Q${i + 1} [${q.difficulty}]: ${q.question}`);
    console.log(`   A: ${q.answer.split('\n')[0]}...\n`);
  });

  // Custom errors
  console.log('2️⃣ Custom Errors:\n');
  try {
    throw new ValidationError('Email is invalid', 'email');
  } catch (error: any) {
    console.log(`   Caught: ${error.name} - ${error.message}`);
    console.log(`   Field: ${error.field}, Status: ${error.statusCode}`);
  }

  // Safe parse
  console.log('\n3️⃣ Result Pattern:\n');
  const good = safeParse('{"name": "test"}');
  const bad = safeParse('invalid json');
  console.log(`   Valid JSON: success=${good.success}`);
  console.log(`   Invalid JSON: success=${bad.success}`);
}

// Run review
reviewErrorHandling();

/**
 * EXERCISE:
 * 1. Create custom error hierarchy
 * 2. Handle async errors properly
 * 3. Implement error boundaries
 * 4. Practice error recovery patterns
 * 5. Whiteboard error handling
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you handle multiple async operations with error handling?
 * A1: Promise.allSettled() returns all results regardless of rejection:
 *     const results = await Promise.allSettled(promises);
 *     results.filter(r => r.status === 'fulfilled');
 */

/**
 * LEARNING:
 * - Always catch async errors
 * - Create meaningful custom errors
 * - Use finally for cleanup
 * - Consider Result type over throwing
 *
 * ONE LINER:
 * "Error handling: Plan for failure, execute for success."
 */

export { ERROR_QUESTIONS, AppError, ValidationError, NotFoundError, safeParse };
