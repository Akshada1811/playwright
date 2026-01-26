/**
 * Lab 1325: AI-Powered Test Coverage Planning
 *
 * CONCEPT:
 * Coverage planning uses AI to map tests to requirements,
 * identify coverage gaps, and optimize test distribution
 * across features and risk areas.
 *
 * BULLET POINTS:
 * - Requirements traceability matrix
 * - Coverage gap analysis
 * - Test distribution optimization
 * - Risk-based coverage
 * - Coverage metrics and reporting
 *
 * EXAMPLES:
 * - Map tests to user stories
 * - Identify untested features
 * - Optimize test portfolio
 */

// ============================================
// 1. Coverage Types
// ============================================

interface CoveragePlan {
  id: string;
  projectName: string;
  createdAt: Date;
  requirements: RequirementCoverage[];
  features: FeatureCoverage[];
  riskAreas: RiskCoverage[];
  metrics: CoverageMetrics;
  gaps: CoverageGap[];
  recommendations: CoverageRecommendation[];
}

interface RequirementCoverage {
  requirementId: string;
  requirementTitle: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  tests: TestMapping[];
  coverageScore: number; // 0-100
  status: 'covered' | 'partial' | 'uncovered';
}

interface TestMapping {
  testId: string;
  testName: string;
  testType: 'unit' | 'integration' | 'api' | 'e2e' | 'manual';
  coverageContribution: number; // 0-100
}

interface FeatureCoverage {
  featureId: string;
  featureName: string;
  requirements: string[];
  totalTests: number;
  automatedTests: number;
  coverageScore: number;
  lastTested: Date | null;
}

interface RiskCoverage {
  riskArea: string;
  riskLevel: 'high' | 'medium' | 'low';
  requiredCoverage: number;
  actualCoverage: number;
  gap: number;
  tests: string[];
}

interface CoverageMetrics {
  overallCoverage: number;
  requirementCoverage: number;
  featureCoverage: number;
  riskCoverage: number;
  automationRatio: number;
  testDistribution: TestDistribution;
}

interface TestDistribution {
  unit: number;
  integration: number;
  api: number;
  e2e: number;
  manual: number;
}

interface CoverageGap {
  type: 'requirement' | 'feature' | 'risk';
  id: string;
  name: string;
  currentCoverage: number;
  targetCoverage: number;
  gap: number;
  severity: 'critical' | 'high' | 'medium' | 'low';
  suggestedTests: string[];
}

interface CoverageRecommendation {
  priority: number;
  action: string;
  impact: string;
  effort: 'low' | 'medium' | 'high';
  details: string;
}

// ============================================
// 2. Traceability Matrix
// ============================================

class TraceabilityMatrix {
  private requirements: Map<string, RequirementEntry> = new Map();
  private tests: Map<string, TestEntry> = new Map();
  private mappings: Map<string, Set<string>> = new Map(); // reqId -> testIds

  addRequirement(id: string, title: string, priority: string): void {
    this.requirements.set(id, { id, title, priority });
    if (!this.mappings.has(id)) {
      this.mappings.set(id, new Set());
    }
  }

  addTest(id: string, name: string, type: string): void {
    this.tests.set(id, { id, name, type });
  }

  linkTestToRequirement(testId: string, requirementId: string): void {
    const mappings = this.mappings.get(requirementId);
    if (mappings) {
      mappings.add(testId);
    }
  }

  getRequirementCoverage(requirementId: string): RequirementCoverage | null {
    const req = this.requirements.get(requirementId);
    if (!req) return null;

    const testIds = this.mappings.get(requirementId) || new Set();
    const tests: TestMapping[] = [];

    for (const testId of testIds) {
      const test = this.tests.get(testId);
      if (test) {
        tests.push({
          testId: test.id,
          testName: test.name,
          testType: test.type as any,
          coverageContribution: this.calculateContribution(test.type, testIds.size),
        });
      }
    }

    const coverageScore = this.calculateCoverageScore(tests);

    return {
      requirementId: req.id,
      requirementTitle: req.title,
      priority: req.priority as any,
      tests,
      coverageScore,
      status: coverageScore >= 80 ? 'covered' : coverageScore >= 40 ? 'partial' : 'uncovered',
    };
  }

  getUncoveredRequirements(): string[] {
    const uncovered: string[] = [];

    for (const [reqId, testIds] of this.mappings) {
      if (testIds.size === 0) {
        uncovered.push(reqId);
      }
    }

    return uncovered;
  }

  private calculateContribution(testType: string, totalTests: number): number {
    const weights: Record<string, number> = {
      e2e: 40,
      integration: 30,
      api: 25,
      unit: 20,
      manual: 15,
    };

    const weight = weights[testType] || 20;
    return Math.min(100, weight + (100 - weight) / totalTests);
  }

  private calculateCoverageScore(tests: TestMapping[]): number {
    if (tests.length === 0) return 0;

    // Check for test type diversity
    const types = new Set(tests.map(t => t.testType));
    const diversityBonus = Math.min(20, types.size * 5);

    // Base score from contributions
    const baseScore = Math.min(80, tests.reduce((sum, t) => sum + t.coverageContribution, 0) / tests.length);

    return Math.min(100, baseScore + diversityBonus);
  }
}

interface RequirementEntry {
  id: string;
  title: string;
  priority: string;
}

interface TestEntry {
  id: string;
  name: string;
  type: string;
}

// ============================================
// 3. Coverage Analyzer
// ============================================

class CoverageAnalyzer {
  analyzeGaps(plan: CoveragePlan): CoverageGap[] {
    const gaps: CoverageGap[] = [];

    // Requirement gaps
    for (const req of plan.requirements) {
      const target = this.getTargetCoverage(req.priority);
      if (req.coverageScore < target) {
        gaps.push({
          type: 'requirement',
          id: req.requirementId,
          name: req.requirementTitle,
          currentCoverage: req.coverageScore,
          targetCoverage: target,
          gap: target - req.coverageScore,
          severity: this.gapSeverity(req.priority, target - req.coverageScore),
          suggestedTests: this.suggestTests(req),
        });
      }
    }

    // Feature gaps
    for (const feature of plan.features) {
      if (feature.coverageScore < 70) {
        gaps.push({
          type: 'feature',
          id: feature.featureId,
          name: feature.featureName,
          currentCoverage: feature.coverageScore,
          targetCoverage: 70,
          gap: 70 - feature.coverageScore,
          severity: feature.coverageScore < 30 ? 'high' : 'medium',
          suggestedTests: [`Add E2E tests for ${feature.featureName}`],
        });
      }
    }

    // Risk area gaps
    for (const risk of plan.riskAreas) {
      if (risk.actualCoverage < risk.requiredCoverage) {
        gaps.push({
          type: 'risk',
          id: risk.riskArea,
          name: risk.riskArea,
          currentCoverage: risk.actualCoverage,
          targetCoverage: risk.requiredCoverage,
          gap: risk.requiredCoverage - risk.actualCoverage,
          severity: risk.riskLevel === 'high' ? 'critical' : risk.riskLevel,
          suggestedTests: [`Add tests for ${risk.riskArea} risk area`],
        });
      }
    }

    return gaps.sort((a, b) => {
      const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
      return severityOrder[a.severity] - severityOrder[b.severity];
    });
  }

  generateRecommendations(plan: CoveragePlan, gaps: CoverageGap[]): CoverageRecommendation[] {
    const recommendations: CoverageRecommendation[] = [];
    let priority = 1;

    // Critical gaps first
    const criticalGaps = gaps.filter(g => g.severity === 'critical');
    if (criticalGaps.length > 0) {
      recommendations.push({
        priority: priority++,
        action: 'Address critical coverage gaps immediately',
        impact: `${criticalGaps.length} critical areas at risk`,
        effort: 'high',
        details: criticalGaps.map(g => g.name).join(', '),
      });
    }

    // Automation ratio
    if (plan.metrics.automationRatio < 70) {
      recommendations.push({
        priority: priority++,
        action: 'Increase test automation',
        impact: 'Faster feedback, more reliable testing',
        effort: 'medium',
        details: `Current automation: ${plan.metrics.automationRatio}%, target: 70%`,
      });
    }

    // Test distribution
    const dist = plan.metrics.testDistribution;
    if (dist.unit < 60) {
      recommendations.push({
        priority: priority++,
        action: 'Add more unit tests',
        impact: 'Better code coverage, faster feedback',
        effort: 'low',
        details: `Current unit tests: ${dist.unit}%, target: 60%`,
      });
    }

    if (dist.e2e > 30) {
      recommendations.push({
        priority: priority++,
        action: 'Reduce E2E test dependency',
        impact: 'Faster test execution, less flakiness',
        effort: 'medium',
        details: `Current E2E: ${dist.e2e}%, target: <30%`,
      });
    }

    return recommendations;
  }

  private getTargetCoverage(priority: string): number {
    const targets: Record<string, number> = {
      critical: 95,
      high: 85,
      medium: 70,
      low: 50,
    };
    return targets[priority] || 70;
  }

  private gapSeverity(priority: string, gap: number): 'critical' | 'high' | 'medium' | 'low' {
    if (priority === 'critical' && gap > 20) return 'critical';
    if (priority === 'high' && gap > 30) return 'high';
    if (gap > 40) return 'high';
    if (gap > 20) return 'medium';
    return 'low';
  }

  private suggestTests(req: RequirementCoverage): string[] {
    const suggestions: string[] = [];
    const hasTypes = new Set(req.tests.map(t => t.testType));

    if (!hasTypes.has('unit')) {
      suggestions.push(`Add unit tests for ${req.requirementTitle}`);
    }
    if (!hasTypes.has('integration') && !hasTypes.has('api')) {
      suggestions.push(`Add integration/API tests for ${req.requirementTitle}`);
    }
    if (req.priority === 'critical' && !hasTypes.has('e2e')) {
      suggestions.push(`Add E2E tests for critical requirement: ${req.requirementTitle}`);
    }

    return suggestions;
  }
}

// ============================================
// 4. Coverage Planner
// ============================================

class CoveragePlanner {
  private matrix: TraceabilityMatrix;
  private analyzer: CoverageAnalyzer;

  constructor() {
    this.matrix = new TraceabilityMatrix();
    this.analyzer = new CoverageAnalyzer();
  }

  createPlan(
    projectName: string,
    requirements: { id: string; title: string; priority: string }[],
    tests: { id: string; name: string; type: string; requirementIds: string[] }[]
  ): CoveragePlan {
    // Build traceability matrix
    for (const req of requirements) {
      this.matrix.addRequirement(req.id, req.title, req.priority);
    }

    for (const test of tests) {
      this.matrix.addTest(test.id, test.name, test.type);
      for (const reqId of test.requirementIds) {
        this.matrix.linkTestToRequirement(test.id, reqId);
      }
    }

    // Calculate requirement coverage
    const reqCoverage: RequirementCoverage[] = [];
    for (const req of requirements) {
      const coverage = this.matrix.getRequirementCoverage(req.id);
      if (coverage) {
        reqCoverage.push(coverage);
      }
    }

    // Calculate feature coverage (group by prefix)
    const features = this.calculateFeatureCoverage(reqCoverage);

    // Calculate risk coverage
    const riskAreas = this.calculateRiskCoverage(reqCoverage);

    // Calculate metrics
    const metrics = this.calculateMetrics(reqCoverage, tests);

    // Create plan
    const plan: CoveragePlan = {
      id: `COV-${Date.now()}`,
      projectName,
      createdAt: new Date(),
      requirements: reqCoverage,
      features,
      riskAreas,
      metrics,
      gaps: [],
      recommendations: [],
    };

    // Analyze gaps and generate recommendations
    plan.gaps = this.analyzer.analyzeGaps(plan);
    plan.recommendations = this.analyzer.generateRecommendations(plan, plan.gaps);

    return plan;
  }

  private calculateFeatureCoverage(requirements: RequirementCoverage[]): FeatureCoverage[] {
    // Group requirements by feature (using first word of title)
    const featureMap = new Map<string, RequirementCoverage[]>();

    for (const req of requirements) {
      const feature = req.requirementTitle.split(' ')[0];
      const existing = featureMap.get(feature) || [];
      existing.push(req);
      featureMap.set(feature, existing);
    }

    const features: FeatureCoverage[] = [];

    for (const [featureName, reqs] of featureMap) {
      const totalTests = reqs.reduce((sum, r) => sum + r.tests.length, 0);
      const automatedTests = reqs.reduce(
        (sum, r) => sum + r.tests.filter(t => t.testType !== 'manual').length,
        0
      );
      const avgCoverage = reqs.reduce((sum, r) => sum + r.coverageScore, 0) / reqs.length;

      features.push({
        featureId: `FEAT-${featureName}`,
        featureName,
        requirements: reqs.map(r => r.requirementId),
        totalTests,
        automatedTests,
        coverageScore: avgCoverage,
        lastTested: null,
      });
    }

    return features;
  }

  private calculateRiskCoverage(requirements: RequirementCoverage[]): RiskCoverage[] {
    const riskAreas: RiskCoverage[] = [];

    // High priority requirements are high risk
    const highPriority = requirements.filter(r => r.priority === 'critical' || r.priority === 'high');
    const highPriorityCoverage = highPriority.length > 0
      ? highPriority.reduce((sum, r) => sum + r.coverageScore, 0) / highPriority.length
      : 100;

    riskAreas.push({
      riskArea: 'Critical Features',
      riskLevel: 'high',
      requiredCoverage: 90,
      actualCoverage: highPriorityCoverage,
      gap: Math.max(0, 90 - highPriorityCoverage),
      tests: highPriority.flatMap(r => r.tests.map(t => t.testId)),
    });

    // Security-related (if any contain "security", "auth", "login")
    const securityReqs = requirements.filter(r =>
      r.requirementTitle.toLowerCase().match(/security|auth|login|password/)
    );
    if (securityReqs.length > 0) {
      const securityCoverage = securityReqs.reduce((sum, r) => sum + r.coverageScore, 0) / securityReqs.length;
      riskAreas.push({
        riskArea: 'Security',
        riskLevel: 'high',
        requiredCoverage: 95,
        actualCoverage: securityCoverage,
        gap: Math.max(0, 95 - securityCoverage),
        tests: securityReqs.flatMap(r => r.tests.map(t => t.testId)),
      });
    }

    return riskAreas;
  }

  private calculateMetrics(requirements: RequirementCoverage[], tests: any[]): CoverageMetrics {
    const overallCoverage = requirements.length > 0
      ? requirements.reduce((sum, r) => sum + r.coverageScore, 0) / requirements.length
      : 0;

    const coveredReqs = requirements.filter(r => r.status === 'covered').length;
    const requirementCoverage = (coveredReqs / requirements.length) * 100;

    const automatedTests = tests.filter(t => t.type !== 'manual').length;
    const automationRatio = tests.length > 0 ? (automatedTests / tests.length) * 100 : 0;

    const distribution: TestDistribution = {
      unit: 0,
      integration: 0,
      api: 0,
      e2e: 0,
      manual: 0,
    };

    for (const test of tests) {
      if (test.type in distribution) {
        distribution[test.type as keyof TestDistribution]++;
      }
    }

    // Convert to percentages
    const total = tests.length || 1;
    for (const key of Object.keys(distribution) as (keyof TestDistribution)[]) {
      distribution[key] = (distribution[key] / total) * 100;
    }

    return {
      overallCoverage,
      requirementCoverage,
      featureCoverage: overallCoverage, // Simplified
      riskCoverage: overallCoverage, // Simplified
      automationRatio,
      testDistribution: distribution,
    };
  }
}

// ============================================
// 5. Example Usage
// ============================================

async function exampleCoveragePlanning() {
  console.log('='.repeat(50));
  console.log('📊 AI COVERAGE PLANNING');
  console.log('='.repeat(50));

  const planner = new CoveragePlanner();

  const plan = planner.createPlan(
    'E-Commerce Platform',
    [
      { id: 'REQ-001', title: 'User Login', priority: 'critical' },
      { id: 'REQ-002', title: 'User Registration', priority: 'high' },
      { id: 'REQ-003', title: 'Product Search', priority: 'high' },
      { id: 'REQ-004', title: 'Add to Cart', priority: 'critical' },
      { id: 'REQ-005', title: 'Checkout', priority: 'critical' },
      { id: 'REQ-006', title: 'Order History', priority: 'medium' },
    ],
    [
      { id: 'T-001', name: 'Login unit test', type: 'unit', requirementIds: ['REQ-001'] },
      { id: 'T-002', name: 'Login E2E test', type: 'e2e', requirementIds: ['REQ-001'] },
      { id: 'T-003', name: 'Registration API test', type: 'api', requirementIds: ['REQ-002'] },
      { id: 'T-004', name: 'Search integration test', type: 'integration', requirementIds: ['REQ-003'] },
      { id: 'T-005', name: 'Cart unit test', type: 'unit', requirementIds: ['REQ-004'] },
      // REQ-005 and REQ-006 have no tests - gaps!
    ]
  );

  console.log('\n1️⃣ Coverage Metrics:');
  console.log(`   Overall: ${plan.metrics.overallCoverage.toFixed(1)}%`);
  console.log(`   Requirements: ${plan.metrics.requirementCoverage.toFixed(1)}%`);
  console.log(`   Automation: ${plan.metrics.automationRatio.toFixed(1)}%`);

  console.log('\n2️⃣ Requirement Coverage:');
  plan.requirements.forEach(r =>
    console.log(`   - ${r.requirementTitle}: ${r.coverageScore.toFixed(0)}% (${r.status})`)
  );

  console.log('\n3️⃣ Coverage Gaps:');
  plan.gaps.slice(0, 5).forEach(g =>
    console.log(`   - [${g.severity}] ${g.name}: ${g.gap.toFixed(0)}% gap`)
  );

  console.log('\n4️⃣ Recommendations:');
  plan.recommendations.forEach(r =>
    console.log(`   ${r.priority}. ${r.action} (${r.effort} effort)`)
  );
}

/**
 * EXERCISE:
 * 1. Import tests from test management tool
 * 2. Add code coverage integration
 * 3. Create coverage trends
 * 4. Implement coverage forecasting
 * 5. Generate coverage reports
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you prioritize coverage gaps?
 * A1: Consider requirement priority, risk level,
 *     gap size, and business impact. Critical
 *     requirements with large gaps come first.
 *
 * Q2: What's the ideal test distribution?
 * A2: Follow the test pyramid: 70% unit, 20%
 *     integration, 10% E2E. Adjust based on
 *     project type and risk profile.
 */

/**
 * LEARNING:
 * - Traceability links tests to requirements
 * - Gap analysis identifies missing coverage
 * - Metrics guide improvement efforts
 * - Recommendations prioritize actions
 *
 * ONE LINER:
 * "Coverage planning: Know what's tested, fix what's not."
 */

export { CoveragePlanner, TraceabilityMatrix, CoverageAnalyzer };
