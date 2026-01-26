/**
 * Lab 1130: WCAG Compliance Testing
 *
 * CONCEPT:
 * WCAG (Web Content Accessibility Guidelines) is the international
 * standard for web accessibility. Learn the four principles (POUR),
 * conformance levels, and how to test for compliance.
 *
 * BULLET POINTS:
 * - POUR principles
 * - Conformance levels
 * - Success criteria
 * - Testing methodology
 * - Compliance reporting
 *
 * EXAMPLES:
 * - WCAG checklist
 * - Compliance tester
 * - Report generator
 */

// ============================================
// 1. WCAG Principles (POUR)
// ============================================

interface WCAGPrinciple {
  name: string;
  description: string;
  guidelines: string[];
}

const WCAG_PRINCIPLES: WCAGPrinciple[] = [
  {
    name: 'Perceivable',
    description: 'Information must be presentable in ways users can perceive',
    guidelines: [
      '1.1 Text Alternatives',
      '1.2 Time-based Media',
      '1.3 Adaptable',
      '1.4 Distinguishable',
    ],
  },
  {
    name: 'Operable',
    description: 'UI components must be operable by all users',
    guidelines: [
      '2.1 Keyboard Accessible',
      '2.2 Enough Time',
      '2.3 Seizures and Physical Reactions',
      '2.4 Navigable',
      '2.5 Input Modalities',
    ],
  },
  {
    name: 'Understandable',
    description: 'Information and UI operation must be understandable',
    guidelines: [
      '3.1 Readable',
      '3.2 Predictable',
      '3.3 Input Assistance',
    ],
  },
  {
    name: 'Robust',
    description: 'Content must be robust enough for assistive technologies',
    guidelines: [
      '4.1 Compatible',
    ],
  },
];

// ============================================
// 2. WCAG Success Criteria
// ============================================

interface SuccessCriterion {
  id: string;
  name: string;
  level: 'A' | 'AA' | 'AAA';
  description: string;
  testable: boolean;
}

const KEY_SUCCESS_CRITERIA: SuccessCriterion[] = [
  // Level A
  { id: '1.1.1', name: 'Non-text Content', level: 'A', description: 'All non-text content has text alternative', testable: true },
  { id: '1.3.1', name: 'Info and Relationships', level: 'A', description: 'Information structure is programmatically determinable', testable: true },
  { id: '2.1.1', name: 'Keyboard', level: 'A', description: 'All functionality available via keyboard', testable: true },
  { id: '2.4.1', name: 'Bypass Blocks', level: 'A', description: 'Mechanism to bypass repeated content', testable: true },
  { id: '4.1.1', name: 'Parsing', level: 'A', description: 'No duplicate IDs, proper nesting', testable: true },
  { id: '4.1.2', name: 'Name, Role, Value', level: 'A', description: 'UI components have accessible name and role', testable: true },

  // Level AA
  { id: '1.4.3', name: 'Contrast (Minimum)', level: 'AA', description: 'Text has 4.5:1 contrast ratio', testable: true },
  { id: '1.4.4', name: 'Resize Text', level: 'AA', description: 'Text can be resized to 200%', testable: true },
  { id: '2.4.6', name: 'Headings and Labels', level: 'AA', description: 'Headings and labels describe topic or purpose', testable: true },
  { id: '2.4.7', name: 'Focus Visible', level: 'AA', description: 'Keyboard focus indicator is visible', testable: true },

  // Level AAA
  { id: '1.4.6', name: 'Contrast (Enhanced)', level: 'AAA', description: 'Text has 7:1 contrast ratio', testable: true },
  { id: '2.4.9', name: 'Link Purpose (Link Only)', level: 'AAA', description: 'Link purpose from link text alone', testable: true },
];

// ============================================
// 3. WCAG Compliance Checker
// ============================================

interface ComplianceResult {
  criterion: string;
  level: 'A' | 'AA' | 'AAA';
  status: 'pass' | 'fail' | 'manual';
  details?: string;
}

interface ComplianceReport {
  url: string;
  timestamp: string;
  targetLevel: 'A' | 'AA' | 'AAA';
  results: ComplianceResult[];
  summary: {
    total: number;
    passed: number;
    failed: number;
    manual: number;
  };
}

class WCAGComplianceChecker {
  private targetLevel: 'A' | 'AA' | 'AAA';

  constructor(targetLevel: 'A' | 'AA' | 'AAA' = 'AA') {
    this.targetLevel = targetLevel;
  }

  // Get applicable criteria for target level
  getApplicableCriteria(): SuccessCriterion[] {
    const levels: ('A' | 'AA' | 'AAA')[] = ['A'];
    if (this.targetLevel === 'AA' || this.targetLevel === 'AAA') levels.push('AA');
    if (this.targetLevel === 'AAA') levels.push('AAA');

    return KEY_SUCCESS_CRITERIA.filter(sc => levels.includes(sc.level));
  }

  // Generate compliance report
  generateReport(url: string, results: ComplianceResult[]): ComplianceReport {
    return {
      url,
      timestamp: new Date().toISOString(),
      targetLevel: this.targetLevel,
      results,
      summary: {
        total: results.length,
        passed: results.filter(r => r.status === 'pass').length,
        failed: results.filter(r => r.status === 'fail').length,
        manual: results.filter(r => r.status === 'manual').length,
      },
    };
  }

  // Check if compliant
  isCompliant(report: ComplianceReport): boolean {
    return report.summary.failed === 0;
  }

  // Format report as text
  formatReport(report: ComplianceReport): string {
    const lines: string[] = [];
    lines.push('# WCAG Compliance Report\n');
    lines.push(`**URL:** ${report.url}`);
    lines.push(`**Target Level:** WCAG 2.1 ${report.targetLevel}`);
    lines.push(`**Date:** ${report.timestamp}\n`);

    lines.push('## Summary\n');
    lines.push(`- Total Criteria: ${report.summary.total}`);
    lines.push(`- Passed: ${report.summary.passed} ✅`);
    lines.push(`- Failed: ${report.summary.failed} ❌`);
    lines.push(`- Manual Review: ${report.summary.manual} 🔍\n`);

    if (report.summary.failed > 0) {
      lines.push('## Failed Criteria\n');
      report.results
        .filter(r => r.status === 'fail')
        .forEach(r => {
          lines.push(`- **${r.criterion}** (${r.level}): ${r.details || 'Failed'}`);
        });
    }

    return lines.join('\n');
  }
}

// ============================================
// 4. WCAG Testing Checklist
// ============================================

interface ChecklistItem {
  criterion: string;
  test: string;
  automated: boolean;
}

const WCAG_CHECKLIST: ChecklistItem[] = [
  { criterion: '1.1.1', test: 'All images have alt text', automated: true },
  { criterion: '1.3.1', test: 'Headings are properly nested', automated: true },
  { criterion: '1.4.3', test: 'Text contrast is 4.5:1 or higher', automated: true },
  { criterion: '2.1.1', test: 'All functionality works with keyboard', automated: false },
  { criterion: '2.4.1', test: 'Skip link is present', automated: true },
  { criterion: '2.4.7', test: 'Focus indicator is visible', automated: false },
  { criterion: '4.1.1', test: 'No duplicate IDs', automated: true },
  { criterion: '4.1.2', test: 'All controls have accessible names', automated: true },
];

// ============================================
// 5. Example Usage
// ============================================

function exampleWCAGCompliance(): void {
  console.log('='.repeat(60));
  console.log('📋 WCAG COMPLIANCE TESTING');
  console.log('='.repeat(60));

  // 1. POUR principles
  console.log('\n1️⃣ WCAG Principles (POUR):\n');
  WCAG_PRINCIPLES.forEach(p => {
    console.log(`   ${p.name}: ${p.description}`);
  });

  // 2. Conformance levels
  console.log('\n2️⃣ Conformance Levels:\n');
  console.log('   A   - Minimum (must meet)');
  console.log('   AA  - Standard (recommended target)');
  console.log('   AAA - Enhanced (aspirational)');

  // 3. Key criteria
  console.log('\n3️⃣ Key Success Criteria:\n');
  KEY_SUCCESS_CRITERIA.slice(0, 6).forEach(sc => {
    console.log(`   ${sc.id} ${sc.name} (${sc.level})`);
  });

  // 4. Checker usage
  console.log('\n4️⃣ Compliance Checker:\n');
  const checker = new WCAGComplianceChecker('AA');
  const criteria = checker.getApplicableCriteria();
  console.log(`   Target: WCAG 2.1 AA`);
  console.log(`   Applicable criteria: ${criteria.length}`);

  // 5. Automated vs manual
  console.log('\n5️⃣ Testing Coverage:\n');
  const automated = WCAG_CHECKLIST.filter(c => c.automated).length;
  const manual = WCAG_CHECKLIST.filter(c => !c.automated).length;
  console.log(`   Automated: ${automated} tests`);
  console.log(`   Manual: ${manual} tests`);
  console.log('   Note: ~57% of issues can be found automatically');
}

// Run example
exampleWCAGCompliance();

/**
 * EXERCISE:
 * 1. Identify your target WCAG level
 * 2. Run automated tests
 * 3. Perform manual testing
 * 4. Generate compliance report
 * 5. Create remediation plan
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What WCAG level should I target?
 * A1: Target WCAG 2.1 AA. It's the legal
 *     requirement in many countries and
 *     balances coverage with practicality.
 *
 * Q2: Can I achieve 100% automated testing?
 * A2: No. Automated tools catch ~57% of issues.
 *     Manual testing is required for things
 *     like meaningful alt text and logical
 *     reading order.
 */

/**
 * LEARNING:
 * - Target WCAG 2.1 AA
 * - Follow POUR principles
 * - Combine automated + manual testing
 * - Document compliance status
 *
 * ONE LINER:
 * "WCAG compliance is a journey, not a destination - test continuously."
 */

export { WCAGComplianceChecker, WCAG_PRINCIPLES, KEY_SUCCESS_CRITERIA };
