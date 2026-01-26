/**
 * Lab 1389: TypeScript Decorators (Interview)
 *
 * CONCEPT:
 * Decorators are special declarations that modify classes, methods,
 * properties, or parameters. Common in Angular, NestJS, and testing.
 *
 * BULLET POINTS:
 * - Class decorators
 * - Method decorators
 * - Property decorators
 * - Parameter decorators
 * - Decorator factories
 *
 * EXAMPLES:
 * - Common decorator patterns
 * - Real-world usage
 */

// ============================================
// 1. Interview Questions - Decorators
// ============================================

interface InterviewQuestion {
  question: string;
  answer: string;
  difficulty: 'easy' | 'medium' | 'hard';
  codeExample?: string;
}

const DECORATOR_QUESTIONS: InterviewQuestion[] = [
  {
    question: 'What are decorators in TypeScript?',
    answer: `Decorators are functions that modify classes, methods,
properties, or parameters at design time. They use @expression
syntax and require experimentalDecorators compiler option.`,
    difficulty: 'easy',
    codeExample: `@sealed
class Greeter {
  @log
  greet(@required name: string) {
    return 'Hello, ' + name;
  }
}`,
  },
  {
    question: 'What is the execution order of decorators?',
    answer: `Decorators are evaluated top-to-bottom, but applied
bottom-to-top. Parameter decorators run first, then method,
then property, then class decorators.`,
    difficulty: 'hard',
    codeExample: `@first()  // Applied second
@second() // Applied first
class Example {
  @methodDecorator
  method(@paramDecorator arg: string) {}
}`,
  },
  {
    question: 'What is a decorator factory?',
    answer: `A decorator factory is a function that returns a decorator.
It allows passing arguments to customize the decorator behavior.`,
    difficulty: 'medium',
    codeExample: `function log(prefix: string) {
  return function(target: any, key: string, descriptor: PropertyDescriptor) {
    const original = descriptor.value;
    descriptor.value = function(...args: any[]) {
      console.log(\`\${prefix}: Calling \${key}\`);
      return original.apply(this, args);
    };
  };
}

class API {
  @log('DEBUG')
  fetch() { /* ... */ }
}`,
  },
  {
    question: 'What are the different types of decorators?',
    answer: `Class: Receives constructor function
Method: Receives target, key, descriptor
Property: Receives target, key
Parameter: Receives target, key, parameterIndex`,
    difficulty: 'medium',
  },
];

// ============================================
// 2. Decorator Examples
// ============================================

// Class decorator
function sealed(constructor: Function) {
  Object.seal(constructor);
  Object.seal(constructor.prototype);
}

// Class decorator factory
function entity(tableName: string) {
  return function<T extends { new (...args: any[]): object }>(constructor: T) {
    return class extends constructor {
      tableName = tableName;
    };
  };
}

// Method decorator
function log(target: any, propertyKey: string, descriptor: PropertyDescriptor) {
  const originalMethod = descriptor.value;
  descriptor.value = function (...args: any[]) {
    console.log(`Calling ${propertyKey} with:`, args);
    const result = originalMethod.apply(this, args);
    console.log(`Result:`, result);
    return result;
  };
  return descriptor;
}

// Method decorator factory
function debounce(ms: number) {
  return function (target: any, key: string, descriptor: PropertyDescriptor) {
    let timeout: ReturnType<typeof setTimeout>;
    const original = descriptor.value;
    descriptor.value = function (...args: any[]) {
      clearTimeout(timeout);
      timeout = setTimeout(() => original.apply(this, args), ms);
    };
    return descriptor;
  };
}

// Property decorator
function minLength(length: number) {
  return function (target: any, propertyKey: string) {
    let value: string;
    Object.defineProperty(target, propertyKey, {
      get: () => value,
      set: (newValue: string) => {
        if (newValue.length < length) {
          throw new Error(`${propertyKey} must be at least ${length} chars`);
        }
        value = newValue;
      },
    });
  };
}

// ============================================
// 3. Common Use Cases
// ============================================

const DECORATOR_USE_CASES = {
  logging: `
// Log method calls
@log
async fetchData() { /* ... */ }`,

  validation: `
// Validate inputs
class User {
  @minLength(3) name: string;
  @email() email: string;
}`,

  caching: `
// Cache method results
@memoize
calculateExpensive(n: number) { /* ... */ }`,

  routing: `
// Web framework routing
@Controller('/users')
class UserController {
  @Get('/:id')
  getUser(@Param('id') id: string) { /* ... */ }
}`,

  testing: `
// Test setup
@Describe('Calculator')
class CalculatorTest {
  @Test('should add numbers')
  testAdd() { /* ... */ }
}`,
};

// ============================================
// 4. Quick Reference
// ============================================

const DECORATOR_CHEATSHEET = {
  types: [
    'Class: (constructor: Function)',
    'Method: (target, key, descriptor)',
    'Property: (target, key)',
    'Parameter: (target, key, index)',
  ],
  config: [
    'tsconfig: "experimentalDecorators": true',
    'tsconfig: "emitDecoratorMetadata": true',
  ],
  order: [
    '1. Parameter decorators',
    '2. Method/Property decorators',
    '3. Class decorators',
    '4. Evaluated top-down, applied bottom-up',
  ],
};

// ============================================
// 5. Example Usage
// ============================================

function reviewDecorators(): void {
  console.log('='.repeat(50));
  console.log('🎨 TYPESCRIPT DECORATORS - INTERVIEW REVIEW');
  console.log('='.repeat(50));

  // Questions
  console.log('\n1️⃣ Interview Questions:\n');
  DECORATOR_QUESTIONS.slice(0, 3).forEach((q, i) => {
    console.log(`   Q${i + 1} [${q.difficulty}]: ${q.question}`);
    console.log(`   A: ${q.answer.split('\n')[0]}...\n`);
  });

  // Use cases
  console.log('2️⃣ Common Use Cases:\n');
  Object.keys(DECORATOR_USE_CASES).forEach(useCase => {
    console.log(`   📌 ${useCase}`);
  });

  // Cheatsheet
  console.log('\n3️⃣ Quick Reference:\n');
  DECORATOR_CHEATSHEET.types.slice(0, 2).forEach(t => {
    console.log(`   ${t}`);
  });
}

// Run review
reviewDecorators();

/**
 * EXERCISE:
 * 1. Create a @log method decorator
 * 2. Build a @validate property decorator
 * 3. Implement decorator factory
 * 4. Understand execution order
 * 5. Explore Angular/NestJS decorators
 */

/**
 * LEARNING:
 * - Decorators modify at design time
 * - Factories allow customization
 * - Order: params → methods → class
 * - Common in frameworks like Angular
 *
 * ONE LINER:
 * "Decorators: Add behavior without changing code."
 */

export { DECORATOR_QUESTIONS, DECORATOR_USE_CASES, sealed, log, debounce };
