/**
 * Lab 1382: DOM Manipulation (JavaScript Interview)
 *
 * CONCEPT:
 * DOM manipulation is essential for web development. Understanding selectors,
 * events, and performance optimization is crucial for interviews.
 *
 * BULLET POINTS:
 * - Element selection
 * - DOM traversal
 * - Creating/modifying elements
 * - Event handling
 * - Performance best practices
 *
 * EXAMPLES:
 * - Select and modify elements
 * - Event delegation
 * - Virtual DOM concept
 */

// ============================================
// 1. Interview Questions - DOM
// ============================================

interface InterviewQuestion {
  question: string;
  answer: string;
  difficulty: 'easy' | 'medium' | 'hard';
  codeExample?: string;
}

const DOM_QUESTIONS: InterviewQuestion[] = [
  {
    question: 'What are the different ways to select DOM elements?',
    answer: `getElementById(): Single element by ID
querySelector(): First match (CSS selector)
querySelectorAll(): All matches (NodeList)
getElementsByClassName(): HTMLCollection by class
getElementsByTagName(): HTMLCollection by tag`,
    difficulty: 'easy',
    codeExample: `const byId = document.getElementById('app');
const first = document.querySelector('.item');
const all = document.querySelectorAll('.item');
const byClass = document.getElementsByClassName('item');`,
  },
  {
    question: 'What is event delegation and why use it?',
    answer: `Event delegation attaches one listener to a parent instead of many to children.
Benefits: Better memory usage, works with dynamic elements.`,
    difficulty: 'medium',
    codeExample: `// Instead of adding listener to each button:
document.querySelector('.button-container').addEventListener('click', (e) => {
  if (e.target.matches('button')) {
    console.log('Button clicked:', e.target.textContent);
  }
});`,
  },
  {
    question: 'What is the difference between innerHTML and textContent?',
    answer: `innerHTML: Parses HTML, can execute scripts (XSS risk)
textContent: Plain text only, safer, faster
innerText: Like textContent but respects CSS (slower)`,
    difficulty: 'easy',
    codeExample: `element.innerHTML = '<b>Bold</b>';  // Renders as bold
element.textContent = '<b>Bold</b>';  // Shows literal text
element.innerText = 'Text';  // Respects display:none`,
  },
  {
    question: 'How do you optimize DOM manipulation performance?',
    answer: `1. Batch updates with DocumentFragment
2. Minimize reflows (read then write)
3. Use event delegation
4. Cache element references
5. Use requestAnimationFrame for animations`,
    difficulty: 'hard',
    codeExample: `// Bad: Multiple reflows
items.forEach(item => container.appendChild(createEl(item)));

// Good: Single reflow with fragment
const fragment = document.createDocumentFragment();
items.forEach(item => fragment.appendChild(createEl(item)));
container.appendChild(fragment);`,
  },
  {
    question: 'Explain the event phases: capture, target, bubble.',
    answer: `Capture: Event goes DOWN from window to target
Target: Event reaches the target element
Bubble: Event goes UP from target to window
Use { capture: true } to listen during capture phase.`,
    difficulty: 'medium',
    codeExample: `element.addEventListener('click', handler, { capture: true });
// Or
element.addEventListener('click', handler, true);

// Stop propagation
event.stopPropagation();  // Stops bubble/capture
event.stopImmediatePropagation();  // Also stops same-element handlers`,
  },
];

// ============================================
// 2. DOM Manipulation Examples
// ============================================

const DOM_EXAMPLES = {
  createElement: `
// Create and append element
const div = document.createElement('div');
div.className = 'card';
div.setAttribute('data-id', '123');
div.textContent = 'Hello';
document.body.appendChild(div);`,

  modifyElement: `
// Modify existing element
const el = document.querySelector('.card');
el.classList.add('active');
el.classList.remove('hidden');
el.classList.toggle('selected');
el.style.backgroundColor = 'blue';`,

  traversal: `
// DOM traversal
const parent = element.parentElement;
const children = element.children;
const next = element.nextElementSibling;
const prev = element.previousElementSibling;
const closest = element.closest('.container');`,

  eventDelegation: `
// Event delegation pattern
document.querySelector('ul').addEventListener('click', (e) => {
  const li = e.target.closest('li');
  if (li) {
    li.classList.toggle('selected');
  }
});`,

  fragment: `
// DocumentFragment for batch updates
const fragment = document.createDocumentFragment();
for (let i = 0; i < 1000; i++) {
  const li = document.createElement('li');
  li.textContent = 'Item ' + i;
  fragment.appendChild(li);
}
document.querySelector('ul').appendChild(fragment);`,
};

// ============================================
// 3. Quick Reference
// ============================================

const DOM_CHEATSHEET = {
  selection: [
    'document.getElementById("id")',
    'document.querySelector(".class")',
    'document.querySelectorAll("selector")',
    'element.closest(".parent")',
  ],
  modification: [
    'element.textContent = "text"',
    'element.innerHTML = "<b>html</b>"',
    'element.setAttribute("attr", "val")',
    'element.classList.add/remove/toggle("class")',
  ],
  creation: [
    'document.createElement("div")',
    'element.cloneNode(true)',
    'document.createDocumentFragment()',
    'parent.appendChild(child)',
  ],
  events: [
    'element.addEventListener("click", fn)',
    'element.removeEventListener("click", fn)',
    'event.preventDefault()',
    'event.stopPropagation()',
  ],
};

// ============================================
// 4. Example Usage
// ============================================

function reviewDOM(): void {
  console.log('='.repeat(50));
  console.log('🌐 DOM MANIPULATION - INTERVIEW REVIEW');
  console.log('='.repeat(50));

  // Questions
  console.log('\n1️⃣ Interview Questions:\n');
  DOM_QUESTIONS.slice(0, 3).forEach((q, i) => {
    console.log(`   Q${i + 1} [${q.difficulty}]: ${q.question}`);
    console.log(`   A: ${q.answer.split('\n')[0]}...\n`);
  });

  // Examples
  console.log('2️⃣ DOM Examples:\n');
  Object.keys(DOM_EXAMPLES).forEach(example => {
    console.log(`   📌 ${example}`);
  });

  // Cheatsheet
  console.log('\n3️⃣ Quick Reference:\n');
  Object.entries(DOM_CHEATSHEET).slice(0, 2).forEach(([cat, items]) => {
    console.log(`   ${cat}:`);
    items.slice(0, 2).forEach(item => console.log(`     ${item}`));
  });
}

// Run review
reviewDOM();

/**
 * EXERCISE:
 * 1. Practice DOM selection methods
 * 2. Implement event delegation
 * 3. Optimize DOM updates
 * 4. Build a simple TODO list
 * 5. Whiteboard DOM manipulation
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: Implement a function to detect if an element is in the viewport.
 * A1: function isInViewport(el) {
 *       const rect = el.getBoundingClientRect();
 *       return rect.top >= 0 && rect.left >= 0 &&
 *         rect.bottom <= window.innerHeight &&
 *         rect.right <= window.innerWidth;
 *     }
 */

/**
 * LEARNING:
 * - Use querySelector for modern selection
 * - Event delegation for dynamic content
 * - Batch DOM updates for performance
 * - Prefer textContent over innerHTML
 *
 * ONE LINER:
 * "DOM manipulation: Change the page, not your sanity."
 */

export { DOM_QUESTIONS, DOM_EXAMPLES, DOM_CHEATSHEET };
