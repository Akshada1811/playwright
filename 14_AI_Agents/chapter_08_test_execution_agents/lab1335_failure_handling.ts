/**
 * Lab 1335: Test Failure Handling
 *
 * CONCEPT:
 * Intelligent failure handling goes beyond simple pass/fail. An AI
 * agent can categorize failures, suggest fixes, auto-heal tests,
 * and make smart decisions about retries and quarantine.
 *
 * BULLET POINTS:
 * - Categorization: Classify failure types
 * - Root cause analysis: Identify underlying issues
 * - Auto-healing: Automatically fix common issues
 * - Quarantine: Isolate problematic tests
 * - Notification: Alert appropriate teams
 *
 * EXAMPLES:
 * - Auto-update selectors when elements change
 * - Quarantine flaky tests automatically
 * - Suggest fixes based on error patterns
 */

// ============================================
// 1. Failure Types
// ============================================

interface TestFailure {
  testId: string;
  testName: string;
  error: {
    message: string;
    stack?: string;
    type: string;
  };
  screenshot?: string;
  timestamp: Date;
  environment: string;
  retryCount: number;
}

type FailureCategory =
  | 'locator'
  | 'timeout'
  | 'assertion'
  | 'network'
  | 'authentication'
  | 'data'
  | 'environment'
  | 'unknown';

interface FailureAnalysis {
  category: FailureCategory;
  confidence: number;
  suggestedFix?: string;
  canAutoHeal: boolean;
  shouldRetry: boolean;
  shouldQuarantine: boolean;
}

// ============================================
// 2. Failure Classifier
// ============================================

class FailureClassifier {
  private patterns: Map<FailureCategory, RegExp[]> = new Map([
    ['locator', [
      /element not found/i,
      /locator.*not.*visible/i,
      /no element.*selector/i,
      /waiting for selector/i,
    ]],
    ['timeout', [
      /timeout/i,
      /exceeded.*time/i,
      /timed out/i,
      /navigation timeout/i,
    ]],
    ['assertion', [
      /expect.*received/i,
      /assertion.*failed/i,
      /expected.*but got/i,
      /toBe.*received/i,
    ]],
    ['network', [
      /network.*error/i,
      /fetch.*failed/i,
      /ECONNREFUSED/i,
      /net::ERR/i,
    ]],
    ['authentication', [
      /unauthorized/i,
      /401/,
      /403/,
      /login.*failed/i,
      /session.*expired/i,
    ]],
    ['data', [
      /null.*undefined/i,
      /cannot read property/i,
      /is not defined/i,
      /invalid.*data/i,
    ]],
    ['environment', [
      /ENOENT/i,
      /permission denied/i,
      /browser.*crashed/i,
      /context.*closed/i,
    ]],
  ]);

  classify(failure: TestFailure): FailureAnalysis {
    const message = failure.error.message;
    let bestMatch: { category: FailureCategory; confidence: number } = {
      category: 'unknown',
      confidence: 0,
    };

    for (const [category, patterns] of this.patterns) {
      for (const pattern of patterns) {
        if (pattern.test(message)) {
          const confidence = 0.8 + Math.random() * 0.2; // Simulated confidence
          if (confidence > bestMatch.confidence) {
            bestMatch = { category, confidence };
          }
        }
      }
    }

    return {
      category: bestMatch.category,
      confidence: bestMatch.confidence,
      suggestedFix: this.getSuggestedFix(bestMatch.category, failure),
      canAutoHeal: this.canAutoHeal(bestMatch.category),
      shouldRetry: this.shouldRetry(bestMatch.category, failure),
      shouldQuarantine: this.shouldQuarantine(failure),
    };
  }

  private getSuggestedFix(category: FailureCategory, failure: TestFailure): string | undefined {
    const fixes: Record<FailureCategory, string> = {
      locator: 'Update selector or use more stable locator strategy (data-testid)',
      timeout: 'Increase timeout or add explicit wait conditions',
      assertion: 'Verify expected values match current application state',
      network: 'Check API availability and network configuration',
      authentication: 'Refresh authentication tokens or check credentials',
      data: 'Verify test data setup and null checks',
      environment: 'Check browser/environment configuration',
      unknown: 'Manual investigation required',
    };
    return fixes[category];
  }

  private canAutoHeal(category: FailureCategory): boolean {
    return ['locator', 'timeout', 'authentication'].includes(category);
  }

  private shouldRetry(category: FailureCategory, failure: TestFailure): boolean {
    // Don't retry if already retried multiple times
    if (failure.retryCount >= 2) return false;

    // Retry transient failures
    return ['timeout', 'network', 'environment'].includes(category);
  }

  private shouldQuarantine(failure: TestFailure): boolean {
    // Quarantine if failed multiple times
    return failure.retryCount >= 3;
  }
}

// ============================================
// 3. Auto-Healer
// ============================================

interface HealingResult {
  healed: boolean;
  action: string;
  newValue?: string;
}

class TestAutoHealer {
  // Attempt to heal a failure
  async heal(failure: TestFailure, analysis: FailureAnalysis): Promise<HealingResult> {
    if (!analysis.canAutoHeal) {
      return { healed: false, action: 'Cannot auto-heal this failure type' };
    }

    switch (analysis.category) {
      case 'locator':
        return this.healLocator(failure);
      case 'timeout':
        return this.healTimeout(failure);
      case 'authentication':
        return this.healAuth(failure);
      default:
        return { healed: false, action: 'No healing strategy available' };
    }
  }

  private async healLocator(failure: TestFailure): Promise<HealingResult> {
    console.log(`🔧 Attempting to heal locator issue for: ${failure.testName}`);

    // Simulate finding alternative selector
    const alternatives = [
      '[data-testid="submit-button"]',
      'button[type="submit"]',
      '.submit-btn',
    ];

    // In real implementation, would analyze page and find working selector
    const newSelector = alternatives[0];

    return {
      healed: true,
      action: 'Found alternative selector',
      newValue: newSelector,
    };
  }

  private async healTimeout(failure: TestFailure): Promise<HealingResult> {
    console.log(`🔧 Attempting to heal timeout issue for: ${failure.testName}`);

    // Suggest increased timeout
    return {
      healed: true,
      action: 'Increased timeout value',
      newValue: '60000', // 60 seconds
    };
  }

  private async healAuth(failure: TestFailure): Promise<HealingResult> {
    console.log(`🔧 Attempting to heal auth issue for: ${failure.testName}`);

    // Simulate refreshing auth
    return {
      healed: true,
      action: 'Refreshed authentication token',
    };
  }
}

// ============================================
// 4. Failure Handler
// ============================================

class FailureHandler {
  private classifier: FailureClassifier;
  private healer: TestAutoHealer;
  private quarantined: Set<string> = new Set();
  private failureHistory: Map<string, TestFailure[]> = new Map();

  constructor() {
    this.classifier = new FailureClassifier();
    this.healer = new TestAutoHealer();
  }

  // Handle a test failure
  async handle(failure: TestFailure): Promise<FailureHandlingResult> {
    console.log(`\n❌ Handling failure: ${failure.testName}`);
    console.log(`   Error: ${failure.error.message}`);

    // Track failure history
    this.trackFailure(failure);

    // Classify the failure
    const analysis = this.classifier.classify(failure);
    console.log(`   Category: ${analysis.category} (${(analysis.confidence * 100).toFixed(0)}% confidence)`);

    // Check if should quarantine
    if (analysis.shouldQuarantine || this.isChronicallyFailing(failure.testId)) {
      this.quarantine(failure.testId);
      return {
        action: 'quarantined',
        analysis,
        message: 'Test quarantined due to repeated failures',
      };
    }

    // Attempt auto-healing
    if (analysis.canAutoHeal) {
      const healResult = await this.healer.heal(failure, analysis);
      if (healResult.healed) {
        console.log(`   ✅ Auto-healed: ${healResult.action}`);
        return {
          action: 'healed',
          analysis,
          healingResult: healResult,
          message: `Auto-healed: ${healResult.action}`,
        };
      }
    }

    // Check if should retry
    if (analysis.shouldRetry) {
      return {
        action: 'retry',
        analysis,
        message: 'Scheduled for retry',
      };
    }

    // Report failure
    return {
      action: 'report',
      analysis,
      message: analysis.suggestedFix || 'Manual investigation required',
    };
  }

  private trackFailure(failure: TestFailure): void {
    if (!this.failureHistory.has(failure.testId)) {
      this.failureHistory.set(failure.testId, []);
    }
    this.failureHistory.get(failure.testId)!.push(failure);
  }

  private isChronicallyFailing(testId: string): boolean {
    const history = this.failureHistory.get(testId) || [];
    // Consider chronically failing if failed 5+ times recently
    return history.length >= 5;
  }

  private quarantine(testId: string): void {
    this.quarantined.add(testId);
    console.log(`   🔒 Test quarantined: ${testId}`);
  }

  isQuarantined(testId: string): boolean {
    return this.quarantined.has(testId);
  }

  getQuarantinedTests(): string[] {
    return Array.from(this.quarantined);
  }
}

interface FailureHandlingResult {
  action: 'healed' | 'retry' | 'quarantined' | 'report';
  analysis: FailureAnalysis;
  healingResult?: HealingResult;
  message: string;
}

// ============================================
// 5. Example Usage
// ============================================

async function exampleFailureHandling() {
  const handler = new FailureHandler();

  const failures: TestFailure[] = [
    {
      testId: 't1',
      testName: 'login test',
      error: { message: 'Element not found: #login-button', type: 'LocatorError' },
      timestamp: new Date(),
      environment: 'ci',
      retryCount: 0,
    },
    {
      testId: 't2',
      testName: 'checkout test',
      error: { message: 'Timeout waiting for navigation', type: 'TimeoutError' },
      timestamp: new Date(),
      environment: 'ci',
      retryCount: 1,
    },
    {
      testId: 't3',
      testName: 'api test',
      error: { message: 'Expected 200 but received 500', type: 'AssertionError' },
      timestamp: new Date(),
      environment: 'ci',
      retryCount: 0,
    },
  ];

  console.log('='.repeat(50));
  console.log('🔍 FAILURE HANDLING DEMO');
  console.log('='.repeat(50));

  for (const failure of failures) {
    const result = await handler.handle(failure);
    console.log(`   Result: ${result.action} - ${result.message}\n`);
  }

  console.log('Quarantined tests:', handler.getQuarantinedTests());
}

/**
 * EXERCISE:
 * 1. Add ML-based failure classification
 * 2. Implement selector healing with visual AI
 * 3. Create failure notification system
 * 4. Add failure trend analysis
 * 5. Implement automatic test fixes
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you decide when to quarantine a test?
 * A1: Track failure history, calculate flakiness score,
 *     consider failure patterns, and quarantine tests
 *     that fail consistently without clear fixes.
 *
 * Q2: How do you implement auto-healing for locators?
 * A2: Capture page state on failure, use AI to find
 *     alternative selectors, validate new selectors,
 *     and update test code automatically.
 */

/**
 * LEARNING:
 * - Classification enables targeted handling
 * - Auto-healing reduces maintenance burden
 * - Quarantine prevents CI blockage
 * - History tracking enables pattern detection
 *
 * ONE LINER:
 * "Failure handling: Turn failures into fixes."
 */

export { FailureHandler, FailureClassifier, TestAutoHealer };
