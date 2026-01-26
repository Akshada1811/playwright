/**
 * Lab 1093: Contract Versioning Strategies
 *
 * CONCEPT:
 * API contracts evolve over time. Proper versioning ensures consumers
 * can adapt to changes without breaking. Learn semantic versioning,
 * backward compatibility, and version negotiation in contract testing.
 *
 * BULLET POINTS:
 * - Semantic versioning for contracts
 * - Backward compatibility rules
 * - Version negotiation
 * - Migration strategies
 * - Pact versioning features
 *
 * EXAMPLES:
 * - Version comparison
 * - Compatibility checking
 * - Migration planning
 */

// ============================================
// 1. Semantic Versioning
// ============================================

interface SemanticVersion {
  major: number;
  minor: number;
  patch: number;
}

const VERSION_RULES = {
  major: {
    description: 'Breaking changes',
    examples: [
      'Removing a field',
      'Changing field type',
      'Renaming endpoints',
      'Changing required fields',
    ],
    action: 'Consumers MUST update',
  },
  minor: {
    description: 'Backward-compatible additions',
    examples: [
      'Adding optional fields',
      'Adding new endpoints',
      'Adding new enum values',
    ],
    action: 'Consumers MAY update',
  },
  patch: {
    description: 'Backward-compatible fixes',
    examples: [
      'Bug fixes',
      'Documentation updates',
      'Performance improvements',
    ],
    action: 'Consumers SHOULD update',
  },
};

class ContractVersionManager {
  parseVersion(version: string): SemanticVersion {
    const [major, minor, patch] = version.split('.').map(Number);
    return { major, minor, patch };
  }

  compareVersions(v1: string, v2: string): number {
    const ver1 = this.parseVersion(v1);
    const ver2 = this.parseVersion(v2);

    if (ver1.major !== ver2.major) return ver1.major - ver2.major;
    if (ver1.minor !== ver2.minor) return ver1.minor - ver2.minor;
    return ver1.patch - ver2.patch;
  }

  isCompatible(providerVersion: string, consumerVersion: string): boolean {
    const provider = this.parseVersion(providerVersion);
    const consumer = this.parseVersion(consumerVersion);

    // Same major version = compatible
    return provider.major === consumer.major;
  }

  suggestUpgrade(current: string, available: string[]): string | null {
    const compatible = available.filter(v => this.isCompatible(v, current));
    if (compatible.length === 0) return null;

    return compatible.sort((a, b) => this.compareVersions(b, a))[0];
  }
}

// ============================================
// 2. Backward Compatibility Checker
// ============================================

interface ContractField {
  name: string;
  type: string;
  required: boolean;
}

interface ContractSchema {
  version: string;
  endpoint: string;
  fields: ContractField[];
}

class CompatibilityChecker {
  checkBackwardCompatibility(
    oldContract: ContractSchema,
    newContract: ContractSchema
  ): { compatible: boolean; issues: string[] } {
    const issues: string[] = [];

    // Check for removed required fields
    oldContract.fields.forEach(oldField => {
      const newField = newContract.fields.find(f => f.name === oldField.name);

      if (!newField && oldField.required) {
        issues.push(`Breaking: Required field '${oldField.name}' was removed`);
      }

      if (newField && newField.type !== oldField.type) {
        issues.push(`Breaking: Field '${oldField.name}' type changed from ${oldField.type} to ${newField.type}`);
      }

      if (newField && newField.required && !oldField.required) {
        issues.push(`Breaking: Field '${oldField.name}' became required`);
      }
    });

    return {
      compatible: issues.length === 0,
      issues,
    };
  }

  suggestVersionBump(
    oldContract: ContractSchema,
    newContract: ContractSchema
  ): 'major' | 'minor' | 'patch' {
    const { compatible, issues } = this.checkBackwardCompatibility(oldContract, newContract);

    if (!compatible) return 'major';

    // Check for new fields
    const newFields = newContract.fields.filter(
      nf => !oldContract.fields.find(of => of.name === nf.name)
    );

    if (newFields.length > 0) return 'minor';

    return 'patch';
  }
}

// ============================================
// 3. Version Negotiation
// ============================================

interface VersionNegotiationResult {
  agreed: boolean;
  version: string | null;
  reason: string;
}

class VersionNegotiator {
  negotiate(
    consumerSupported: string[],
    providerSupported: string[]
  ): VersionNegotiationResult {
    // Find common versions
    const common = consumerSupported.filter(v => providerSupported.includes(v));

    if (common.length === 0) {
      return {
        agreed: false,
        version: null,
        reason: 'No common version found',
      };
    }

    // Pick highest common version
    const manager = new ContractVersionManager();
    const highest = common.sort((a, b) => manager.compareVersions(b, a))[0];

    return {
      agreed: true,
      version: highest,
      reason: `Agreed on version ${highest}`,
    };
  }
}

// ============================================
// 4. Migration Planner
// ============================================

interface MigrationStep {
  fromVersion: string;
  toVersion: string;
  changes: string[];
  effort: 'low' | 'medium' | 'high';
}

class MigrationPlanner {
  planMigration(
    currentVersion: string,
    targetVersion: string,
    availableVersions: string[]
  ): MigrationStep[] {
    const manager = new ContractVersionManager();
    const steps: MigrationStep[] = [];

    // Sort versions
    const sorted = availableVersions
      .filter(v => manager.compareVersions(v, currentVersion) > 0)
      .filter(v => manager.compareVersions(v, targetVersion) <= 0)
      .sort((a, b) => manager.compareVersions(a, b));

    let from = currentVersion;
    sorted.forEach(to => {
      const fromVer = manager.parseVersion(from);
      const toVer = manager.parseVersion(to);

      steps.push({
        fromVersion: from,
        toVersion: to,
        changes: this.getChanges(fromVer, toVer),
        effort: fromVer.major !== toVer.major ? 'high' : 'low',
      });

      from = to;
    });

    return steps;
  }

  private getChanges(from: SemanticVersion, to: SemanticVersion): string[] {
    const changes: string[] = [];
    if (from.major !== to.major) changes.push('Major version upgrade - review breaking changes');
    if (from.minor !== to.minor) changes.push('New features available');
    if (from.patch !== to.patch) changes.push('Bug fixes included');
    return changes;
  }
}

// ============================================
// 5. Example Usage
// ============================================

function exampleVersioning(): void {
  console.log('='.repeat(60));
  console.log('📦 CONTRACT VERSIONING');
  console.log('='.repeat(60));

  // 1. Version rules
  console.log('\n1️⃣ Semantic Versioning Rules:\n');
  Object.entries(VERSION_RULES).forEach(([type, rule]) => {
    console.log(`   ${type.toUpperCase()}: ${rule.description}`);
  });

  // 2. Version comparison
  console.log('\n2️⃣ Version Comparison:\n');
  const manager = new ContractVersionManager();
  console.log(`   1.2.3 vs 1.2.4: ${manager.compareVersions('1.2.3', '1.2.4')}`);
  console.log(`   2.0.0 vs 1.9.9: ${manager.compareVersions('2.0.0', '1.9.9')}`);
  console.log(`   1.2.3 compatible with 1.5.0: ${manager.isCompatible('1.5.0', '1.2.3')}`);

  // 3. Compatibility check
  console.log('\n3️⃣ Compatibility Check:\n');
  const checker = new CompatibilityChecker();
  const oldContract: ContractSchema = {
    version: '1.0.0',
    endpoint: '/users',
    fields: [
      { name: 'id', type: 'number', required: true },
      { name: 'name', type: 'string', required: true },
    ],
  };
  const newContract: ContractSchema = {
    version: '1.1.0',
    endpoint: '/users',
    fields: [
      { name: 'id', type: 'number', required: true },
      { name: 'name', type: 'string', required: true },
      { name: 'email', type: 'string', required: false },
    ],
  };
  const result = checker.checkBackwardCompatibility(oldContract, newContract);
  console.log(`   Compatible: ${result.compatible}`);
  console.log(`   Suggested bump: ${checker.suggestVersionBump(oldContract, newContract)}`);

  // 4. Version negotiation
  console.log('\n4️⃣ Version Negotiation:\n');
  const negotiator = new VersionNegotiator();
  const negotiation = negotiator.negotiate(
    ['1.0.0', '1.1.0', '2.0.0'],
    ['1.1.0', '1.2.0', '2.0.0']
  );
  console.log(`   ${negotiation.reason}`);
}

// Run example
exampleVersioning();

/**
 * EXERCISE:
 * 1. Implement version comparison
 * 2. Check backward compatibility
 * 3. Plan a migration path
 * 4. Negotiate versions between services
 * 5. Handle version conflicts
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: When should I bump the major version?
 * A1: When making breaking changes like removing
 *     fields, changing types, or renaming endpoints.
 *     Consumers must update their code.
 *
 * Q2: How do I maintain multiple versions?
 * A2: Use URL versioning (/v1/, /v2/) or header
 *     versioning. Support N-1 versions minimum.
 *     Deprecate with clear timelines.
 */

/**
 * LEARNING:
 * - Use semantic versioning consistently
 * - Check compatibility before deploying
 * - Plan migrations carefully
 * - Communicate version changes clearly
 *
 * ONE LINER:
 * "Good versioning prevents midnight production incidents."
 */

export { ContractVersionManager, CompatibilityChecker, VersionNegotiator, MigrationPlanner };
