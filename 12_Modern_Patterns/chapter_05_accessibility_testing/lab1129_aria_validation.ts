/**
 * Lab 1129: ARIA Validation Testing
 *
 * CONCEPT:
 * ARIA (Accessible Rich Internet Applications) attributes enhance
 * accessibility for dynamic content. Validate that ARIA is used
 * correctly - wrong ARIA is worse than no ARIA.
 *
 * BULLET POINTS:
 * - ARIA roles
 * - ARIA states
 * - ARIA properties
 * - Common mistakes
 * - Validation rules
 *
 * EXAMPLES:
 * - Role validation
 * - State checking
 * - Property verification
 */

// ============================================
// 1. ARIA Attribute Categories
// ============================================

const ARIA_ROLES = {
  landmark: ['banner', 'complementary', 'contentinfo', 'form', 'main', 'navigation', 'region', 'search'],
  widget: ['button', 'checkbox', 'dialog', 'link', 'menu', 'menuitem', 'option', 'progressbar', 'radio', 'slider', 'tab', 'tabpanel', 'textbox'],
  composite: ['combobox', 'grid', 'listbox', 'menu', 'menubar', 'radiogroup', 'tablist', 'tree', 'treegrid'],
  document: ['article', 'document', 'feed', 'figure', 'img', 'list', 'listitem', 'math', 'note', 'table', 'term'],
  live: ['alert', 'log', 'marquee', 'status', 'timer'],
} as const;

const ARIA_STATES = [
  'aria-checked',
  'aria-disabled',
  'aria-expanded',
  'aria-hidden',
  'aria-invalid',
  'aria-pressed',
  'aria-selected',
] as const;

const ARIA_PROPERTIES = [
  'aria-label',
  'aria-labelledby',
  'aria-describedby',
  'aria-controls',
  'aria-owns',
  'aria-live',
  'aria-atomic',
  'aria-relevant',
  'aria-busy',
  'aria-current',
  'aria-haspopup',
  'aria-level',
  'aria-modal',
  'aria-multiline',
  'aria-multiselectable',
  'aria-orientation',
  'aria-placeholder',
  'aria-readonly',
  'aria-required',
  'aria-sort',
  'aria-valuemax',
  'aria-valuemin',
  'aria-valuenow',
  'aria-valuetext',
] as const;

// ============================================
// 2. ARIA Validation Rules
// ============================================

interface ARIARule {
  id: string;
  description: string;
  check: (element: Element) => boolean;
}

const ARIA_VALIDATION_RULES: ARIARule[] = [
  {
    id: 'aria-valid-attr',
    description: 'ARIA attributes must be valid',
    check: (el) => {
      const attrs = Array.from(el.attributes).filter(a => a.name.startsWith('aria-'));
      const validAttrs = [...ARIA_STATES, ...ARIA_PROPERTIES];
      return attrs.every(a => validAttrs.includes(a.name as typeof ARIA_STATES[number]));
    },
  },
  {
    id: 'aria-valid-attr-value',
    description: 'ARIA attributes must have valid values',
    check: (el) => {
      const checked = el.getAttribute('aria-checked');
      if (checked && !['true', 'false', 'mixed'].includes(checked)) return false;
      const expanded = el.getAttribute('aria-expanded');
      if (expanded && !['true', 'false'].includes(expanded)) return false;
      return true;
    },
  },
  {
    id: 'aria-labelledby-exists',
    description: 'aria-labelledby must reference existing elements',
    check: (el) => {
      const labelledby = el.getAttribute('aria-labelledby');
      if (!labelledby) return true;
      const ids = labelledby.split(' ');
      return ids.every(id => document.getElementById(id) !== null);
    },
  },
  {
    id: 'aria-describedby-exists',
    description: 'aria-describedby must reference existing elements',
    check: (el) => {
      const describedby = el.getAttribute('aria-describedby');
      if (!describedby) return true;
      const ids = describedby.split(' ');
      return ids.every(id => document.getElementById(id) !== null);
    },
  },
];

// ============================================
// 3. ARIA Validator
// ============================================

interface ValidationResult {
  element: string;
  rule: string;
  passed: boolean;
  message?: string;
}

class ARIAValidator {
  private page: {
    evaluate: <T>(fn: () => T) => Promise<T>;
    locator: (selector: string) => {
      count: () => Promise<number>;
      nth: (n: number) => {
        getAttribute: (attr: string) => Promise<string | null>;
        evaluate: <T>(fn: (el: Element) => T) => Promise<T>;
      };
    };
  };

  constructor(page: {
    evaluate: <T>(fn: () => T) => Promise<T>;
    locator: (selector: string) => {
      count: () => Promise<number>;
      nth: (n: number) => {
        getAttribute: (attr: string) => Promise<string | null>;
        evaluate: <T>(fn: (el: Element) => T) => Promise<T>;
      };
    };
  }) {
    this.page = page;
  }

  // Validate all ARIA attributes on page
  async validateAll(): Promise<ValidationResult[]> {
    return this.page.evaluate(() => {
      const results: ValidationResult[] = [];
      const elements = document.querySelectorAll('[role], [aria-label], [aria-labelledby], [aria-describedby], [aria-expanded], [aria-checked], [aria-selected], [aria-hidden]');

      elements.forEach((el, index) => {
        // Check aria-labelledby references
        const labelledby = el.getAttribute('aria-labelledby');
        if (labelledby) {
          const ids = labelledby.split(' ');
          const allExist = ids.every(id => document.getElementById(id));
          results.push({
            element: `element[${index}]`,
            rule: 'aria-labelledby-exists',
            passed: allExist,
            message: allExist ? undefined : `Missing referenced element(s): ${ids.filter(id => !document.getElementById(id)).join(', ')}`,
          });
        }

        // Check aria-describedby references
        const describedby = el.getAttribute('aria-describedby');
        if (describedby) {
          const ids = describedby.split(' ');
          const allExist = ids.every(id => document.getElementById(id));
          results.push({
            element: `element[${index}]`,
            rule: 'aria-describedby-exists',
            passed: allExist,
            message: allExist ? undefined : `Missing referenced element(s)`,
          });
        }

        // Check boolean attributes
        const booleanAttrs = ['aria-expanded', 'aria-checked', 'aria-selected', 'aria-hidden', 'aria-disabled'];
        booleanAttrs.forEach(attr => {
          const value = el.getAttribute(attr);
          if (value && !['true', 'false', 'mixed'].includes(value)) {
            results.push({
              element: `element[${index}]`,
              rule: 'aria-valid-attr-value',
              passed: false,
              message: `${attr} has invalid value: ${value}`,
            });
          }
        });
      });

      return results;
    });
  }

  // Check specific element
  async validateElement(selector: string): Promise<ValidationResult[]> {
    const results: ValidationResult[] = [];
    const element = this.page.locator(selector).nth(0);

    // Check aria-label
    const ariaLabel = await element.getAttribute('aria-label');
    if (ariaLabel !== null && ariaLabel.trim() === '') {
      results.push({
        element: selector,
        rule: 'aria-label-not-empty',
        passed: false,
        message: 'aria-label should not be empty',
      });
    }

    // Check role
    const role = await element.getAttribute('role');
    if (role) {
      const allRoles = [...ARIA_ROLES.landmark, ...ARIA_ROLES.widget, ...ARIA_ROLES.composite, ...ARIA_ROLES.document, ...ARIA_ROLES.live];
      const isValid = allRoles.includes(role as typeof allRoles[number]);
      results.push({
        element: selector,
        rule: 'aria-valid-role',
        passed: isValid,
        message: isValid ? undefined : `Invalid role: ${role}`,
      });
    }

    return results;
  }
}

// ============================================
// 4. Common ARIA Mistakes
// ============================================

interface ARIAMistake {
  mistake: string;
  example: string;
  fix: string;
}

const COMMON_ARIA_MISTAKES: ARIAMistake[] = [
  {
    mistake: 'Using role="button" on a <button>',
    example: '<button role="button">Click</button>',
    fix: '<button>Click</button>',
  },
  {
    mistake: 'aria-labelledby pointing to non-existent ID',
    example: '<input aria-labelledby="missing-id">',
    fix: 'Ensure the referenced ID exists',
  },
  {
    mistake: 'Using aria-hidden="true" on focusable elements',
    example: '<button aria-hidden="true">Hidden</button>',
    fix: 'Remove from tab order or remove aria-hidden',
  },
  {
    mistake: 'Empty aria-label',
    example: '<button aria-label="">Submit</button>',
    fix: 'Remove empty aria-label or provide value',
  },
  {
    mistake: 'Redundant ARIA on semantic HTML',
    example: '<nav role="navigation">',
    fix: '<nav> (role is implicit)',
  },
];

// ============================================
// 5. Example Usage
// ============================================

function exampleARIAValidation(): void {
  console.log('='.repeat(60));
  console.log('🏷️ ARIA VALIDATION');
  console.log('='.repeat(60));

  // 1. ARIA categories
  console.log('\n1️⃣ ARIA Role Categories:\n');
  Object.entries(ARIA_ROLES).forEach(([category, roles]) => {
    console.log(`   ${category}: ${roles.slice(0, 4).join(', ')}...`);
  });

  // 2. ARIA states
  console.log('\n2️⃣ ARIA States:\n');
  ARIA_STATES.slice(0, 5).forEach(state => {
    console.log(`   - ${state}`);
  });

  // 3. Common mistakes
  console.log('\n3️⃣ Common Mistakes:\n');
  COMMON_ARIA_MISTAKES.slice(0, 3).forEach(m => {
    console.log(`   ❌ ${m.mistake}`);
    console.log(`   ✅ ${m.fix}\n`);
  });

  // 4. First rule of ARIA
  console.log('4️⃣ First Rule of ARIA:\n');
  console.log('   "If you can use a native HTML element with the');
  console.log('   semantics and behavior you require, do so."');
  console.log('   - Use <button> not <div role="button">');
  console.log('   - Use <nav> not <div role="navigation">');

  // 5. Validation approach
  console.log('\n5️⃣ Validation Approach:\n');
  console.log('   1. Check role validity');
  console.log('   2. Verify referenced IDs exist');
  console.log('   3. Validate attribute values');
  console.log('   4. Check for redundant ARIA');
}

// Run example
exampleARIAValidation();

/**
 * EXERCISE:
 * 1. Validate ARIA on your page
 * 2. Check for common mistakes
 * 3. Verify ID references
 * 4. Remove redundant ARIA
 * 5. Test with screen reader
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What is the first rule of ARIA?
 * A1: Use native HTML elements when possible.
 *     <button> is better than <div role="button">.
 *     Native elements have built-in behavior.
 *
 * Q2: Why is wrong ARIA worse than no ARIA?
 * A2: Screen readers trust ARIA attributes.
 *     Wrong ARIA misleads users about element
 *     behavior, making the page harder to use.
 */

/**
 * LEARNING:
 * - Use native HTML first
 * - Validate all ARIA attributes
 * - Check ID references exist
 * - Test with real screen readers
 *
 * ONE LINER:
 * "No ARIA is better than bad ARIA - validate everything."
 */

export { ARIAValidator, ARIA_ROLES, COMMON_ARIA_MISTAKES };
