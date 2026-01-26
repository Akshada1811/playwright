/**
 * Lab 1095: Detecting and Handling Breaking Changes
 *
 * CONCEPT:
 * Breaking changes in APIs can cause production incidents. Contract testing
 * helps detect breaking changes before deployment. Learn to identify,
 * communicate, and safely roll out breaking changes.
 *
 * BULLET POINTS:
 * - Types of breaking changes
 * - Detection strategies
 * - Communication protocols
 * - Safe rollout patterns
 * - Rollback procedures
 *
 * EXAMPLES:
 * - Breaking change detector
 * - Migration guides
 * - Deprecation notices
 */

// ============================================
// 1. Types of Breaking Changes
// ============================================

interface BreakingChangeType {
  type: string;
  description: string;
  examples: string[];
  severity: 'critical' | 'high' | 'medium';
  mitigation: string;
}

const BREAKING_CHANGE_TYPES: BreakingChangeType[] = [
  {
    type: 'Field Removal',
    description: 'Removing a field from response',
    examples: ['Removing "email" from user response', 'Dropping deprecated fields'],
    severity: 'critical',
    mitigation: 'Deprecate first, remove after migration period',
  },
  {
    type: 'Type Change',
    description: 'Changing field data type',
    examples: ['String to number', 'Object to array', 'Nullable to required'],
    severity: 'critical',
    mitigation: 'Add new field, deprecate old, migrate consumers',
  },
  {
    type: 'Endpoint Removal',
    description: 'Removing an API endpoint',
    examples: ['DELETE /api/v1/users', 'Consolidating endpoints'],
    severity: 'critical',
    mitigation: 'Version API, maintain old version during migration',
  },
  {
    type: 'Required Field Addition',
    description: 'Making a new field required in request',
    examples: ['Adding required "phone" to registration'],
    severity: 'high',
    mitigation: 'Make optional first, then required after adoption',
  },
  {
    type: 'Behavior Change',
    description: 'Changing how an endpoint behaves',
    examples: ['Different sorting order', 'Changed validation rules'],
    severity: 'medium',
    mitigation: 'Document changes, provide feature flags',
  },
];

// ============================================
// 2. Breaking Change Detector
// ============================================

interface ContractDiff {
  field: string;
  changeType: string;
  oldValue: string;
  newValue: string;
  isBreaking: boolean;
}

class BreakingChangeDetector {
  detectChanges(
    oldContract: Record<string, unknown>,
    newContract: Record<string, unknown>,
    path: string = ''
  ): ContractDiff[] {
    const diffs: ContractDiff[] = [];

    // Check for removed fields
    Object.keys(oldContract).forEach(key => {
      const fullPath = path ? `${path}.${key}` : key;

      if (!(key in newContract)) {
        diffs.push({
          field: fullPath,
          changeType: 'removed',
          oldValue: typeof oldContract[key],
          newValue: 'undefined',
          isBreaking: true,
        });
      } else if (typeof oldContract[key] !== typeof newContract[key]) {
        diffs.push({
          field: fullPath,
          changeType: 'type_changed',
          oldValue: typeof oldContract[key],
          newValue: typeof newContract[key],
          isBreaking: true,
        });
      } else if (
        typeof oldContract[key] === 'object' &&
        oldContract[key] !== null
      ) {
        const nestedDiffs = this.detectChanges(
          oldContract[key] as Record<string, unknown>,
          newContract[key] as Record<string, unknown>,
          fullPath
        );
        diffs.push(...nestedDiffs);
      }
    });

    // Check for new required fields (simplified)
    Object.keys(newContract).forEach(key => {
      const fullPath = path ? `${path}.${key}` : key;
      if (!(key in oldContract)) {
        diffs.push({
          field: fullPath,
          changeType: 'added',
          oldValue: 'undefined',
          newValue: typeof newContract[key],
          isBreaking: false, // New fields are not breaking by default
        });
      }
    });

    return diffs;
  }

  generateReport(diffs: ContractDiff[]): string {
    const breaking = diffs.filter(d => d.isBreaking);
    const nonBreaking = diffs.filter(d => !d.isBreaking);

    let report = '# Contract Change Report\n\n';

    if (breaking.length > 0) {
      report += '## ⚠️ Breaking Changes\n\n';
      breaking.forEach(d => {
        report += `- **${d.field}**: ${d.changeType} (${d.oldValue} → ${d.newValue})\n`;
      });
      report += '\n';
    }

    if (nonBreaking.length > 0) {
      report += '## ✅ Non-Breaking Changes\n\n';
      nonBreaking.forEach(d => {
        report += `- **${d.field}**: ${d.changeType} (${d.oldValue} → ${d.newValue})\n`;
      });
    }

    return report;
  }
}

// ============================================
// 3. Deprecation Manager
// ============================================

interface DeprecationNotice {
  field: string;
  deprecatedAt: Date;
  removalDate: Date;
  replacement?: string;
  migrationGuide: string;
}

class DeprecationManager {
  private notices: DeprecationNotice[] = [];

  addNotice(notice: DeprecationNotice): void {
    this.notices.push(notice);
  }

  getActiveNotices(): DeprecationNotice[] {
    const now = new Date();
    return this.notices.filter(n => n.removalDate > now);
  }

  generateHeaders(): Record<string, string> {
    const active = this.getActiveNotices();
    if (active.length === 0) return {};

    return {
      'Deprecation': active.map(n => n.field).join(', '),
      'Sunset': active[0].removalDate.toISOString(),
      'Link': '</docs/migration>; rel="deprecation"',
    };
  }

  generateMigrationGuide(): string {
    let guide = '# Migration Guide\n\n';

    this.notices.forEach(notice => {
      guide += `## ${notice.field}\n\n`;
      guide += `**Deprecated:** ${notice.deprecatedAt.toDateString()}\n`;
      guide += `**Removal Date:** ${notice.removalDate.toDateString()}\n\n`;
      if (notice.replacement) {
        guide += `**Replacement:** ${notice.replacement}\n\n`;
      }
      guide += `### Migration Steps\n\n${notice.migrationGuide}\n\n`;
    });

    return guide;
  }
}

// ============================================
// 4. Safe Rollout Strategy
// ============================================

interface RolloutPhase {
  phase: number;
  name: string;
  duration: string;
  actions: string[];
  rollbackTriggers: string[];
}

const SAFE_ROLLOUT_STRATEGY: RolloutPhase[] = [
  {
    phase: 1,
    name: 'Announce',
    duration: '2 weeks before',
    actions: [
      'Send deprecation notice to consumers',
      'Update API documentation',
      'Add deprecation headers to responses',
      'Create migration guide',
    ],
    rollbackTriggers: [],
  },
  {
    phase: 2,
    name: 'Dual Support',
    duration: '4 weeks',
    actions: [
      'Support both old and new contract',
      'Log usage of deprecated fields',
      'Monitor consumer migration progress',
      'Provide support for migration issues',
    ],
    rollbackTriggers: ['High error rates', 'Consumer complaints'],
  },
  {
    phase: 3,
    name: 'Soft Removal',
    duration: '2 weeks',
    actions: [
      'Return warnings for deprecated usage',
      'Contact remaining consumers directly',
      'Prepare rollback plan',
    ],
    rollbackTriggers: ['Critical consumers not migrated'],
  },
  {
    phase: 4,
    name: 'Hard Removal',
    duration: 'Final',
    actions: [
      'Remove deprecated fields/endpoints',
      'Monitor for errors',
      'Keep rollback ready for 1 week',
    ],
    rollbackTriggers: ['Production incidents', 'SLA violations'],
  },
];

// ============================================
// 5. Example Usage
// ============================================

function exampleBreakingChanges(): void {
  console.log('='.repeat(60));
  console.log('⚠️ BREAKING CHANGES DETECTION');
  console.log('='.repeat(60));

  // 1. Breaking change types
  console.log('\n1️⃣ Breaking Change Types:\n');
  BREAKING_CHANGE_TYPES.forEach(t => {
    console.log(`   ${t.type} [${t.severity}]: ${t.description}`);
  });

  // 2. Detect changes
  console.log('\n2️⃣ Change Detection:\n');
  const detector = new BreakingChangeDetector();
  const oldContract = { id: 1, name: 'John', email: 'john@example.com' };
  const newContract = { id: '1', name: 'John', phone: '555-1234' };

  const diffs = detector.detectChanges(oldContract, newContract);
  const breaking = diffs.filter(d => d.isBreaking);
  console.log(`   Found ${breaking.length} breaking changes:`);
  breaking.forEach(d => console.log(`   - ${d.field}: ${d.changeType}`));

  // 3. Deprecation notice
  console.log('\n3️⃣ Deprecation Management:\n');
  const deprecation = new DeprecationManager();
  deprecation.addNotice({
    field: 'email',
    deprecatedAt: new Date(),
    removalDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    replacement: 'contact.email',
    migrationGuide: '1. Update to use contact.email\n2. Test your integration',
  });
  const headers = deprecation.generateHeaders();
  console.log(`   Deprecation header: ${headers['Deprecation']}`);

  // 4. Rollout strategy
  console.log('\n4️⃣ Safe Rollout Strategy:\n');
  SAFE_ROLLOUT_STRATEGY.forEach(phase => {
    console.log(`   Phase ${phase.phase}: ${phase.name} (${phase.duration})`);
  });
}

// Run example
exampleBreakingChanges();

/**
 * EXERCISE:
 * 1. Detect breaking changes between contracts
 * 2. Create deprecation notices
 * 3. Plan a safe rollout
 * 4. Implement rollback procedures
 * 5. Monitor migration progress
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How long should deprecation periods be?
 * A1: Minimum 30 days for minor changes, 90 days
 *     for major changes. Adjust based on consumer
 *     count and change complexity.
 *
 * Q2: What if a consumer can't migrate in time?
 * A2: Extend the deadline if possible, provide
 *     dedicated support, or consider maintaining
 *     a legacy endpoint temporarily.
 */

/**
 * LEARNING:
 * - Detect breaking changes early
 * - Communicate changes clearly
 * - Use deprecation periods
 * - Have rollback plans ready
 *
 * ONE LINER:
 * "Breaking changes are inevitable; breaking production is not."
 */

export { BreakingChangeDetector, DeprecationManager, BREAKING_CHANGE_TYPES, SAFE_ROLLOUT_STRATEGY };
