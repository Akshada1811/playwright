/**
 * Lab 1101: GraphQL Schema Validation
 *
 * CONCEPT:
 * GraphQL schemas define the contract between client and server. Validating
 * schemas ensures type safety, prevents breaking changes, and catches errors
 * early. Learn to validate schemas, detect changes, and enforce standards.
 *
 * BULLET POINTS:
 * - Schema introspection
 * - Type validation
 * - Breaking change detection
 * - Schema linting
 * - Documentation validation
 *
 * EXAMPLES:
 * - Schema validator
 * - Change detector
 * - Linting rules
 */

// ============================================
// 1. GraphQL Schema Types
// ============================================

interface GraphQLField {
  name: string;
  type: string;
  nullable: boolean;
  args?: { name: string; type: string }[];
  description?: string;
}

interface GraphQLType {
  name: string;
  kind: 'OBJECT' | 'INPUT_OBJECT' | 'ENUM' | 'SCALAR' | 'INTERFACE' | 'UNION';
  fields?: GraphQLField[];
  enumValues?: string[];
  description?: string;
}

interface GraphQLSchema {
  types: GraphQLType[];
  queryType: string;
  mutationType?: string;
  subscriptionType?: string;
}

// ============================================
// 2. Schema Validator
// ============================================

interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

class GraphQLSchemaValidator {
  validate(schema: GraphQLSchema): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Check for query type
    if (!schema.queryType) {
      errors.push('Schema must have a Query type');
    }

    // Validate each type
    schema.types.forEach(type => {
      // Check naming conventions
      if (type.name.startsWith('_')) {
        warnings.push(`Type "${type.name}" starts with underscore (internal type?)`);
      }

      // Check for descriptions
      if (!type.description && !type.name.startsWith('__')) {
        warnings.push(`Type "${type.name}" is missing description`);
      }

      // Validate fields
      if (type.fields) {
        type.fields.forEach(field => {
          // Check field naming
          if (field.name !== field.name.toLowerCase() && field.name !== this.toCamelCase(field.name)) {
            warnings.push(`Field "${type.name}.${field.name}" should be camelCase`);
          }

          // Check for descriptions
          if (!field.description) {
            warnings.push(`Field "${type.name}.${field.name}" is missing description`);
          }
        });
      }

      // Validate enums
      if (type.kind === 'ENUM' && type.enumValues) {
        type.enumValues.forEach(value => {
          if (value !== value.toUpperCase()) {
            warnings.push(`Enum value "${type.name}.${value}" should be UPPER_CASE`);
          }
        });
      }
    });

    return {
      valid: errors.length === 0,
      errors,
      warnings,
    };
  }

  private toCamelCase(str: string): string {
    return str.charAt(0).toLowerCase() + str.slice(1);
  }
}

// ============================================
// 3. Schema Change Detector
// ============================================

interface SchemaChange {
  type: 'BREAKING' | 'DANGEROUS' | 'SAFE';
  message: string;
  path: string;
}

class SchemaChangeDetector {
  detectChanges(oldSchema: GraphQLSchema, newSchema: GraphQLSchema): SchemaChange[] {
    const changes: SchemaChange[] = [];

    // Check for removed types
    oldSchema.types.forEach(oldType => {
      const newType = newSchema.types.find(t => t.name === oldType.name);

      if (!newType) {
        changes.push({
          type: 'BREAKING',
          message: `Type "${oldType.name}" was removed`,
          path: oldType.name,
        });
        return;
      }

      // Check for removed fields
      if (oldType.fields) {
        oldType.fields.forEach(oldField => {
          const newField = newType.fields?.find(f => f.name === oldField.name);

          if (!newField) {
            changes.push({
              type: 'BREAKING',
              message: `Field "${oldField.name}" was removed from "${oldType.name}"`,
              path: `${oldType.name}.${oldField.name}`,
            });
          } else if (oldField.type !== newField.type) {
            changes.push({
              type: 'BREAKING',
              message: `Field "${oldField.name}" type changed from "${oldField.type}" to "${newField.type}"`,
              path: `${oldType.name}.${oldField.name}`,
            });
          } else if (!oldField.nullable && newField.nullable) {
            changes.push({
              type: 'DANGEROUS',
              message: `Field "${oldField.name}" became nullable`,
              path: `${oldType.name}.${oldField.name}`,
            });
          }
        });
      }

      // Check for new required fields
      if (newType.fields) {
        newType.fields.forEach(newField => {
          const oldField = oldType.fields?.find(f => f.name === newField.name);

          if (!oldField) {
            changes.push({
              type: newField.nullable ? 'SAFE' : 'DANGEROUS',
              message: `Field "${newField.name}" was added to "${newType.name}"`,
              path: `${newType.name}.${newField.name}`,
            });
          }
        });
      }
    });

    // Check for new types
    newSchema.types.forEach(newType => {
      const oldType = oldSchema.types.find(t => t.name === newType.name);
      if (!oldType) {
        changes.push({
          type: 'SAFE',
          message: `Type "${newType.name}" was added`,
          path: newType.name,
        });
      }
    });

    return changes;
  }

  hasBreakingChanges(changes: SchemaChange[]): boolean {
    return changes.some(c => c.type === 'BREAKING');
  }
}

// ============================================
// 4. Schema Linting Rules
// ============================================

interface LintRule {
  name: string;
  description: string;
  check: (schema: GraphQLSchema) => string[];
}

const SCHEMA_LINT_RULES: LintRule[] = [
  {
    name: 'require-descriptions',
    description: 'All types and fields should have descriptions',
    check: (schema) => {
      const issues: string[] = [];
      schema.types.forEach(type => {
        if (!type.description && !type.name.startsWith('__')) {
          issues.push(`Type "${type.name}" missing description`);
        }
      });
      return issues;
    },
  },
  {
    name: 'naming-convention',
    description: 'Types should be PascalCase, fields should be camelCase',
    check: (schema) => {
      const issues: string[] = [];
      schema.types.forEach(type => {
        if (type.name[0] !== type.name[0].toUpperCase()) {
          issues.push(`Type "${type.name}" should be PascalCase`);
        }
      });
      return issues;
    },
  },
  {
    name: 'no-deprecated-without-reason',
    description: 'Deprecated fields should have a reason',
    check: () => [], // Simplified
  },
];

// ============================================
// 5. Example Usage
// ============================================

function exampleSchemaValidation(): void {
  console.log('='.repeat(60));
  console.log('📋 GRAPHQL SCHEMA VALIDATION');
  console.log('='.repeat(60));

  // Sample schema
  const schema: GraphQLSchema = {
    types: [
      {
        name: 'User',
        kind: 'OBJECT',
        description: 'A user in the system',
        fields: [
          { name: 'id', type: 'ID!', nullable: false, description: 'Unique identifier' },
          { name: 'name', type: 'String!', nullable: false, description: 'User name' },
          { name: 'email', type: 'String', nullable: true },
        ],
      },
      {
        name: 'Query',
        kind: 'OBJECT',
        fields: [
          { name: 'user', type: 'User', nullable: true, args: [{ name: 'id', type: 'ID!' }] },
        ],
      },
    ],
    queryType: 'Query',
  };

  // 1. Validate schema
  console.log('\n1️⃣ Schema Validation:\n');
  const validator = new GraphQLSchemaValidator();
  const result = validator.validate(schema);
  console.log(`   Valid: ${result.valid}`);
  console.log(`   Errors: ${result.errors.length}`);
  console.log(`   Warnings: ${result.warnings.length}`);

  // 2. Detect changes
  console.log('\n2️⃣ Change Detection:\n');
  const detector = new SchemaChangeDetector();
  const newSchema = { ...schema };
  newSchema.types = [...schema.types];
  const changes = detector.detectChanges(schema, newSchema);
  console.log(`   Changes detected: ${changes.length}`);
  console.log(`   Breaking changes: ${detector.hasBreakingChanges(changes)}`);

  // 3. Lint rules
  console.log('\n3️⃣ Lint Rules:\n');
  SCHEMA_LINT_RULES.forEach(rule => {
    console.log(`   ${rule.name}: ${rule.description}`);
  });

  // 4. Sample warnings
  console.log('\n4️⃣ Sample Warnings:\n');
  result.warnings.slice(0, 3).forEach(w => console.log(`   ⚠️ ${w}`));
}

// Run example
exampleSchemaValidation();

/**
 * EXERCISE:
 * 1. Validate a GraphQL schema
 * 2. Detect breaking changes
 * 3. Implement custom lint rules
 * 4. Generate schema documentation
 * 5. Set up CI validation
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What makes a change "breaking"?
 * A1: Removing types/fields, changing types,
 *     making nullable fields required, or
 *     removing enum values.
 *
 * Q2: How do I validate schema in CI?
 * A2: Use tools like graphql-inspector or
 *     eslint-plugin-graphql. Compare against
 *     production schema on every PR.
 */

/**
 * LEARNING:
 * - Validate schemas before deployment
 * - Detect breaking changes early
 * - Enforce naming conventions
 * - Document all types and fields
 *
 * ONE LINER:
 * "A validated schema is a reliable API contract."
 */

export { GraphQLSchemaValidator, SchemaChangeDetector, SCHEMA_LINT_RULES };
