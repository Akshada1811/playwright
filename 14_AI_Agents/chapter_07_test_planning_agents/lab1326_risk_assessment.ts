/**
 * Lab 1326: AI-Powered Risk Assessment for Test Planning
 *
 * CONCEPT:
 * Risk assessment uses AI to identify, analyze, and prioritize
 * testing risks. It helps focus testing effort on high-risk
 * areas and allocate resources effectively.
 *
 * BULLET POINTS:
 * - Identify project risks
 * - Assess probability and impact
 * - Calculate risk scores
 * - Prioritize testing effort
 * - Define mitigation strategies
 *
 * EXAMPLES:
 * - Assess feature risk levels
 * - Prioritize test execution
 * - Allocate testing resources
 */

// ============================================
// 1. Risk Types
// ============================================

interface Risk {
  id: string;
  category: RiskCategory;
  title: string;
  description: string;
  probability: RiskLevel;
  impact: RiskLevel;
  score: number;
  factors: RiskFactor[];
  mitigation: MitigationStrategy;
  status: 'identified' | 'mitigated' | 'accepted' | 'closed';
}

type RiskCategory = 'technical' | 'schedule' | 'resource' | 'quality' | 'security' | 'integration';
type RiskLevel = 'very_high' | 'high' | 'medium' | 'low' | 'very_low';

interface RiskFactor {
  name: string;
  weight: number;
  value: number;
  description: string;
}

interface MitigationStrategy {
  approach: 'avoid' | 'transfer' | 'mitigate' | 'accept';
  actions: MitigationAction[];
  residualRisk: RiskLevel;
  owner: string;
}

interface MitigationAction {
  action: string;
  priority: number;
  effort: 'low' | 'medium' | 'high';
  deadline?: Date;
  status: 'pending' | 'in_progress' | 'completed';
}

interface RiskAssessment {
  id: string;
  projectName: string;
  assessmentDate: Date;
  risks: Risk[];
  summary: RiskSummary;
  recommendations: RiskRecommendation[];
  testPrioritization: TestPriority[];
}

interface RiskSummary {
  totalRisks: number;
  byCategory: Record<RiskCategory, number>;
  byLevel: Record<RiskLevel, number>;
  averageScore: number;
  highestRisks: string[];
}

interface RiskRecommendation {
  priority: number;
  recommendation: string;
  rationale: string;
  affectedRisks: string[];
}

interface TestPriority {
  area: string;
  riskScore: number;
  testingPriority: number;
  recommendedEffort: number; // percentage
  testTypes: string[];
}

// ============================================
// 2. Risk Calculator
// ============================================

class RiskCalculator {
  private levelValues: Record<RiskLevel, number> = {
    very_high: 5,
    high: 4,
    medium: 3,
    low: 2,
    very_low: 1,
  };

  calculateScore(probability: RiskLevel, impact: RiskLevel): number {
    const probValue = this.levelValues[probability];
    const impactValue = this.levelValues[impact];
    return probValue * impactValue;
  }

  calculateWeightedScore(factors: RiskFactor[]): number {
    const totalWeight = factors.reduce((sum, f) => sum + f.weight, 0);
    const weightedSum = factors.reduce((sum, f) => sum + f.weight * f.value, 0);
    return totalWeight > 0 ? weightedSum / totalWeight : 0;
  }

  scoreToLevel(score: number): RiskLevel {
    if (score >= 20) return 'very_high';
    if (score >= 12) return 'high';
    if (score >= 6) return 'medium';
    if (score >= 3) return 'low';
    return 'very_low';
  }

  getLevelColor(level: RiskLevel): string {
    const colors: Record<RiskLevel, string> = {
      very_high: '🔴',
      high: '🟠',
      medium: '🟡',
      low: '🟢',
      very_low: '🔵',
    };
    return colors[level];
  }
}

// ============================================
// 3. Risk Identifier
// ============================================

class RiskIdentifier {
  private calculator: RiskCalculator;

  constructor() {
    this.calculator = new RiskCalculator();
  }

  identifyTechnicalRisks(context: ProjectContext): Risk[] {
    const risks: Risk[] = [];

    // New technology risk
    if (context.newTechnologies.length > 0) {
      risks.push(this.createRisk(
        'technical',
        'New Technology Adoption',
        `Project uses ${context.newTechnologies.length} new technologies`,
        context.newTechnologies.length > 2 ? 'high' : 'medium',
        'high',
        [
          { name: 'Team experience', weight: 3, value: context.teamExperience, description: 'Team familiarity with tech' },
          { name: 'Technology maturity', weight: 2, value: 3, description: 'How mature is the technology' },
        ]
      ));
    }

    // Complexity risk
    if (context.complexity === 'high') {
      risks.push(this.createRisk(
        'technical',
        'High System Complexity',
        'Complex system architecture increases defect probability',
        'high',
        'high',
        [
          { name: 'Integration points', weight: 3, value: 4, description: 'Number of integrations' },
          { name: 'Code complexity', weight: 2, value: 4, description: 'Cyclomatic complexity' },
        ]
      ));
    }

    // Legacy integration risk
    if (context.hasLegacyIntegration) {
      risks.push(this.createRisk(
        'integration',
        'Legacy System Integration',
        'Integration with legacy systems may cause compatibility issues',
        'medium',
        'high',
        [
          { name: 'Documentation quality', weight: 2, value: 2, description: 'Legacy system docs' },
          { name: 'API stability', weight: 3, value: 3, description: 'Legacy API changes' },
        ]
      ));
    }

    return risks;
  }

  identifyScheduleRisks(context: ProjectContext): Risk[] {
    const risks: Risk[] = [];

    // Tight deadline risk
    if (context.timelineWeeks < 8) {
      risks.push(this.createRisk(
        'schedule',
        'Tight Timeline',
        `Only ${context.timelineWeeks} weeks for testing`,
        context.timelineWeeks < 4 ? 'very_high' : 'high',
        'high',
        [
          { name: 'Scope size', weight: 3, value: 4, description: 'Amount of work' },
          { name: 'Buffer time', weight: 2, value: 1, description: 'Schedule buffer' },
        ]
      ));
    }

    // Dependency risk
    if (context.externalDependencies > 3) {
      risks.push(this.createRisk(
        'schedule',
        'External Dependencies',
        `${context.externalDependencies} external dependencies may cause delays`,
        'medium',
        'medium',
        [
          { name: 'Dependency reliability', weight: 3, value: 3, description: 'Historical reliability' },
        ]
      ));
    }

    return risks;
  }

  identifyQualityRisks(context: ProjectContext): Risk[] {
    const risks: Risk[] = [];

    // Insufficient testing risk
    if (!context.hasAutomation) {
      risks.push(this.createRisk(
        'quality',
        'No Test Automation',
        'Manual testing only increases defect escape risk',
        'high',
        'high',
        [
          { name: 'Test coverage', weight: 3, value: 2, description: 'Current coverage' },
          { name: 'Regression risk', weight: 3, value: 4, description: 'Risk of regressions' },
        ]
      ));
    }

    // Requirements quality risk
    if (context.requirementsQuality === 'poor') {
      risks.push(this.createRisk(
        'quality',
        'Poor Requirements Quality',
        'Ambiguous or incomplete requirements increase defect risk',
        'high',
        'very_high',
        [
          { name: 'Clarity', weight: 3, value: 2, description: 'Requirements clarity' },
          { name: 'Completeness', weight: 3, value: 2, description: 'Requirements completeness' },
        ]
      ));
    }

    return risks;
  }

  identifySecurityRisks(context: ProjectContext): Risk[] {
    const risks: Risk[] = [];

    if (context.handlesUserData) {
      risks.push(this.createRisk(
        'security',
        'User Data Handling',
        'Application handles sensitive user data',
        'medium',
        'very_high',
        [
          { name: 'Data sensitivity', weight: 4, value: 5, description: 'Type of data handled' },
          { name: 'Security controls', weight: 3, value: 3, description: 'Existing controls' },
        ]
      ));
    }

    if (context.hasPaymentProcessing) {
      risks.push(this.createRisk(
        'security',
        'Payment Processing',
        'Financial transactions require strict security testing',
        'medium',
        'very_high',
        [
          { name: 'Compliance requirements', weight: 4, value: 5, description: 'PCI-DSS etc.' },
          { name: 'Fraud risk', weight: 3, value: 4, description: 'Financial fraud risk' },
        ]
      ));
    }

    return risks;
  }

  private createRisk(
    category: RiskCategory,
    title: string,
    description: string,
    probability: RiskLevel,
    impact: RiskLevel,
    factors: RiskFactor[]
  ): Risk {
    const score = this.calculator.calculateScore(probability, impact);

    return {
      id: `RISK-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      category,
      title,
      description,
      probability,
      impact,
      score,
      factors,
      mitigation: this.suggestMitigation(category, score),
      status: 'identified',
    };
  }

  private suggestMitigation(category: RiskCategory, score: number): MitigationStrategy {
    const approach = score >= 20 ? 'avoid' : score >= 12 ? 'mitigate' : 'accept';

    const actions: MitigationAction[] = [];

    if (category === 'technical') {
      actions.push({
        action: 'Conduct technical spike/POC',
        priority: 1,
        effort: 'medium',
        status: 'pending',
      });
    }

    if (category === 'quality') {
      actions.push({
        action: 'Implement test automation',
        priority: 1,
        effort: 'high',
        status: 'pending',
      });
    }

    if (category === 'security') {
      actions.push({
        action: 'Conduct security assessment',
        priority: 1,
        effort: 'medium',
        status: 'pending',
      });
    }

    return {
      approach,
      actions,
      residualRisk: this.calculator.scoreToLevel(score * 0.5),
      owner: 'Test Lead',
    };
  }
}

interface ProjectContext {
  newTechnologies: string[];
  teamExperience: number; // 1-5
  complexity: 'low' | 'medium' | 'high';
  hasLegacyIntegration: boolean;
  timelineWeeks: number;
  externalDependencies: number;
  hasAutomation: boolean;
  requirementsQuality: 'good' | 'fair' | 'poor';
  handlesUserData: boolean;
  hasPaymentProcessing: boolean;
}

// ============================================
// 4. Risk Assessor
// ============================================

class RiskAssessor {
  private identifier: RiskIdentifier;
  private calculator: RiskCalculator;

  constructor() {
    this.identifier = new RiskIdentifier();
    this.calculator = new RiskCalculator();
  }

  assess(projectName: string, context: ProjectContext): RiskAssessment {
    // Identify all risks
    const risks: Risk[] = [
      ...this.identifier.identifyTechnicalRisks(context),
      ...this.identifier.identifyScheduleRisks(context),
      ...this.identifier.identifyQualityRisks(context),
      ...this.identifier.identifySecurityRisks(context),
    ];

    // Sort by score
    risks.sort((a, b) => b.score - a.score);

    // Generate summary
    const summary = this.generateSummary(risks);

    // Generate recommendations
    const recommendations = this.generateRecommendations(risks);

    // Generate test prioritization
    const testPrioritization = this.generateTestPrioritization(risks);

    return {
      id: `ASSESS-${Date.now()}`,
      projectName,
      assessmentDate: new Date(),
      risks,
      summary,
      recommendations,
      testPrioritization,
    };
  }

  private generateSummary(risks: Risk[]): RiskSummary {
    const byCategory: Record<RiskCategory, number> = {
      technical: 0,
      schedule: 0,
      resource: 0,
      quality: 0,
      security: 0,
      integration: 0,
    };

    const byLevel: Record<RiskLevel, number> = {
      very_high: 0,
      high: 0,
      medium: 0,
      low: 0,
      very_low: 0,
    };

    for (const risk of risks) {
      byCategory[risk.category]++;
      byLevel[this.calculator.scoreToLevel(risk.score)]++;
    }

    const averageScore = risks.length > 0
      ? risks.reduce((sum, r) => sum + r.score, 0) / risks.length
      : 0;

    return {
      totalRisks: risks.length,
      byCategory,
      byLevel,
      averageScore,
      highestRisks: risks.slice(0, 3).map(r => r.title),
    };
  }

  private generateRecommendations(risks: Risk[]): RiskRecommendation[] {
    const recommendations: RiskRecommendation[] = [];
    let priority = 1;

    // High/very high risks
    const criticalRisks = risks.filter(r => r.score >= 12);
    if (criticalRisks.length > 0) {
      recommendations.push({
        priority: priority++,
        recommendation: 'Address critical risks before testing begins',
        rationale: `${criticalRisks.length} risks with score >= 12 identified`,
        affectedRisks: criticalRisks.map(r => r.id),
      });
    }

    // Security risks
    const securityRisks = risks.filter(r => r.category === 'security');
    if (securityRisks.length > 0) {
      recommendations.push({
        priority: priority++,
        recommendation: 'Conduct security testing early',
        rationale: 'Security vulnerabilities have high impact',
        affectedRisks: securityRisks.map(r => r.id),
      });
    }

    // Quality risks
    const qualityRisks = risks.filter(r => r.category === 'quality');
    if (qualityRisks.length > 0) {
      recommendations.push({
        priority: priority++,
        recommendation: 'Improve test coverage and automation',
        rationale: 'Quality risks increase defect escape rate',
        affectedRisks: qualityRisks.map(r => r.id),
      });
    }

    return recommendations;
  }

  private generateTestPrioritization(risks: Risk[]): TestPriority[] {
    const priorities: TestPriority[] = [];

    // Group risks by area
    const areas = new Map<string, Risk[]>();
    for (const risk of risks) {
      const area = risk.category;
      const existing = areas.get(area) || [];
      existing.push(risk);
      areas.set(area, existing);
    }

    // Calculate priority for each area
    let totalScore = 0;
    const areaScores: { area: string; score: number }[] = [];

    for (const [area, areaRisks] of areas) {
      const score = areaRisks.reduce((sum, r) => sum + r.score, 0);
      totalScore += score;
      areaScores.push({ area, score });
    }

    // Sort by score and assign priorities
    areaScores.sort((a, b) => b.score - a.score);

    for (let i = 0; i < areaScores.length; i++) {
      const { area, score } = areaScores[i];
      priorities.push({
        area,
        riskScore: score,
        testingPriority: i + 1,
        recommendedEffort: Math.round((score / totalScore) * 100),
        testTypes: this.getTestTypesForArea(area as RiskCategory),
      });
    }

    return priorities;
  }

  private getTestTypesForArea(category: RiskCategory): string[] {
    const testTypes: Record<RiskCategory, string[]> = {
      technical: ['Unit tests', 'Integration tests', 'API tests'],
      schedule: ['Smoke tests', 'Critical path tests'],
      resource: ['Automated regression'],
      quality: ['E2E tests', 'Exploratory testing'],
      security: ['Security scans', 'Penetration testing'],
      integration: ['Contract tests', 'Integration tests'],
    };
    return testTypes[category] || ['Functional tests'];
  }
}

// ============================================
// 5. Example Usage
// ============================================

async function exampleRiskAssessment() {
  console.log('='.repeat(50));
  console.log('⚠️ AI RISK ASSESSMENT');
  console.log('='.repeat(50));

  const assessor = new RiskAssessor();
  const calculator = new RiskCalculator();

  const assessment = assessor.assess('E-Commerce Platform', {
    newTechnologies: ['GraphQL', 'Redis'],
    teamExperience: 3,
    complexity: 'high',
    hasLegacyIntegration: true,
    timelineWeeks: 6,
    externalDependencies: 4,
    hasAutomation: false,
    requirementsQuality: 'fair',
    handlesUserData: true,
    hasPaymentProcessing: true,
  });

  console.log('\n1️⃣ Risk Summary:');
  console.log(`   Total risks: ${assessment.summary.totalRisks}`);
  console.log(`   Average score: ${assessment.summary.averageScore.toFixed(1)}`);
  console.log(`   Highest risks: ${assessment.summary.highestRisks.join(', ')}`);

  console.log('\n2️⃣ Identified Risks:');
  assessment.risks.forEach(r => {
    const level = calculator.scoreToLevel(r.score);
    const color = calculator.getLevelColor(level);
    console.log(`   ${color} ${r.title} (Score: ${r.score}, ${level})`);
  });

  console.log('\n3️⃣ Test Prioritization:');
  assessment.testPrioritization.forEach(p =>
    console.log(`   ${p.testingPriority}. ${p.area}: ${p.recommendedEffort}% effort`)
  );

  console.log('\n4️⃣ Recommendations:');
  assessment.recommendations.forEach(r =>
    console.log(`   ${r.priority}. ${r.recommendation}`)
  );
}

/**
 * EXERCISE:
 * 1. Add historical risk data analysis
 * 2. Implement risk trending
 * 3. Create risk heat maps
 * 4. Add Monte Carlo simulation
 * 5. Integrate with project management tools
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you quantify risk?
 * A1: Use probability × impact matrix, weighted
 *     risk factors, and historical data. Score
 *     risks on consistent scale (1-25).
 *
 * Q2: How do you prioritize risk mitigation?
 * A2: Focus on high-score risks first, consider
 *     mitigation cost vs. risk reduction, and
 *     address risks that affect multiple areas.
 */

/**
 * LEARNING:
 * - Risk = Probability × Impact
 * - Categories help organize risks
 * - Mitigation reduces residual risk
 * - Prioritization guides testing effort
 *
 * ONE LINER:
 * "Risk assessment: Test smarter, not harder."
 */

export { RiskAssessor, RiskIdentifier, RiskCalculator };
