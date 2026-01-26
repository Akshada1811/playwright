/**
 * Lab 1379: Prototypes & Inheritance (JavaScript Interview)
 *
 * CONCEPT:
 * Prototypes are JavaScript's mechanism for inheritance. Every object
 * has a prototype chain used to share properties and methods.
 *
 * BULLET POINTS:
 * - Prototype chain
 * - __proto__ vs prototype
 * - Object.create()
 * - ES6 classes (syntactic sugar)
 * - Inheritance patterns
 *
 * EXAMPLES:
 * - Custom inheritance
 * - Extending built-ins
 * - Class vs prototype comparison
 */

// ============================================
// 1. Interview Questions - Prototypes
// ============================================

interface InterviewQuestion {
  question: string;
  answer: string;
  difficulty: 'easy' | 'medium' | 'hard';
  codeExample?: string;
}

const PROTOTYPE_QUESTIONS: InterviewQuestion[] = [
  {
    question: 'What is the prototype chain in JavaScript?',
    answer: `The prototype chain is how JavaScript implements inheritance.
When accessing a property, JS looks:
1. On the object itself
2. On object's prototype (object.__proto__)
3. On prototype's prototype
4. ...until null (end of chain)`,
    difficulty: 'easy',
    codeExample: `const arr = [1, 2, 3];
// arr → Array.prototype → Object.prototype → null
arr.push(4);     // Found on Array.prototype
arr.toString();  // Found on Object.prototype`,
  },
  {
    question: 'What is the difference between __proto__ and prototype?',
    answer: `__proto__: The actual prototype of an object instance.
prototype: A property on constructor functions that becomes
__proto__ of instances created with 'new'.`,
    difficulty: 'medium',
    codeExample: `function Dog(name) { this.name = name; }
Dog.prototype.bark = function() { return 'Woof!'; };

const dog = new Dog('Rex');
dog.__proto__ === Dog.prototype;  // true
Dog.prototype.__proto__ === Object.prototype;  // true`,
  },
  {
    question: 'How do ES6 classes relate to prototypes?',
    answer: `ES6 classes are syntactic sugar over prototype-based inheritance.
Under the hood, they still use prototypes. The class syntax
is just a cleaner way to set up constructor functions and prototypes.`,
    difficulty: 'medium',
    codeExample: `// ES6 class
class Animal {
  constructor(name) { this.name = name; }
  speak() { return 'Sound'; }
}

// Equivalent ES5
function Animal(name) { this.name = name; }
Animal.prototype.speak = function() { return 'Sound'; };`,
  },
  {
    question: 'How do you create an object without a prototype?',
    answer: `Use Object.create(null) to create an object with no prototype.
This creates a "pure dictionary" object without inherited methods.`,
    difficulty: 'hard',
    codeExample: `const dict = Object.create(null);
dict.key = 'value';
dict.hasOwnProperty;  // undefined (no inherited methods)

// Useful for: hash maps, avoiding prototype pollution`,
  },
  {
    question: 'What is prototype pollution and how do you prevent it?',
    answer: `Prototype pollution is when an attacker modifies Object.prototype,
affecting all objects. Prevent by: validating input keys, using
Object.create(null), freezing prototypes, using Map instead of objects.`,
    difficulty: 'hard',
  },
];

// ============================================
// 2. Prototype Examples
// ============================================

// Constructor function pattern
function Person(this: any, name: string, age: number) {
  this.name = name;
  this.age = age;
}

Person.prototype.greet = function() {
  return `Hi, I'm ${this.name}`;
};

// ES6 class pattern
class Animal {
  name: string;

  constructor(name: string) {
    this.name = name;
  }

  speak(): string {
    return `${this.name} makes a sound`;
  }
}

class Dog extends Animal {
  breed: string;

  constructor(name: string, breed: string) {
    super(name);
    this.breed = breed;
  }

  speak(): string {
    return `${this.name} barks`;
  }
}

// Object.create pattern
const animalMethods = {
  speak() { return `${(this as any).name} speaks`; },
  eat() { return `${(this as any).name} eats`; }
};

function createAnimal(name: string) {
  const animal = Object.create(animalMethods);
  animal.name = name;
  return animal;
}

// ============================================
// 3. Common Pitfalls
// ============================================

const PROTOTYPE_PITFALLS = [
  {
    issue: 'Modifying Object.prototype',
    wrong: `Object.prototype.log = function() { console.log(this); };`,
    correct: `// Don't do this - affects ALL objects`,
  },
  {
    issue: 'Forgetting new keyword',
    wrong: `const dog = Dog('Rex');  // this = global!`,
    correct: `const dog = new Dog('Rex');  // this = new object`,
  },
  {
    issue: 'Arrow functions in prototype',
    wrong: `Dog.prototype.bark = () => this.name;  // this is wrong!`,
    correct: `Dog.prototype.bark = function() { return this.name; };`,
  },
];

// ============================================
// 4. Example Usage
// ============================================

function reviewPrototypes(): void {
  console.log('='.repeat(50));
  console.log('🔗 PROTOTYPES & INHERITANCE - INTERVIEW REVIEW');
  console.log('='.repeat(50));

  // Questions
  console.log('\n1️⃣ Interview Questions:\n');
  PROTOTYPE_QUESTIONS.slice(0, 3).forEach((q, i) => {
    console.log(`   Q${i + 1} [${q.difficulty}]: ${q.question}`);
    console.log(`   A: ${q.answer.split('\n')[0]}...\n`);
  });

  // Examples
  console.log('2️⃣ Inheritance Examples:\n');
  const dog = new Dog('Rex', 'German Shepherd');
  console.log(`   dog.speak(): ${dog.speak()}`);
  console.log(`   dog instanceof Animal: ${dog instanceof Animal}`);

  const cat = createAnimal('Whiskers');
  console.log(`   cat.speak(): ${cat.speak()}`);

  // Pitfalls
  console.log('\n3️⃣ Common Pitfalls:\n');
  PROTOTYPE_PITFALLS.forEach(p => {
    console.log(`   ⚠️ ${p.issue}`);
  });
}

// Run review
reviewPrototypes();

/**
 * EXERCISE:
 * 1. Explain prototype chain visually
 * 2. Convert class to constructor function
 * 3. Implement inheritance with Object.create
 * 4. Find prototype chain of an array
 * 5. Practice whiteboard coding
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you check if a property is own vs inherited?
 * A1: obj.hasOwnProperty('prop') - own only
 *     'prop' in obj - own + inherited
 *
 * Q2: How do you get all prototype chain properties?
 * A2: Use for...in loop (includes inherited enumerable)
 *     or traverse __proto__ chain manually
 */

/**
 * LEARNING:
 * - Everything in JS (except primitives) has a prototype
 * - Classes are syntactic sugar over prototypes
 * - Use Object.create(null) for pure dictionaries
 * - Avoid modifying built-in prototypes
 *
 * ONE LINER:
 * "Prototypes: JavaScript's original inheritance recipe."
 */

export { PROTOTYPE_QUESTIONS, PROTOTYPE_PITFALLS, Animal, Dog, createAnimal };
