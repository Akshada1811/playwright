/**
 * Lab 1245: Message Validation Testing
 *
 * CONCEPT:
 * Message validation ensures messages conform to expected schemas
 * and business rules. Testing validation prevents malformed messages
 * from causing downstream failures.
 *
 * BULLET POINTS:
 * - Schema validation (JSON Schema, Avro)
 * - Required field validation
 * - Data type validation
 * - Business rule validation
 * - Error message verification
 *
 * EXAMPLES:
 * - JSON Schema validation
 * - Custom validation rules
 * - Invalid message handling
 */

// ============================================
// 1. Message Schema Definition
// ============================================

interface MessageSchema {
  type: string;
  required: string[];
  properties: Record<string, {
    type: string;
    format?: string;
    minimum?: number;
    maximum?: number;
    pattern?: string;
    enum?: string[];
  }>;
}

const ORDER_EVENT_SCHEMA: MessageSchema = {
  type: 'object',
  required: ['eventType', 'orderId', 'timestamp'],
  properties: {
    eventType: { type: 'string', enum: ['created', 'updated', 'shipped', 'delivered', 'cancelled'] },
    orderId: { type: 'string', pattern: '^ORD-[0-9]{6}$' },
    timestamp: { type: 'string', format: 'date-time' },
    customerId: { type: 'string' },
    total: { type: 'number', minimum: 0 },
    items: { type: 'array' },
  },
};

// ============================================
// 2. Message Validator
// ============================================

interface ValidationResult {
  valid: boolean;
  errors: { field: string; message: string; value?: any }[];
}

class MessageValidator {
  private schema: MessageSchema;

  constructor(schema: MessageSchema) {
    this.schema = schema;
  }

  // Validate message against schema
  validate(message: Record<string, any>): ValidationResult {
    const errors: ValidationResult['errors'] = [];

    // Check required fields
    for (const field of this.schema.required) {
      if (!(field in message) || message[field] === null || message[field] === undefined) {
        errors.push({ field, message: `Required field '${field}' is missing` });
      }
    }

    // Check property types and constraints
    for (const [field, rules] of Object.entries(this.schema.properties)) {
      if (!(field in message)) continue;

      const value = message[field];

      // Type check
      if (!this.checkType(value, rules.type)) {
        errors.push({ field, message: `Expected ${rules.type}, got ${typeof value}`, value });
        continue;
      }

      // Enum check
      if (rules.enum && !rules.enum.includes(value)) {
        errors.push({ field, message: `Value must be one of: ${rules.enum.join(', ')}`, value });
      }

      // Pattern check
      if (rules.pattern && typeof value === 'string') {
        const regex = new RegExp(rules.pattern);
        if (!regex.test(value)) {
          errors.push({ field, message: `Value does not match pattern: ${rules.pattern}`, value });
        }
      }

      // Range check
      if (typeof value === 'number') {
        if (rules.minimum !== undefined && value < rules.minimum) {
          errors.push({ field, message: `Value must be >= ${rules.minimum}`, value });
        }
        if (rules.maximum !== undefined && value > rules.maximum) {
          errors.push({ field, message: `Value must be <= ${rules.maximum}`, value });
        }
      }

      // Format check
      if (rules.format === 'date-time' && typeof value === 'string') {
        if (isNaN(Date.parse(value))) {
          errors.push({ field, message: 'Invalid date-time format', value });
        }
      }
    }

    return { valid: errors.length === 0, errors };
  }

  private checkType(value: any, expectedType: string): boolean {
    switch (expectedType) {
      case 'string': return typeof value === 'string';
      case 'number': return typeof value === 'number';
      case 'boolean': return typeof value === 'boolean';
      case 'array': return Array.isArray(value);
      case 'object': return typeof value === 'object' && !Array.isArray(value);
      default: return true;
    }
  }
}

// ============================================
// 3. Validation Test Cases
// ============================================

interface ValidationTestCase {
  name: string;
  message: Record<string, any>;
  expectedValid: boolean;
  expectedErrors?: string[];
}

const VALIDATION_TEST_CASES: ValidationTestCase[] = [
  {
    name: 'Valid order event',
    message: {
      eventType: 'created',
      orderId: 'ORD-123456',
      timestamp: '2024-01-15T10:30:00Z',
      total: 99.99,
    },
    expectedValid: true,
  },
  {
    name: 'Missing required field',
    message: {
      eventType: 'created',
      timestamp: '2024-01-15T10:30:00Z',
    },
    expectedValid: false,
    expectedErrors: ['orderId'],
  },
  {
    name: 'Invalid enum value',
    message: {
      eventType: 'invalid_type',
      orderId: 'ORD-123456',
      timestamp: '2024-01-15T10:30:00Z',
    },
    expectedValid: false,
    expectedErrors: ['eventType'],
  },
  {
    name: 'Invalid pattern',
    message: {
      eventType: 'created',
      orderId: 'INVALID',
      timestamp: '2024-01-15T10:30:00Z',
    },
    expectedValid: false,
    expectedErrors: ['orderId'],
  },
  {
    name: 'Negative total',
    message: {
      eventType: 'created',
      orderId: 'ORD-123456',
      timestamp: '2024-01-15T10:30:00Z',
      total: -10,
    },
    expectedValid: false,
    expectedErrors: ['total'],
  },
];

// ============================================
// 4. Example Usage
// ============================================

function exampleMessageValidation(): void {
  console.log('='.repeat(50));
  console.log('✅ MESSAGE VALIDATION TESTING');
  console.log('='.repeat(50));

  const validator = new MessageValidator(ORDER_EVENT_SCHEMA);

  // Run test cases
  console.log('\n1️⃣ Validation Test Cases:\n');

  for (const testCase of VALIDATION_TEST_CASES) {
    const result = validator.validate(testCase.message);
    const icon = result.valid === testCase.expectedValid ? '✅' : '❌';

    console.log(`${icon} ${testCase.name}`);
    if (!result.valid) {
      result.errors.forEach(err => {
        console.log(`     ⚠️ ${err.field}: ${err.message}`);
      });
    }
  }

  // Schema info
  console.log('\n2️⃣ Schema Requirements:\n');
  console.log(`   Required: ${ORDER_EVENT_SCHEMA.required.join(', ')}`);
  console.log(`   Properties: ${Object.keys(ORDER_EVENT_SCHEMA.properties).length}`);
}

// Run example
exampleMessageValidation();

/**
 * EXERCISE:
 * 1. Define message schemas
 * 2. Implement validation logic
 * 3. Test valid messages
 * 4. Test invalid messages
 * 5. Verify error messages
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: Why validate messages at the queue level?
 * A1: Catch malformed messages early, before they cause
 *     downstream processing failures. Fail fast principle.
 *
 * Q2: What validation library should you use?
 * A2: For JSON: ajv (JSON Schema), zod, or joi.
 *     For binary: Avro, Protobuf with schema registry.
 */

/**
 * LEARNING:
 * - Define schemas for all message types
 * - Validate before producing and after consuming
 * - Test both valid and invalid messages
 * - Verify error messages are helpful
 *
 * ONE LINER:
 * "Validate messages: Garbage in, garbage out prevention."
 */

export { MessageValidator, ORDER_EVENT_SCHEMA, VALIDATION_TEST_CASES };
